-- ==============================================================================
-- PropSyncHub: Phase 1 — Disk IO & Query Performance Optimization
-- Migration: 20261202_disk_io_optimization.sql
--
-- Targets:
-- 1. Missing composite & partial indexes on hot operational/reporting tables
-- 2. Functional lowercase indexes on tenants for domain/subdomain/email lookups
-- 3. Audit trigger no-op guard to eliminate redundant write amplification
-- 4. Ephemeral data & audit log retention cleanup function (+ optional pg_cron)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. COMPOSITE & PARTIAL INDEXES FOR HOT QUERIES
-- ------------------------------------------------------------------------------

-- Bookings: dashboard, bookings list, and GSTR/revenue reports sort/filter by (tenant_id, created_at DESC)
CREATE INDEX IF NOT EXISTS idx_bookings_tenant_created
  ON public.bookings (tenant_id, created_at DESC);

-- Bookings: partial index for active/upcoming stays (excludes historical checked_out & cancelled rows)
CREATE INDEX IF NOT EXISTS idx_bookings_active_dates
  ON public.bookings (tenant_id, check_in_date, check_out_date)
  WHERE booking_status NOT IN ('cancelled', 'checked_out');

-- Reports & order/ledger history: composite (tenant_id, created_at DESC)
CREATE INDEX IF NOT EXISTS idx_restaurant_orders_tenant_created
  ON public.restaurant_orders (tenant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_activity_bookings_tenant_created
  ON public.activity_bookings (tenant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_incidental_charges_tenant_created
  ON public.incidental_charges (tenant_id, created_at DESC);

-- Ephemeral OTP cleanup index
CREATE INDEX IF NOT EXISTS idx_email_otps_expires_at
  ON public.email_otps (expires_at);

-- ------------------------------------------------------------------------------
-- 2. FUNCTIONAL LOWERCASE INDEXES ON TENANTS
-- Supports case-insensitive lookups without sequential scans
-- ------------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_tenants_subdomain_lower
  ON public.tenants (LOWER(subdomain))
  WHERE is_active = true AND subdomain IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_tenants_custom_domain_lower
  ON public.tenants (LOWER(custom_domain))
  WHERE is_active = true AND custom_domain IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_tenants_contact_email_lower
  ON public.tenants (LOWER(contact_email))
  WHERE is_active = true AND contact_email IS NOT NULL;

-- ------------------------------------------------------------------------------
-- 3. AUDIT TRIGGER WRITE-AMPLIFICATION GUARD
-- Skip inserting audit_logs rows on UPDATE when no non-timestamp column changed
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.fn_record_audit_log()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tenant_id UUID;
  v_user_id UUID;
  v_record_id TEXT;
  v_old_data JSONB := NULL;
  v_new_data JSONB := NULL;
BEGIN
  v_user_id := auth.uid();

  IF (TG_OP = 'DELETE') THEN
    v_tenant_id := OLD.tenant_id;
    v_record_id := OLD.id::TEXT;
    v_old_data  := to_jsonb(OLD);
  ELSIF (TG_OP = 'UPDATE') THEN
    v_old_data := to_jsonb(OLD);
    v_new_data := to_jsonb(NEW);

    -- Skip no-op updates (e.g., touching only updated_at) to prevent audit_logs bloat
    IF (v_old_data - 'updated_at') IS NOT DISTINCT FROM (v_new_data - 'updated_at') THEN
      RETURN NULL;
    END IF;

    v_tenant_id := NEW.tenant_id;
    v_record_id := NEW.id::TEXT;
  ELSIF (TG_OP = 'INSERT') THEN
    v_tenant_id := NEW.tenant_id;
    v_record_id := NEW.id::TEXT;
    v_new_data  := to_jsonb(NEW);
  END IF;

  IF v_tenant_id IS NULL THEN
    v_tenant_id := public.requesting_tenant_id();
  END IF;

  INSERT INTO public.audit_logs (
    tenant_id,
    user_id,
    table_name,
    record_id,
    action_type,
    old_data,
    new_data,
    created_at
  ) VALUES (
    v_tenant_id,
    v_user_id,
    TG_TABLE_NAME,
    v_record_id,
    TG_OP,
    v_old_data,
    v_new_data,
    now()
  );

  RETURN NULL;
END;
$$;

-- ------------------------------------------------------------------------------
-- 4. EPHEMERAL DATA & RETENTION CLEANUP FUNCTION
-- Can be called via pg_cron or a scheduled server maintenance endpoint
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.fn_cleanup_ephemeral_data(
  p_audit_retention_days INT DEFAULT 180
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deleted_otps INT := 0;
  v_expired_holds INT := 0;
  v_deleted_audits INT := 0;
BEGIN
  -- 1. Purge expired or used email OTPs older than 24 hours
  DELETE FROM public.email_otps
  WHERE expires_at < now() - interval '24 hours'
     OR (used_at IS NOT NULL AND used_at < now() - interval '24 hours');
  GET DIAGNOSTICS v_deleted_otps = ROW_COUNT;

  -- 2. Cancel stale pending booking holds past their 15-minute TTL (+15 min grace)
  UPDATE public.bookings
  SET booking_status = 'cancelled',
      updated_at = now()
  WHERE booking_status = 'pending'
    AND hold_expires_at IS NOT NULL
    AND hold_expires_at < now() - interval '15 minutes';
  GET DIAGNOSTICS v_expired_holds = ROW_COUNT;

  -- 3. Prune old audit_logs beyond retention window
  IF p_audit_retention_days > 0 THEN
    DELETE FROM public.audit_logs
    WHERE created_at < now() - make_interval(days => p_audit_retention_days);
    GET DIAGNOSTICS v_deleted_audits = ROW_COUNT;
  END IF;

  RETURN jsonb_build_object(
    'deleted_otps', v_deleted_otps,
    'expired_holds', v_expired_holds,
    'deleted_audits', v_deleted_audits,
    'ran_at', now()
  );
END;
$$;

REVOKE ALL ON FUNCTION public.fn_cleanup_ephemeral_data(INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.fn_cleanup_ephemeral_data(INT) TO service_role;

-- Register daily pg_cron job at 03:30 UTC if pg_cron is installed
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.unschedule('propsynchub_ephemeral_cleanup')
    WHERE EXISTS (
      SELECT 1 FROM cron.job WHERE jobname = 'propsynchub_ephemeral_cleanup'
    );

    PERFORM cron.schedule(
      'propsynchub_ephemeral_cleanup',
      '30 3 * * *',
      $cron$SELECT public.fn_cleanup_ephemeral_data(180);$cron$
    );
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    -- Ignore if pg_cron permissions/schema are unavailable in this environment
    NULL;
END $$;

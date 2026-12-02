import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { createAdminClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

function isAuthorizedCronRequest(request: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    return false;
  }

  const authHeader = request.headers.get('authorization') || '';
  const headerSecret = request.headers.get('x-cron-secret') || '';

  const expectedBearer = `Bearer ${cronSecret}`;
  const bearerMatch =
    authHeader.length === expectedBearer.length &&
    timingSafeEqual(Buffer.from(authHeader), Buffer.from(expectedBearer));

  const headerMatch =
    headerSecret.length === cronSecret.length &&
    timingSafeEqual(Buffer.from(headerSecret), Buffer.from(cronSecret));

  return bearerMatch || headerMatch;
}

async function handleCleanup(request: NextRequest) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const adminDb = createAdminClient();
    const { data, error } = await adminDb.rpc('fn_cleanup_ephemeral_data', {
      p_audit_retention_days: 180,
    });

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, result: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Cleanup failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return handleCleanup(request);
}

export async function POST(request: NextRequest) {
  return handleCleanup(request);
}

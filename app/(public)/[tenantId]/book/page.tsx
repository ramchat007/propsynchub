import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { createAdminClient } from '@/lib/supabase';
import { resolveTenantFromParam } from '@/lib/tenant-resolver';
import { resolveHomepageCmsConfig } from '@/lib/homepage-cms-defaults';
import BookingInterfaceClient from '@/components/public/BookingInterfaceClient';
import { getRestaurantMenu } from '@/app/actions/restaurant';
import { getResortActivities } from '@/app/actions/activities';
import { Room, RoomCategory } from '@/types';
export const dynamic = 'force-dynamic';

interface BookingPageProps {
  params: Promise<{
    tenantId: string;
  }>;
}

export async function generateMetadata({ params }: BookingPageProps): Promise<Metadata> {
  const { tenantId } = await params;
  const tenant = await resolveTenantFromParam(decodeURIComponent(tenantId));
  if (!tenant) {
    return { title: 'Booking' };
  }
  const cms = resolveHomepageCmsConfig(tenant);
  const title = `Book / Inquire — ${cms.brand.display_name || tenant.name}`;
  const description =
    cms.seo?.description?.trim() ||
    `Check room availability and send an instant booking inquiry to ${tenant.name}.`;

  return {
    title,
    description,
    icons: tenant.logo_url ? { icon: tenant.logo_url, apple: tenant.logo_url } : undefined,
  };
}

export default async function TenantBookingPage({ params }: BookingPageProps) {
  const { tenantId } = await params;
  const decodedTenantParam = decodeURIComponent(tenantId);

  const supabase = await createServerSupabaseClient();

  // 1. Resolve Tenant securely with strict isolation
  const tenant = await resolveTenantFromParam(decodedTenantParam);

  if (!tenant) {
    notFound();
  }

  // 2. Check current Supabase Auth session for initialUser
  const { data: { user } } = await supabase.auth.getUser();

  let initialUser = null;
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, mobile_number')
      .eq('id', user.id)
      .maybeSingle();

    initialUser = {
      id: user.id,
      email: user.email || '',
      phone: user.phone || profile?.mobile_number || '',
      fullName: profile?.full_name || '',
    };
  }

  const adminDb = createAdminClient();
  const [menuRes, actRes, catRes, roomsRes] = await Promise.all([
    getRestaurantMenu(tenant.id),
    getResortActivities(tenant.id),
    adminDb
      .from('room_categories')
      .select('*')
      .eq('tenant_id', tenant.id)
      .order('created_at', { ascending: true }),
    adminDb
      .from('rooms')
      .select('*')
      .eq('tenant_id', tenant.id)
      .order('created_at', { ascending: true }),
  ]);

  const restaurantCategories =
    menuRes.success && menuRes.data ? menuRes.data.categories : [];
  const restaurantItems =
    menuRes.success && menuRes.data ? menuRes.data.items : [];
  const activities =
    actRes.success && actRes.data ? actRes.data : [];
  const roomCategories = (catRes.data as unknown as RoomCategory[]) || [];
  const rooms = (roomsRes.data as unknown as Room[]) || [];

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-neutral-50 dark:bg-neutral-950">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
        </div>
      }
    >
      <BookingInterfaceClient
        tenant={tenant}
        tenantParam={decodedTenantParam}
        initialUser={initialUser}
        restaurantCategories={restaurantCategories}
        restaurantItems={restaurantItems}
        activities={activities}
        roomCategories={roomCategories}
        rooms={rooms}
      />
    </Suspense>
  );
}

import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { unstable_cache } from 'next/cache';
import { createAdminClient } from '@/lib/supabase';
import { resolveTenantFromParam } from '@/lib/tenant-resolver';
import ResortShowcaseClient from '@/components/public/ResortShowcaseClient';
import { Room, RoomCategory } from '@/types';
import { getResortActivities } from '@/app/actions/activities';
import { getResortReviews } from '@/app/actions/reviews';

export const dynamic = 'force-dynamic';

const getCachedShowcaseData = (tenantId: string) =>
  unstable_cache(
    async () => {
      const adminDb = createAdminClient();
      const [roomsRes, catRes, actRes, revRes] = await Promise.all([
        adminDb.from('rooms').select('*').eq('tenant_id', tenantId).order('created_at', { ascending: false }),
        adminDb.from('room_categories').select('*').eq('tenant_id', tenantId),
        getResortActivities(tenantId),
        getResortReviews(tenantId, false),
      ]);

      return {
        rooms: (roomsRes.data as unknown as Room[]) || [],
        categories: (catRes.data as unknown as RoomCategory[]) || [],
        activities: actRes.success && actRes.data ? actRes.data : [],
        reviews: revRes.success && revRes.data ? revRes.data : [],
      };
    },
    ['resort-showcase', tenantId],
    { revalidate: 60, tags: [`showcase:${tenantId}`] }
  )();

interface TenantPageProps {
  params: Promise<{
    tenantId: string;
  }>;
}

export default async function TenantHomePage({ params }: TenantPageProps) {
  const { tenantId } = await params;
  const decodedTenantParam = decodeURIComponent(tenantId);

  // 1. Resolve Tenant securely with strict isolation
  const tenant = await resolveTenantFromParam(decodedTenantParam);

  if (!tenant) {
    notFound();
  }

  // 2. Fetch Rooms, Categories, Activities, and Reviews from 60s cache
  const { rooms, categories, activities, reviews } = await getCachedShowcaseData(tenant.id);

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-stone-50 dark:bg-neutral-950">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-stone-800 border-t-transparent" />
        </div>
      }
    >
      <ResortShowcaseClient
        tenant={tenant}
        rooms={rooms}
        categories={categories}
        tenantParam={decodedTenantParam}
        activities={activities}
        reviews={reviews}
      />
    </Suspense>
  );
}

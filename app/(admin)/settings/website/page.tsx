import React from 'react';
import { redirect } from 'next/navigation';
import { requireAdminAuth } from '@/lib/auth/admin-guard';
import { createAdminClient } from '@/lib/supabase';
import ResortWebsiteCmsClient from '@/components/admin/ResortWebsiteCmsClient';
import { getAllResortActivitiesForAdmin } from '@/app/actions/activities';
import { Room, RoomCategory } from '@/types';

export const dynamic = 'force-dynamic';

export default async function ResortWebsiteCmsPage() {
  const auth = await requireAdminAuth('/settings/website');

  // P1.3 Role Guard: Staff cannot edit website settings
  if (auth.role === 'staff') {
    redirect('/dashboard');
  }

  const adminDb = createAdminClient();
  const [activitiesRes, catRes, roomsRes] = await Promise.all([
    getAllResortActivitiesForAdmin(auth.tenantId!),
    adminDb
      .from('room_categories')
      .select('*')
      .eq('tenant_id', auth.tenantId!)
      .order('created_at', { ascending: true }),
    adminDb
      .from('rooms')
      .select('*')
      .eq('tenant_id', auth.tenantId!)
      .order('created_at', { ascending: true }),
  ]);

  const initialActivities =
    activitiesRes.success && activitiesRes.data ? activitiesRes.data : [];
  const initialCategories = (catRes.data as unknown as RoomCategory[]) || [];
  const initialRooms = (roomsRes.data as unknown as Room[]) || [];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <ResortWebsiteCmsClient
        tenant={auth.tenant!}
        initialActivities={initialActivities}
        initialCategories={initialCategories}
        initialRooms={initialRooms}
      />
    </div>
  );
}

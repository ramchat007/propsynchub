import { requireAdminAuth } from '@/lib/auth/admin-guard';
import { createAdminClient } from '@/lib/supabase';
import HotelDashboardClient from '@/components/admin/HotelDashboardClient';
import { Room, Booking, HousekeepingTask } from '@/types';
import { getHousekeepingTasks } from '@/app/actions/housekeeping';

export const dynamic = 'force-dynamic';

/**
 * Hotel Command Center Admin Dashboard (React Server Component)
 * 
 * Strictly isolated to the authenticated resort administrator's tenant_id.
 */
export default async function AdminDashboardPage() {
  const auth = await requireAdminAuth('/dashboard');
  const adminDb = createAdminClient();

  // 1 & 2. Fetch Rooms and active/recent Bookings in parallel
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [{ data: rawRooms }, { data: rawBookings }] = await Promise.all([
    adminDb
      .from('rooms')
      .select('id, tenant_id, category_id, name, room_number, room_type, base_price_inr, max_guests, status, floor, wing, housekeeping_status, created_at, updated_at')
      .eq('tenant_id', auth.tenantId!)
      .order('name', { ascending: true }),
    adminDb
      .from('bookings')
      .select('id, tenant_id, room_id, category_id, guest_name, guest_email, guest_mobile_number, check_in_date, check_out_date, booking_status, payment_status, total_amount_inr, paid_amount_inr, balance_amount_inr, num_adults, num_children, meal_plan_code, hold_expires_at, created_at, updated_at')
      .eq('tenant_id', auth.tenantId!)
      .or(`booking_status.in.(pending,confirmed,checked_in),created_at.gte.${thirtyDaysAgo.toISOString()}`)
      .order('created_at', { ascending: false })
      .limit(300),
  ]);

  const rooms: Room[] = (rawRooms || []) as unknown as Room[];
  const bookings: Booking[] = (rawBookings || []) as unknown as Booking[];

  // 3. Fetch Housekeeping tasks to display assigned staff on room cards
  let housekeepingTasks: HousekeepingTask[] = [];
  try {
    const hkRes = await getHousekeepingTasks(auth.tenantId!);
    if (hkRes.success && hkRes.data) {
      housekeepingTasks = hkRes.data;
    }
  } catch {
    // Non-blocking fallback
  }

  return (
    <HotelDashboardClient
      tenant={auth.tenant}
      initialRooms={rooms}
      initialBookings={bookings}
      initialHousekeepingTasks={housekeepingTasks}
    />
  );
}

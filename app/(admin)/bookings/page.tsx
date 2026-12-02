import { requireAdminAuth } from '@/lib/auth/admin-guard';
import { createAdminClient } from '@/lib/supabase';
import BookingsListClient from '@/components/admin/BookingsListClient';
import { Booking, Room } from '@/types';

export const dynamic = 'force-dynamic';

export default async function AdminBookingsPage() {
  const auth = await requireAdminAuth('/bookings');
  const adminDb = createAdminClient();

  // 1 & 2. Fetch recent Bookings (bounded) and Rooms in parallel
  const [{ data: rawBookings }, { data: rawRooms }] = await Promise.all([
    adminDb
      .from('bookings')
      .select('id, tenant_id, room_id, category_id, guest_name, guest_email, guest_mobile_number, check_in_date, check_out_date, booking_status, payment_status, total_amount_inr, paid_amount_inr, balance_amount_inr, num_adults, num_children, meal_plan_code, hold_expires_at, created_at, updated_at')
      .eq('tenant_id', auth.tenantId!)
      .order('created_at', { ascending: false })
      .limit(250),
    adminDb
      .from('rooms')
      .select('id, tenant_id, category_id, name, room_number, room_type, base_price_inr, max_guests, status')
      .eq('tenant_id', auth.tenantId!),
  ]);

  const bookings: Booking[] = (rawBookings as unknown as Booking[]) || [];
  const rooms: Room[] = (rawRooms as unknown as Room[]) || [];

  return (
    <BookingsListClient
      bookings={bookings}
      rooms={rooms}
      tenant={auth.tenant}
    />
  );
}

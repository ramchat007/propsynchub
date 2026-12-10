import { requireAdminAuth } from '@/lib/auth/admin-guard';
import { createAdminClient } from '@/lib/supabase';
import BookingsListClient from '@/components/admin/BookingsListClient';
import { Booking, Room, ResortEnquiryRecord } from '@/types';

export const dynamic = 'force-dynamic';

export default async function AdminBookingsPage() {
  const auth = await requireAdminAuth('/bookings');
  const adminDb = createAdminClient();

  // 1, 2, 3 & 4. Fetch recent Bookings, Rooms, Resort Desk Enquiries, and Replies in parallel
  const [{ data: rawBookings }, { data: rawRooms }, { data: rawEnquiryLogs }, { data: rawReplyLogs }] =
    await Promise.all([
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
      adminDb
        .from('audit_logs')
        .select('id, record_id, new_data, created_at')
        .eq('tenant_id', auth.tenantId!)
        .eq('table_name', 'whatsapp_enquiries')
        .order('created_at', { ascending: false })
        .limit(100),
      adminDb
        .from('audit_logs')
        .select('record_id, new_data, created_at')
        .eq('tenant_id', auth.tenantId!)
        .eq('table_name', 'whatsapp_enquiry_replies')
        .order('created_at', { ascending: false })
        .limit(200),
    ]);

  const bookings: Booking[] = (rawBookings as unknown as Booking[]) || [];
  const rooms: Room[] = (rawRooms as unknown as Room[]) || [];

  const latestReplyByEnquiry = new Map<string, { text: string; replied_at: string }>();
  (rawReplyLogs || []).forEach((r) => {
    const recId = r.record_id as string;
    if (!recId || latestReplyByEnquiry.has(recId)) return;
    const d = (r.new_data || {}) as Record<string, unknown>;
    latestReplyByEnquiry.set(recId, {
      text: String(d.reply_text || ''),
      replied_at: String(d.replied_at || r.created_at),
    });
  });

  const enquiries: ResortEnquiryRecord[] = (rawEnquiryLogs || []).map((row) => {
    const d = (row.new_data || {}) as Record<string, unknown>;
    const enqId = (row.record_id as string) || (row.id as string);
    return {
      id: enqId,
      purpose: String(d.purpose || 'Stay Enquiry'),
      stay_wing: String(d.stay_wing || 'Best Available'),
      check_in_date: String(d.check_in_date || 'Flexible'),
      check_out_date: d.check_out_date ? String(d.check_out_date) : null,
      guest_count: Number(d.guest_count) || 1,
      adults: Number(d.adults) || Number(d.guest_count) || 1,
      children: Number(d.children) || 0,
      pets: Boolean(d.pets),
      wheelchair: Boolean(d.wheelchair),
      guest_name: String(d.guest_name || 'Website Visitor'),
      guest_mobile: d.guest_mobile ? String(d.guest_mobile) : null,
      guest_email: d.guest_email ? String(d.guest_email) : null,
      meal_plan_code: d.meal_plan_code ? String(d.meal_plan_code) : null,
      selected_meals: Array.isArray(d.selected_meals)
        ? (d.selected_meals as ResortEnquiryRecord['selected_meals'])
        : [],
      selected_activities: Array.isArray(d.selected_activities)
        ? (d.selected_activities as ResortEnquiryRecord['selected_activities'])
        : [],
      event_addons: Array.isArray(d.event_addons) ? (d.event_addons as string[]) : [],
      indicative_estimate_inr:
        typeof d.indicative_estimate_inr === 'number' ? d.indicative_estimate_inr : null,
      notes: d.notes ? String(d.notes) : null,
      source: String(d.source || 'homepage_builder'),
      created_at: String(d.created_at || row.created_at),
      last_reply: latestReplyByEnquiry.get(enqId) || null,
    };
  });

  return (
    <BookingsListClient
      bookings={bookings}
      rooms={rooms}
      tenant={auth.tenant}
      enquiries={enquiries}
    />
  );
}

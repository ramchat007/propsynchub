'use client';

import React, { useState } from 'react';
import { ResortActivity, ActivityBooking } from '@/types';
import {
  updateActivityBookingStatus,
  upsertResortActivity,
  deleteResortActivity,
} from '@/app/actions/activities';

interface ActivitiesAdminClientProps {
  tenantId: string;
  initialActivities: ResortActivity[];
  initialBookings: ActivityBooking[];
}

export default function ActivitiesAdminClient({
  tenantId,
  initialActivities,
  initialBookings,
}: ActivitiesAdminClientProps) {
  const [activeTab, setActiveTab] = useState<'roster' | 'catalog'>('roster');
  const [bookings, setBookings] = useState<ActivityBooking[]>(initialBookings);
  const [activities, setActivities] = useState<ResortActivity[]>(initialActivities);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  // Catalog Add / Edit form state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priceInr, setPriceInr] = useState('1500');
  const [durationMins, setDurationMins] = useState('60');
  const [timing, setTiming] = useState('On Request');
  const [maxPax, setMaxPax] = useState('10');
  const [isActive, setIsActive] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setTitle('');
    setDescription('');
    setPriceInr('1500');
    setDurationMins('60');
    setTiming('On Request');
    setMaxPax('10');
    setIsActive(true);
  };

  const openEditForm = (act: ResortActivity) => {
    setEditingId(act.id);
    setTitle(act.title);
    setDescription(act.description || '');
    setPriceInr(String(act.price_inr ?? 0));
    setDurationMins(String(act.duration_minutes ?? 60));
    setTiming(act.timing || 'On Request');
    setMaxPax(String(act.max_participants ?? 10));
    setIsActive(act.is_active !== false);
    setShowForm(true);
  };

  const handleSaveExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setIsSaving(true);
    try {
      const res = await upsertResortActivity(tenantId, {
        id: editingId || undefined,
        title,
        description,
        price_inr: Number(priceInr) || 0,
        duration_minutes: Number(durationMins) || 60,
        timing,
        max_participants: Number(maxPax) || 10,
        is_active: isActive,
      });
      if (res.success && res.data) {
        if (editingId) {
          setActivities((prev) => prev.map((a) => (a.id === editingId ? res.data! : a)));
        } else {
          setActivities((prev) => [...prev, res.data!]);
        }
        resetForm();
      } else {
        alert(res.error || 'Failed to save experience');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (act: ResortActivity) => {
    setLoadingId(act.id);
    const res = await upsertResortActivity(tenantId, {
      id: act.id,
      title: act.title,
      description: act.description || '',
      price_inr: act.price_inr,
      duration_minutes: act.duration_minutes || 60,
      timing: act.timing,
      max_participants: act.max_participants,
      is_active: act.is_active === false,
    });
    if (res.success && res.data) {
      setActivities((prev) => prev.map((a) => (a.id === act.id ? res.data! : a)));
    } else {
      alert(res.error || 'Failed to update visibility');
    }
    setLoadingId(null);
  };

  const handleDeleteExperience = async (activityId: string) => {
    setLoadingId(activityId);
    const res = await deleteResortActivity(tenantId, activityId);
    if (res.success) {
      setActivities((prev) => prev.filter((a) => a.id !== activityId));
      if (editingId === activityId) resetForm();
    } else {
      alert(res.error || 'Failed to delete experience');
    }
    setLoadingId(null);
  };

  const handleUpdateStatus = async (
    bookingRecordId: string,
    status: 'confirmed' | 'completed' | 'cancelled'
  ) => {
    setLoadingId(bookingRecordId);
    const res = await updateActivityBookingStatus(tenantId, bookingRecordId, status);
    if (res.success) {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingRecordId ? { ...b, status } : b))
      );
    } else {
      alert(res.error || 'Failed to update activity booking status');
    }
    setLoadingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Navigation Tabs */}
      <div className="flex border-b border-stone-200 dark:border-neutral-800">
        <button
          onClick={() => setActiveTab('roster')}
          className={`pb-3 px-4 text-xs font-bold transition-all relative ${
            activeTab === 'roster'
              ? 'text-stone-900 dark:text-white border-b-2 border-emerald-600'
              : 'text-stone-500 hover:text-stone-900 dark:hover:text-white'
          }`}
        >
          Bookings Roster ({bookings.length})
        </button>
        <button
          onClick={() => setActiveTab('catalog')}
          className={`pb-3 px-4 text-xs font-bold transition-all relative ${
            activeTab === 'catalog'
              ? 'text-stone-900 dark:text-white border-b-2 border-emerald-600'
              : 'text-stone-500 hover:text-stone-900 dark:hover:text-white'
          }`}
        >
          Experiences Catalog ({activities.length})
        </button>
      </div>

      {activeTab === 'roster' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bookings.length === 0 ? (
              <div className="col-span-full p-12 text-center rounded-2xl border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
                <span className="text-3xl">🛶</span>
                <p className="mt-2 text-stone-500 text-xs font-bold">No activity bookings scheduled yet.</p>
              </div>
            ) : (
              bookings.map((booking) => {
                const isLoading = loadingId === booking.id;
                return (
                  <div
                    key={booking.id}
                    className="p-5 rounded-2xl border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[10px] font-mono text-stone-400 block uppercase">
                            #{booking.id.slice(0, 8).toUpperCase()}
                          </span>
                          <h3 className="text-base font-black text-stone-900 dark:text-white">
                            {booking.activity_title}
                          </h3>
                          <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                            {booking.guest_name} ({booking.participants} Pax)
                          </p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            booking.status === 'completed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : booking.status === 'cancelled'
                              ? 'bg-stone-100 text-stone-600'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          ● {booking.status}
                        </span>
                      </div>

                      <div className="mt-4 pt-3 border-t border-stone-100 dark:border-neutral-800 space-y-1.5 text-xs text-stone-600 dark:text-stone-300">
                        <div className="flex justify-between">
                          <span>Scheduled Date:</span>
                          <span className="font-semibold">{booking.scheduled_date}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Billing:</span>
                          <span className="font-semibold">
                            {booking.charged_to_folio ? 'Charged to Room Folio' : 'Direct Payment'}
                          </span>
                        </div>
                        <div className="flex justify-between font-bold text-stone-900 dark:text-white pt-1">
                          <span>Total Amount:</span>
                          <span className="text-emerald-600">₹{booking.total_amount_inr.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-stone-100 dark:border-neutral-800 flex gap-2">
                      {booking.status === 'confirmed' && (
                        <button
                          disabled={isLoading}
                          onClick={() => handleUpdateStatus(booking.id, 'completed')}
                          className="flex-1 py-1.5 px-3 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition disabled:opacity-50"
                        >
                          ✓ Mark Completed
                        </button>
                      )}
                      {booking.status !== 'cancelled' && (
                        <button
                          disabled={isLoading}
                          onClick={() => handleUpdateStatus(booking.id, 'cancelled')}
                          className="py-1.5 px-3 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300 transition disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-stone-500">
              Manage experiences displayed on your resort landing page and guest portal.
            </p>
            <button
              type="button"
              onClick={() => {
                if (showForm && !editingId) {
                  resetForm();
                } else {
                  resetForm();
                  setShowForm(true);
                }
              }}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
            >
              {showForm && !editingId ? 'Close Form' : '+ Add Experience'}
            </button>
          </div>

          {showForm && (
            <form
              onSubmit={handleSaveExperience}
              className="rounded-2xl border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 shadow-sm space-y-4"
            >
              <h3 className="text-sm font-black text-stone-900 dark:text-white">
                {editingId ? 'Edit Experience' : 'Add New Experience'}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-stone-600 dark:text-stone-400">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Sunset Coastal Kayaking"
                    className="mt-1 w-full rounded-xl border border-stone-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-xs text-stone-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 dark:text-stone-400">
                    Price (INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={priceInr}
                    onChange={(e) => setPriceInr(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-xs text-stone-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 dark:text-stone-400">
                    Duration (Mins)
                  </label>
                  <input
                    type="number"
                    min={15}
                    step={15}
                    value={durationMins}
                    onChange={(e) => setDurationMins(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-xs text-stone-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-stone-600 dark:text-stone-400">
                    Description
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Guided coastal excursion with gear and refreshments."
                    className="mt-1 w-full rounded-xl border border-stone-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-xs text-stone-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 dark:text-stone-400">
                    Timing
                  </label>
                  <input
                    type="text"
                    value={timing}
                    onChange={(e) => setTiming(e.target.value)}
                    placeholder="05:00 PM - 06:30 PM"
                    className="mt-1 w-full rounded-xl border border-stone-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-xs text-stone-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 dark:text-stone-400">
                    Max Pax
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={maxPax}
                    onChange={(e) => setMaxPax(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-300 dark:border-neutral-700 bg-transparent px-3 py-2 text-xs text-stone-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700 dark:text-stone-300">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 rounded border-stone-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  Visible on public resort landing page
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-xl border border-stone-300 dark:border-neutral-700 px-3.5 py-2 text-xs font-bold text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-neutral-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {isSaving ? 'Saving...' : editingId ? 'Update Experience' : 'Save Experience'}
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activities.map((act) => {
              const isBusy = loadingId === act.id;
              return (
                <div
                  key={act.id}
                  className={`p-5 rounded-2xl border border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm flex flex-col justify-between ${
                    act.is_active === false ? 'opacity-65' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-black text-stone-900 dark:text-white">{act.title}</h3>
                      <span className="shrink-0 text-base font-black text-emerald-600 dark:text-emerald-400">
                        ₹{act.price_inr}
                        <span className="text-[10px] text-stone-400 font-normal"> / pax</span>
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-stone-500 leading-relaxed">{act.description}</p>
                    <div className="mt-3 flex justify-between text-xs text-stone-500">
                      <span>⏱️ {act.duration_minutes} Mins</span>
                      <span>👥 Max {act.max_participants} Pax</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-stone-100 dark:border-neutral-800 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleActive(act)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition disabled:opacity-50 ${
                        act.is_active === false
                          ? 'bg-stone-200 text-stone-700 dark:bg-neutral-800 dark:text-stone-300'
                          : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                      }`}
                    >
                      {act.is_active === false ? 'Hidden' : 'Visible'}
                    </button>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => openEditForm(act)}
                        className="text-xs font-bold text-stone-700 hover:text-emerald-600 dark:text-stone-300 disabled:opacity-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDeleteExperience(act.id)}
                        className="text-xs font-bold text-rose-600 hover:text-rose-500 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

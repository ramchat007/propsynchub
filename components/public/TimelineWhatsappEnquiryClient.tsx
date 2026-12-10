'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Tenant,
  RestaurantCategory,
  RestaurantItem,
  ResortActivity,
  MealPlanCode,
  Room,
  RoomCategory,
} from '@/types';
import {
  resolveHomepageCmsConfig,
  buildInventoryBackedStayWings,
} from '@/lib/homepage-cms-defaults';
import { getAvailableMealPlans, calculateMealPlanCost } from '@/lib/meal-plans';
import {
  submitResortEnquiryLead,
  checkRoomAvailability,
  RoomWithPricing,
} from '@/app/actions/booking';

interface TimelineWhatsappEnquiryClientProps {
  tenant: Tenant;
  tenantParam: string;
  initialUser: {
    id: string;
    email?: string;
    phone?: string;
    fullName?: string;
  } | null;
  restaurantCategories: RestaurantCategory[];
  restaurantItems: RestaurantItem[];
  activities: ResortActivity[];
  roomCategories?: RoomCategory[];
  rooms?: Room[];
}

const STEPS = [
  { num: 1, title: 'Stay & Dates', short: 'Stay', optional: false },
  { num: 2, title: 'Restaurant & Meals', short: 'Meals', optional: true },
  { num: 3, title: 'Activities & Fun', short: 'Activities', optional: true },
  { num: 4, title: 'Guest Details', short: 'Details', optional: false },
  { num: 5, title: 'Review & WhatsApp', short: 'Confirm', optional: false },
] as const;

function getUpcomingSaturday(): string {
  const today = new Date();
  const daysUntilSaturday = (6 - today.getDay() + 7) % 7 || 7;
  const nextSat = new Date(today);
  nextSat.setDate(today.getDate() + daysUntilSaturday);
  return nextSat.toISOString().split('T')[0];
}

function getNextDay(dateStr: string): string {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return getUpcomingSaturday();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export default function TimelineWhatsappEnquiryClient({
  tenant,
  tenantParam,
  initialUser,
  restaurantCategories,
  restaurantItems,
  activities,
  roomCategories = [],
  rooms = [],
}: TimelineWhatsappEnquiryClientProps) {
  const searchParams = useSearchParams();
  const cms = useMemo(() => resolveHomepageCmsConfig(tenant), [tenant]);
  const rawSettings = useMemo(
    () => (tenant.settings || {}) as Record<string, unknown>,
    [tenant.settings]
  );
  const { sahyadri_dark, sahyadri, terracotta, sand, lagoon } = cms.theme;

  const paramStay = searchParams.get('stay');
  const stayOptions = useMemo(() => {
    const hasInventory = roomCategories.length > 0 || rooms.length > 0;
    const { wings } = buildInventoryBackedStayWings(roomCategories, rooms, cms);
    let list: Array<{ label: string; value: string }>;
    if (hasInventory && wings.length > 0) {
      const buyoutOpt = cms.inquiry_section.stay_options.find((o) =>
        o.value.toLowerCase().includes('buyout')
      );
      list = wings.map((w) => ({
        label: `${w.title} (${w.badge_secondary})${
          w.indicative_price_inr ? ` — ₹${w.indicative_price_inr.toLocaleString('en-IN')}/night` : ''
        }`,
        value: w.inquiry_value,
      }));
      if (buyoutOpt) list.push(buyoutOpt);
    } else {
      list = [...cms.inquiry_section.stay_options];
    }

    if (paramStay && !list.some((o) => o.value === paramStay)) {
      list = [{ label: paramStay, value: paramStay }, ...list];
    }
    return list;
  }, [roomCategories, rooms, cms, paramStay]);

  const whatsappNumber =
    (rawSettings.whatsapp_number as string) || tenant.contact_phone || '+919800000000';
  const cleanWhatsApp = whatsappNumber.replace(/\D/g, '') || '919800000000';
  const contactPhone =
    (rawSettings.contact_phone as string) || tenant.contact_phone || '+919800000000';
  const cleanPhone = contactPhone.replace(/\D/g, '') || '919800000000';

  // Timeline step state
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  // Step 1: Stay & Dates
  const defaultCheckIn = searchParams.get('checkIn') || getUpcomingSaturday();
  const [purpose, setPurpose] = useState<string>(
    searchParams.get('purpose') || cms.inquiry_section.purposes[0]?.value || 'Family / Leisure Stay'
  );
  const [selectedStay, setSelectedStay] = useState<string>(
    searchParams.get('stay') ||
      stayOptions[0]?.value ||
      'Best Available Room / Villa'
  );
  const [checkInDate, setCheckInDate] = useState<string>(defaultCheckIn);
  const [checkOutDate, setCheckOutDate] = useState<string>(
    searchParams.get('checkOut') || getNextDay(defaultCheckIn)
  );
  const [adults, setAdults] = useState<number>(
    Math.max(1, parseInt(searchParams.get('guests') || '4', 10) || 4)
  );
  const [children, setChildren] = useState<number>(
    Math.max(0, parseInt(searchParams.get('children') || '0', 10) || 0)
  );

  // Step 2: Restaurant & Meals (Both Meal Plans + Specific Menu Items)
  const rawMealPlanParam = searchParams.get('mealPlan')?.toUpperCase();
  const initialMealPlan: MealPlanCode =
    rawMealPlanParam === 'CP' || rawMealPlanParam === 'MAP' || rawMealPlanParam === 'AP'
      ? rawMealPlanParam
      : 'EP';
  const [mealPlanCode, setMealPlanCode] = useState<MealPlanCode>(initialMealPlan);
  const [mealCart, setMealCart] = useState<Record<string, number>>({});
  const [activeMenuCategory, setActiveMenuCategory] = useState<string>('All');
  const [vegOnly, setVegOnly] = useState<boolean>(false);

  // Step 3: Activities
  const [selectedActivities, setSelectedActivities] = useState<
    Record<string, { selected: boolean; participants: number; preferred_date: string }>
  >({});

  // Step 4: Guest Details & Preferences
  const [guestName, setGuestName] = useState<string>(
    searchParams.get('name') || initialUser?.fullName || ''
  );
  const [guestMobile, setGuestMobile] = useState<string>(
    searchParams.get('mobile') || initialUser?.phone || ''
  );
  const [guestEmail, setGuestEmail] = useState<string>(initialUser?.email || '');
  const [pets, setPets] = useState<boolean>(searchParams.get('pets') === '1');
  const [wheelchair, setWheelchair] = useState<boolean>(searchParams.get('wheelchair') === '1');
  const [specialNotes, setSpecialNotes] = useState<string>('');

  // Live Inventory Availability & Tariff Estimate
  const [liveAvailableRooms, setLiveAvailableRooms] = useState<RoomWithPricing[]>([]);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);

  // Step 5: Submission Feedback
  const [isLoggingLead, setIsLoggingLead] = useState(false);
  const [leadLogged, setLeadLogged] = useState(false);

  const nights = useMemo(() => {
    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(1, diff);
  }, [checkInDate, checkOutDate]);

  useEffect(() => {
    let cancelled = false;
    async function loadAvailability() {
      if (roomCategories.length === 0 && rooms.length === 0) return;
      if (!checkInDate || !checkOutDate || new Date(checkOutDate) <= new Date(checkInDate)) return;
      setIsCheckingAvailability(true);
      try {
        const res = await checkRoomAvailability(
          tenant.id,
          checkInDate,
          checkOutDate,
          Math.min(adults, 12),
          children
        );
        if (!cancelled && res.success && res.rooms) {
          setLiveAvailableRooms(res.rooms);
        }
      } finally {
        if (!cancelled) setIsCheckingAvailability(false);
      }
    }
    loadAvailability();
    return () => {
      cancelled = true;
    };
  }, [tenant.id, checkInDate, checkOutDate, adults, children, roomCategories.length, rooms.length]);

  const matchedAvailabilityRoom = useMemo(() => {
    if (liveAvailableRooms.length === 0) return null;
    const lowerStay = selectedStay.toLowerCase();
    return (
      liveAvailableRooms.find(
        (r) =>
          lowerStay.includes((r.category?.name || r.room_type || r.name).toLowerCase())
      ) || null
    );
  }, [liveAvailableRooms, selectedStay]);

  const availableMealPlans = useMemo(
    () => getAvailableMealPlans(undefined, rawSettings),
    [rawSettings]
  );

  const selectedMealPlanCost = useMemo(
    () => calculateMealPlanCost(mealPlanCode, adults, children, nights, availableMealPlans),
    [mealPlanCode, adults, children, nights, availableMealPlans]
  );

  const availableMenuItems = useMemo(
    () =>
      restaurantItems.filter((item) => {
        if (item.is_available === false) return false;
        if (vegOnly && !item.is_veg) return false;
        if (
          activeMenuCategory !== 'All' &&
          item.category_id !== activeMenuCategory &&
          item.category_name !== activeMenuCategory
        ) {
          return false;
        }
        return true;
      }),
    [restaurantItems, vegOnly, activeMenuCategory]
  );

  const chosenMealsList = useMemo(() => {
    return Object.entries(mealCart)
      .filter(([, qty]) => qty > 0)
      .map(([itemId, qty]) => {
        const item = restaurantItems.find((i) => i.id === itemId);
        if (!item) return null;
        return {
          id: item.id,
          name: item.name,
          quantity: qty,
          price_inr: item.price_inr,
          total_inr: item.price_inr * qty,
        };
      })
      .filter(Boolean) as Array<{
      id: string;
      name: string;
      quantity: number;
      price_inr: number;
      total_inr: number;
    }>;
  }, [mealCart, restaurantItems]);

  const chosenMealsSubtotal = useMemo(
    () => chosenMealsList.reduce((sum, m) => sum + m.total_inr, 0),
    [chosenMealsList]
  );

  const chosenActivitiesList = useMemo(() => {
    return activities
      .filter((act) => selectedActivities[act.id]?.selected)
      .map((act) => {
        const entry = selectedActivities[act.id];
        const pax = entry?.participants || 1;
        return {
          id: act.id,
          title: act.title,
          participants: pax,
          price_inr: act.price_inr,
          total_inr: act.price_inr * pax,
          preferred_date: entry?.preferred_date || checkInDate,
        };
      });
  }, [activities, selectedActivities, checkInDate]);

  const chosenActivitiesSubtotal = useMemo(
    () => chosenActivitiesList.reduce((sum, a) => sum + a.total_inr, 0),
    [chosenActivitiesList]
  );

  const pendingStepsCount = Math.max(0, STEPS.length - currentStep);

  function goToStep(nextStep: number) {
    setCompletedSteps((prev) => Array.from(new Set([...prev, currentStep])));
    setCurrentStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateMealQuantity(itemId: string, delta: number) {
    setMealCart((prev) => {
      const nextQty = Math.max(0, (prev[itemId] || 0) + delta);
      return { ...prev, [itemId]: nextQty };
    });
  }

  function toggleActivity(act: ResortActivity) {
    setSelectedActivities((prev) => {
      const existing = prev[act.id];
      const nextSelected = !existing?.selected;
      return {
        ...prev,
        [act.id]: {
          selected: nextSelected,
          participants: existing?.participants || Math.min(adults + children, act.max_participants || 4),
          preferred_date: existing?.preferred_date || checkInDate,
        },
      };
    });
  }

  function updateActivityParticipants(actId: string, delta: number, maxPax = 50) {
    setSelectedActivities((prev) => {
      const existing = prev[actId] || {
        selected: true,
        participants: 2,
        preferred_date: checkInDate,
      };
      return {
        ...prev,
        [actId]: {
          ...existing,
          participants: Math.min(maxPax, Math.max(1, existing.participants + delta)),
        },
      };
    });
  }

  const whatsappPreviewMessage = useMemo(() => {
    const lines: string[] = [
      `Hello ${cms.brand.display_name} Team! 🌴`,
      `I have built a custom Stay & Experience Enquiry:`,
      ``,
      `📌 *STAY & DATES*`,
      `• Occasion: ${purpose}`,
      `• Preferred Stay/Venue: ${selectedStay}`,
      `• Check-in: ${checkInDate} | Check-out: ${checkOutDate} (${nights} ${nights === 1 ? 'Night' : 'Nights'})`,
      `• Guests: ${adults} Adults${children > 0 ? `, ${children} Children` : ''}`,
      ...(matchedAvailabilityRoom
        ? [
            `• Indicative Stay Tariff: ₹${matchedAvailabilityRoom.grandTotal.toLocaleString(
              'en-IN'
            )} (${nights}N)`,
          ]
        : []),
    ];

    lines.push(``);
    lines.push(`🍽️ *DINING & MEALS*`);
    lines.push(
      `• Meal Plan: ${selectedMealPlanCost.code} (${selectedMealPlanCost.name})${
        selectedMealPlanCost.total_plan_charge_inr > 0
          ? ` — Est. ₹${selectedMealPlanCost.total_plan_charge_inr.toLocaleString('en-IN')}`
          : ' (Room Only)'
      }`
    );
    if (chosenMealsList.length > 0) {
      chosenMealsList.forEach((m) => {
        lines.push(`  - ${m.name} × ${m.quantity} (₹${m.total_inr.toLocaleString('en-IN')})`);
      });
    } else {
      lines.push(`• À La Carte Dishes: Will decide / order at restaurant`);
    }

    if (chosenActivitiesList.length > 0) {
      lines.push(``);
      lines.push(`🎯 *ACTIVITIES & EXPERIENCES*`);
      chosenActivitiesList.forEach((a) => {
        lines.push(
          `• ${a.title} (${a.participants} Pax on ${a.preferred_date}) — ₹${a.total_inr.toLocaleString('en-IN')}`
        );
      });
    }

    const notes: string[] = [];
    if (pets) notes.push('Traveling with Pets');
    if (wheelchair) notes.push('Wheelchair Accessibility Needed');
    if (specialNotes.trim()) notes.push(specialNotes.trim());

    lines.push(``);
    lines.push(`👤 *GUEST DETAILS*`);
    lines.push(`• Name: ${guestName.trim() || 'Guest'}`);
    if (guestMobile.trim()) lines.push(`• Phone: ${guestMobile.trim()}`);
    if (guestEmail.trim()) lines.push(`• Email: ${guestEmail.trim()}`);
    if (notes.length > 0) lines.push(`• Notes: ${notes.join(' | ')}`);

    lines.push(``);
    lines.push(`Please share availability & final package quote. Thank you!`);

    return lines.join('\n');
  }, [
    cms.brand.display_name,
    purpose,
    selectedStay,
    checkInDate,
    checkOutDate,
    nights,
    adults,
    children,
    selectedMealPlanCost,
    chosenMealsList,
    chosenActivitiesList,
    pets,
    wheelchair,
    specialNotes,
    guestName,
    guestMobile,
    guestEmail,
    matchedAvailabilityRoom,
  ]);

  const whatsappUrl = `https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(whatsappPreviewMessage)}`;

  async function handleLogEnquiryCallback() {
    setIsLoggingLead(true);
    try {
      const res = await submitResortEnquiryLead({
        tenantId: tenant.id,
        purpose,
        stayWing: selectedStay,
        checkInDate,
        checkOutDate,
        guestCount: adults + children,
        adults,
        children,
        pets,
        wheelchair,
        guestName,
        guestMobile,
        guestEmail,
        mealPlanCode,
        selectedMeals: chosenMealsList.map((m) => ({
          name: m.name,
          quantity: m.quantity,
          price_inr: m.price_inr,
        })),
        selectedActivities: chosenActivitiesList.map((a) => ({
          title: a.title,
          participants: a.participants,
          price_inr: a.price_inr,
          preferred_date: a.preferred_date,
        })),
        notes: specialNotes,
        source: 'timeline_wizard',
      });
      if (res.success) {
        setLeadLogged(true);
      }
    } finally {
      setIsLoggingLead(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: sand, color: '#1F2937' }}>
      {/* HEADER */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{ backgroundColor: `${sand}F2`, borderColor: `${sahyadri}1A` }}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href={`/${tenantParam}`} className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-black text-white shadow-xs"
              style={{ backgroundColor: sahyadri_dark }}
            >
              {cms.brand.display_name.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <span className="font-editorial text-lg font-bold block leading-none" style={{ color: sahyadri_dark }}>
                {cms.brand.display_name}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: terracotta }}>
                WhatsApp Stay &amp; Experience Planner
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <a
              href={`tel:${cleanPhone}`}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border bg-white px-3.5 py-1.5 text-xs font-bold"
              style={{ borderColor: `${sahyadri}26`, color: sahyadri_dark }}
            >
              📞 {contactPhone}
            </a>
            <Link
              href={`/${tenantParam}`}
              className="rounded-full border px-3.5 py-1.5 text-xs font-bold hover:bg-white transition"
              style={{ borderColor: `${sahyadri}26`, color: sahyadri_dark }}
            >
              ← Back to Homepage
            </Link>
          </div>
        </div>
      </header>

      {/* TIMELINE STEP PROGRESS BAR */}
      <section className="border-b bg-white/90 py-5" style={{ borderColor: `${sahyadri}1A` }}>
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: terracotta }}>
                Booking Enquiry Timeline
              </span>
              <h1 className="font-editorial text-xl sm:text-2xl font-bold" style={{ color: sahyadri_dark }}>
                Step {currentStep} of {STEPS.length}: {STEPS[currentStep - 1].title}
              </h1>
            </div>
            <div
              className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold self-start sm:self-auto"
              style={{
                backgroundColor: pendingStepsCount === 0 ? '#D8F3DC' : '#F4E4DE',
                color: pendingStepsCount === 0 ? sahyadri_dark : terracotta,
              }}
            >
              <span>
                {pendingStepsCount === 0
                  ? '✓ Final Step — Ready to Send!'
                  : `${pendingStepsCount} ${pendingStepsCount === 1 ? 'step' : 'steps'} remaining`}
              </span>
            </div>
          </div>

          {/* Horizontal Stepper Timeline */}
          <div className="relative flex items-start justify-between gap-1 sm:gap-2">
            {STEPS.map((step, idx) => {
              const isCompleted = completedSteps.includes(step.num) && currentStep !== step.num;
              const isCurrent = currentStep === step.num;
              const isPast = step.num < currentStep;
              const canJump = isCompleted || isPast || step.num <= currentStep;

              return (
                <div key={step.num} className="relative flex-1 flex flex-col items-center text-center">
                  {/* Connector line */}
                  {idx < STEPS.length - 1 && (
                    <div
                      className="absolute top-4 left-1/2 w-full h-0.5 -z-0"
                      style={{
                        backgroundColor:
                          step.num < currentStep || isCompleted ? sahyadri : '#E5E7EB',
                      }}
                    />
                  )}

                  <button
                    type="button"
                    disabled={!canJump}
                    onClick={() => canJump && setCurrentStep(step.num)}
                    className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold transition-all ${
                      isCurrent ? 'ring-4 ring-emerald-900/15 scale-110' : ''
                    } ${canJump ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                    style={{
                      backgroundColor: isCurrent
                        ? terracotta
                        : isCompleted || isPast
                        ? sahyadri_dark
                        : '#E5E7EB',
                      color: isCurrent || isCompleted || isPast ? '#FFFFFF' : '#6B7280',
                    }}
                  >
                    {isCompleted || isPast ? '✓' : step.num}
                  </button>

                  <span
                    className={`mt-2 text-[11px] sm:text-xs font-bold leading-tight ${
                      isCurrent ? '' : 'text-gray-600'
                    }`}
                    style={isCurrent ? { color: terracotta } : {}}
                  >
                    <span className="hidden sm:inline">{step.title}</span>
                    <span className="sm:hidden">{step.short}</span>
                  </span>
                  <span className="text-[10px] text-gray-400">
                    {isCurrent
                      ? 'In Progress'
                      : isCompleted || isPast
                      ? 'Done'
                      : step.optional
                      ? 'Optional'
                      : 'Pending'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* MAIN STEP CONTENT */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <div className="rounded-3xl border bg-white p-6 shadow-md sm:p-8" style={{ borderColor: `${sahyadri}1A` }}>
          {/* =============================================================== */}
          {/* STEP 1: STAY, OCCASION & DATES                                  */}
          {/* =============================================================== */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-bold" style={{ color: sahyadri_dark }}>
                  Choose Your Occasion, Dates &amp; Stay Wing
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 mt-1">
                  Tell us when you plan to visit and which zoned stay wing fits your group.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                  Occasion / Purpose
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {cms.inquiry_section.purposes.map((p) => {
                    const active = purpose === p.value;
                    return (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setPurpose(p.value)}
                        className={`p-3 rounded-2xl text-xs font-bold text-left transition ${
                          active ? 'border-2' : 'border'
                        }`}
                        style={
                          active
                            ? {
                                borderColor: sahyadri_dark,
                                backgroundColor: '#D8F3DC66',
                                color: sahyadri_dark,
                              }
                            : { borderColor: `${sahyadri}26`, backgroundColor: sand }
                        }
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                  Preferred Stay Wing / Venue
                </label>
                <select
                  value={selectedStay}
                  onChange={(e) => setSelectedStay(e.target.value)}
                  className="w-full rounded-xl border p-3.5 text-sm font-semibold focus:outline-none"
                  style={{ backgroundColor: sand, borderColor: `${sahyadri}33`, color: sahyadri_dark }}
                >
                  {stayOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                {(roomCategories.length > 0 || rooms.length > 0) && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                    {isCheckingAvailability ? (
                      <span className="text-gray-500">Checking live room availability...</span>
                    ) : matchedAvailabilityRoom ? (
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-bold"
                        style={{ backgroundColor: '#D8F3DC', color: sahyadri_dark }}
                      >
                        ✓ Available for selected dates • Est. ₹
                        {matchedAvailabilityRoom.grandTotal.toLocaleString('en-IN')} ({nights}N)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 font-bold text-amber-800">
                        ℹ️ On-Request / Group Package — Resort desk will confirm exact availability &amp; tariff on WhatsApp
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Check-In Date
                  </label>
                  <input
                    type="date"
                    value={checkInDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCheckInDate(val);
                      if (new Date(val) >= new Date(checkOutDate)) {
                        setCheckOutDate(getNextDay(val));
                      }
                    }}
                    className="w-full rounded-xl border p-3 text-xs font-bold"
                    style={{ backgroundColor: sand, borderColor: `${sahyadri}33` }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Check-Out Date
                  </label>
                  <input
                    type="date"
                    min={checkInDate}
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="w-full rounded-xl border p-3 text-xs font-bold"
                    style={{ backgroundColor: sand, borderColor: `${sahyadri}33` }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Adults
                  </label>
                  <div
                    className="flex items-center justify-between rounded-xl border px-3 py-2"
                    style={{ backgroundColor: sand, borderColor: `${sahyadri}33` }}
                  >
                    <button
                      type="button"
                      onClick={() => setAdults((a) => Math.max(1, a - 1))}
                      className="h-7 w-7 rounded-lg bg-white font-bold shadow-xs"
                    >
                      −
                    </button>
                    <span className="text-xs font-extrabold">{adults} Adults</span>
                    <button
                      type="button"
                      onClick={() => setAdults((a) => Math.min(250, a + 1))}
                      className="h-7 w-7 rounded-lg bg-white font-bold shadow-xs"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Children
                  </label>
                  <div
                    className="flex items-center justify-between rounded-xl border px-3 py-2"
                    style={{ backgroundColor: sand, borderColor: `${sahyadri}33` }}
                  >
                    <button
                      type="button"
                      onClick={() => setChildren((c) => Math.max(0, c - 1))}
                      className="h-7 w-7 rounded-lg bg-white font-bold shadow-xs"
                    >
                      −
                    </button>
                    <span className="text-xs font-extrabold">{children} Kids</span>
                    <button
                      type="button"
                      onClick={() => setChildren((c) => Math.min(100, c + 1))}
                      className="h-7 w-7 rounded-lg bg-white font-bold shadow-xs"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="rounded-xl px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-sm hover:brightness-110"
                  style={{ backgroundColor: terracotta }}
                >
                  Continue to Restaurant &amp; Meals →
                </button>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* STEP 2: RESTAURANT & MEALS (MEAL PLANS + MENU ITEMS)            */}
          {/* =============================================================== */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-editorial text-2xl font-bold" style={{ color: sahyadri_dark }}>
                    Add Meal Plans &amp; Restaurant Dishes
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1">
                    Select a stay meal plan and/or pre-pick fresh Konkani &amp; multi-cuisine items from our lakefront restaurant.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="self-start text-xs font-bold underline text-gray-500 hover:text-gray-800"
                >
                  Skip Meals for Now →
                </button>
              </div>

              {/* Part A: Meal Plans */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600">
                  1. Choose Stay Meal Plan (EP / CP / MAP / AP)
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {availableMealPlans
                    .filter((p) => p.is_available !== false)
                    .map((plan) => {
                      const isSelected = mealPlanCode === plan.code;
                      const cost = calculateMealPlanCost(
                        plan.code,
                        adults,
                        children,
                        nights,
                        availableMealPlans
                      );
                      return (
                        <button
                          key={plan.code}
                          type="button"
                          onClick={() => setMealPlanCode(plan.code)}
                          className={`rounded-2xl border p-4 text-left transition ${
                            isSelected ? 'border-2 shadow-xs' : 'border'
                          }`}
                          style={
                            isSelected
                              ? {
                                  borderColor: sahyadri_dark,
                                  backgroundColor: '#D8F3DC66',
                                }
                              : { borderColor: `${sahyadri}26`, backgroundColor: sand }
                          }
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black uppercase" style={{ color: sahyadri_dark }}>
                              {plan.code} · {plan.short_label}
                            </span>
                            {isSelected && <span className="text-xs font-bold" style={{ color: sahyadri }}>✓</span>}
                          </div>
                          <p className="mt-1.5 text-sm font-extrabold" style={{ color: terracotta }}>
                            {cost.total_plan_charge_inr === 0
                              ? 'Room Only'
                              : `+₹${cost.total_plan_charge_inr.toLocaleString('en-IN')}`}
                          </p>
                          <p className="mt-1 text-[11px] text-gray-600 leading-snug">
                            {plan.description || plan.name}
                          </p>
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* Part B: Restaurant Menu Items */}
              <div className="space-y-4 border-t border-gray-100 pt-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600">
                    2. Pre-Select Restaurant Dishes / Starters / Combos ({chosenMealsList.length} selected)
                  </h3>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-emerald-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={vegOnly}
                      onChange={(e) => setVegOnly(e.target.checked)}
                      className="h-4 w-4 accent-emerald-700"
                    />
                    🟢 Pure Veg Only
                  </label>
                </div>

                {/* Menu Category Tabs */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveMenuCategory('All')}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                      activeMenuCategory === 'All' ? 'text-white' : 'bg-stone-100 text-gray-700'
                    }`}
                    style={activeMenuCategory === 'All' ? { backgroundColor: sahyadri_dark } : {}}
                  >
                    All Dishes
                  </button>
                  {restaurantCategories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveMenuCategory(cat.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                        activeMenuCategory === cat.id ? 'text-white' : 'bg-stone-100 text-gray-700'
                      }`}
                      style={
                        activeMenuCategory === cat.id ? { backgroundColor: sahyadri_dark } : {}
                      }
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {availableMenuItems.map((item) => {
                    const qty = mealCart[item.id] || 0;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border p-4"
                        style={{
                          backgroundColor: qty > 0 ? '#D8F3DC40' : sand,
                          borderColor: qty > 0 ? sahyadri : `${sahyadri}1A`,
                        }}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px]">{item.is_veg ? '🟢' : '🔴'}</span>
                            <h4 className="text-sm font-bold truncate" style={{ color: sahyadri_dark }}>
                              {item.name}
                            </h4>
                          </div>
                          {item.description && (
                            <p className="text-[11px] text-gray-600 line-clamp-2 mt-0.5">
                              {item.description}
                            </p>
                          )}
                          <p className="text-xs font-extrabold mt-1" style={{ color: terracotta }}>
                            ₹{item.price_inr.toLocaleString('en-IN')}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => updateMealQuantity(item.id, 1)}
                              className="rounded-xl px-3.5 py-2 text-xs font-bold text-white"
                              style={{ backgroundColor: sahyadri_dark }}
                            >
                              + Add
                            </button>
                          ) : (
                            <div className="flex items-center gap-2 rounded-xl bg-white border px-2 py-1">
                              <button
                                type="button"
                                onClick={() => updateMealQuantity(item.id, -1)}
                                className="h-6 w-6 rounded-md bg-stone-100 text-xs font-bold"
                              >
                                −
                              </button>
                              <span className="text-xs font-extrabold w-4 text-center">{qty}</span>
                              <button
                                type="button"
                                onClick={() => updateMealQuantity(item.id, 1)}
                                className="h-6 w-6 rounded-md bg-stone-100 text-xs font-bold"
                              >
                                +
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="rounded-xl border px-5 py-2.5 text-xs font-bold text-gray-700"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="rounded-xl px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-sm hover:brightness-110"
                  style={{ backgroundColor: terracotta }}
                >
                  Continue to Activities →
                </button>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* STEP 3: RESORT ACTIVITIES & EXPERIENCES                         */}
          {/* =============================================================== */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-editorial text-2xl font-bold" style={{ color: sahyadri_dark }}>
                    Add Resort Activities &amp; Excursions
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1">
                    Include curated adventures, spa therapies, bonfire setups, or local outdoor experiences in your enquiry.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => goToStep(4)}
                  className="self-start text-xs font-bold underline text-gray-500 hover:text-gray-800"
                >
                  Skip Activities →
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {activities.map((act) => {
                  const state = selectedActivities[act.id];
                  const isSelected = Boolean(state?.selected);
                  const pax = state?.participants || Math.min(adults + children, act.max_participants || 4);

                  return (
                    <div
                      key={act.id}
                      className={`rounded-2xl border p-5 transition flex flex-col justify-between ${
                        isSelected ? 'border-2' : 'border'
                      }`}
                      style={{
                        backgroundColor: isSelected ? '#D8F3DC40' : sand,
                        borderColor: isSelected ? sahyadri_dark : `${sahyadri}1A`,
                      }}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-bold" style={{ color: sahyadri_dark }}>
                            {act.title}
                          </h3>
                          <span className="text-sm font-extrabold shrink-0" style={{ color: terracotta }}>
                            ₹{act.price_inr.toLocaleString('en-IN')} / pax
                          </span>
                        </div>
                        {act.description && (
                          <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">{act.description}</p>
                        )}
                        <div className="mt-2.5 flex flex-wrap gap-3 text-[11px] font-semibold text-gray-500">
                          <span>⏱️ {act.duration_minutes} mins</span>
                          {act.timing && <span>🕒 {act.timing}</span>}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-emerald-950/10 flex items-center justify-between gap-3">
                        {isSelected ? (
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-gray-600">Participants:</span>
                            <button
                              type="button"
                              onClick={() =>
                                updateActivityParticipants(act.id, -1, act.max_participants || 50)
                              }
                              className="h-7 w-7 rounded-lg bg-white border text-xs font-bold"
                            >
                              −
                            </button>
                            <span className="text-xs font-extrabold">{pax}</span>
                            <button
                              type="button"
                              onClick={() =>
                                updateActivityParticipants(act.id, 1, act.max_participants || 50)
                              }
                              className="h-7 w-7 rounded-lg bg-white border text-xs font-bold"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-500">Optional add-on</span>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleActivity(act)}
                          className="rounded-xl px-4 py-2 text-xs font-bold text-white"
                          style={{ backgroundColor: isSelected ? terracotta : sahyadri_dark }}
                        >
                          {isSelected ? '✓ Added (Remove)' : '+ Add Activity'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="rounded-xl border px-5 py-2.5 text-xs font-bold text-gray-700"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(4)}
                  className="rounded-xl px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-sm hover:brightness-110"
                  style={{ backgroundColor: terracotta }}
                >
                  Continue to Guest Details →
                </button>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* STEP 4: GUEST DETAILS & SPECIAL PREFERENCES                     */}
          {/* =============================================================== */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-bold" style={{ color: sahyadri_dark }}>
                  Your Contact Details &amp; Preferences
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 mt-1">
                  Enter your details so our resort desk can reply on WhatsApp or call with an exact quote.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full rounded-xl border p-3 text-xs font-semibold"
                    style={{ backgroundColor: sand, borderColor: `${sahyadri}33` }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    WhatsApp / Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={guestMobile}
                    onChange={(e) => setGuestMobile(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border p-3 text-xs font-semibold"
                    style={{ backgroundColor: sand, borderColor: `${sahyadri}33` }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full rounded-xl border p-3 text-xs font-semibold"
                    style={{ backgroundColor: sand, borderColor: `${sahyadri}33` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <label
                  className="inline-flex items-center gap-2.5 cursor-pointer px-4 py-2.5 rounded-xl border"
                  style={{ backgroundColor: sand, borderColor: `${sahyadri}26` }}
                >
                  <input
                    type="checkbox"
                    checked={pets}
                    onChange={(e) => setPets(e.target.checked)}
                    className="w-4 h-4 accent-emerald-900"
                  />
                  <span className="text-xs font-semibold">{cms.inquiry_section.pets_label}</span>
                </label>

                <label
                  className="inline-flex items-center gap-2.5 cursor-pointer px-4 py-2.5 rounded-xl border"
                  style={{ backgroundColor: sand, borderColor: `${sahyadri}26` }}
                >
                  <input
                    type="checkbox"
                    checked={wheelchair}
                    onChange={(e) => setWheelchair(e.target.checked)}
                    className="w-4 h-4 accent-emerald-900"
                  />
                  <span className="text-xs font-semibold">{cms.inquiry_section.wheelchair_label}</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Special Requests / Dietary Notes
                </label>
                <textarea
                  rows={3}
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  placeholder="Jain meal preferences, early check-in, wedding decor needs, corporate projector..."
                  className="w-full rounded-xl border p-3 text-xs font-medium"
                  style={{ backgroundColor: sand, borderColor: `${sahyadri}33` }}
                />
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="rounded-xl border px-5 py-2.5 text-xs font-bold text-gray-700"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(5)}
                  className="rounded-xl px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-sm hover:brightness-110"
                  style={{ backgroundColor: terracotta }}
                >
                  Review &amp; Generate WhatsApp Enquiry →
                </button>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* STEP 5: REVIEW SUMMARY & SEND WHATSAPP ENQUIRY                  */}
          {/* =============================================================== */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: lagoon }}>
                  ✓ All Steps Complete
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-bold mt-1" style={{ color: sahyadri_dark }}>
                  Review Your Custom Enquiry &amp; Send on WhatsApp
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 mt-1">
                  Zero online payment required now. Send this summary directly to our resort desk on WhatsApp for instant confirmation &amp; best direct tariff.
                </p>
              </div>

              {/* Structured Summary Cards */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-2xl border p-4" style={{ backgroundColor: sand, borderColor: `${sahyadri}1A` }}>
                  <p className="text-[11px] font-bold uppercase text-gray-500">1. Stay &amp; Group</p>
                  <p className="text-sm font-bold mt-1" style={{ color: sahyadri_dark }}>
                    {selectedStay}
                  </p>
                  <p className="text-xs text-gray-700 mt-1">{purpose}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {checkInDate} → {checkOutDate} ({nights}N) • {adults}A{children > 0 ? ` + ${children}C` : ''}
                  </p>
                </div>

                <div className="rounded-2xl border p-4" style={{ backgroundColor: sand, borderColor: `${sahyadri}1A` }}>
                  <p className="text-[11px] font-bold uppercase text-gray-500">2. Dining &amp; Meals</p>
                  <p className="text-sm font-bold mt-1" style={{ color: sahyadri_dark }}>
                    {selectedMealPlanCost.code} • {selectedMealPlanCost.name}
                  </p>
                  <p className="text-xs text-gray-700 mt-1">
                    {chosenMealsList.length > 0
                      ? `${chosenMealsList.length} restaurant items added (₹${chosenMealsSubtotal.toLocaleString('en-IN')})`
                      : 'No à la carte pre-orders'}
                  </p>
                </div>

                <div className="rounded-2xl border p-4" style={{ backgroundColor: sand, borderColor: `${sahyadri}1A` }}>
                  <p className="text-[11px] font-bold uppercase text-gray-500">3. Activities</p>
                  <p className="text-sm font-bold mt-1" style={{ color: sahyadri_dark }}>
                    {chosenActivitiesList.length} {chosenActivitiesList.length === 1 ? 'Activity' : 'Activities'} Selected
                  </p>
                  <p className="text-xs text-gray-700 mt-1">
                    {chosenActivitiesSubtotal > 0
                      ? `Est. Add-on: ₹${chosenActivitiesSubtotal.toLocaleString('en-IN')}`
                      : 'Optional — can add at resort'}
                  </p>
                </div>
              </div>

              {/* WhatsApp Message Preview */}
              <div
                className="rounded-2xl p-5 font-mono text-xs sm:text-sm leading-relaxed text-white/95"
                style={{ backgroundColor: sahyadri_dark }}
              >
                <span className="block text-[10px] uppercase tracking-widest text-teal-200 font-sans font-bold mb-2">
                  Live WhatsApp Message Preview:
                </span>
                <p className="whitespace-pre-line">{whatsappPreviewMessage}</p>
              </div>

              {leadLogged && (
                <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs font-bold text-emerald-900">
                  ✓ Your complete enquiry (Stay + Meals + Activities) has been logged for our resort desk. You can also send it directly on WhatsApp below!
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentStep(4)}
                  className="rounded-2xl border px-5 py-3.5 text-xs font-bold text-gray-700"
                >
                  ← Edit Details
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (!leadLogged) handleLogEnquiryCallback();
                  }}
                  className="flex-1 py-4 px-6 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm sm:text-base shadow-lg transition-all flex items-center justify-center gap-2.5"
                >
                  <span>💬 Send Complete Enquiry on WhatsApp</span>
                </a>

                <button
                  type="button"
                  disabled={isLoggingLead || leadLogged}
                  onClick={handleLogEnquiryCallback}
                  className="py-4 px-6 rounded-2xl text-white font-bold text-xs sm:text-sm transition-all disabled:opacity-60"
                  style={{ backgroundColor: sahyadri_dark }}
                >
                  {isLoggingLead
                    ? 'Saving...'
                    : leadLogged
                    ? '✓ Callback Logged'
                    : 'Request Resort Callback'}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

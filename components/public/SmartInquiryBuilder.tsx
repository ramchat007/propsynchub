'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Tenant,
  Room,
  RoomCategory,
  HomepageCmsConfig,
  CmsStayWing,
  MealPlanCode,
} from '@/types';
import { getAvailableMealPlans } from '@/lib/meal-plans';
import {
  checkRoomAvailability,
  submitResortEnquiryLead,
  RoomWithPricing,
} from '@/app/actions/booking';

export interface InquiryPresetPayload {
  purpose?: string;
  stayValue?: string;
  guests?: number;
  nonce: number;
}

interface SmartInquiryBuilderProps {
  tenant: Tenant;
  tenantParam?: string;
  cms: HomepageCmsConfig;
  categories: RoomCategory[];
  rooms: Room[];
  visibleWings: CmsStayWing[];
  totalResortPax: number;
  cleanWhatsApp: string;
  externalPreset?: InquiryPresetPayload | null;
  onCallbackLogged?: () => void;
}

interface SmartWingProfile {
  id: string;
  title: string;
  subtitle: string;
  inquiryValue: string;
  totalUnits: number;
  openUnits: number;
  perUnitPax: number;
  totalPax: number;
  openPax: number;
  isMaintenance: boolean;
  isSoldOutForDates: boolean;
}

type SelectionMode = 'single' | 'combo' | 'buyout';

function getUpcomingSaturday(): string {
  const today = new Date();
  const daysUntilSaturday = (6 - today.getDay() + 7) % 7 || 7;
  const nextSat = new Date(today);
  nextSat.setDate(today.getDate() + daysUntilSaturday);
  return nextSat.toISOString().split('T')[0];
}

function addDaysToIso(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) {
    const fallback = new Date(getUpcomingSaturday());
    fallback.setDate(fallback.getDate() + days);
    return fallback.toISOString().split('T')[0];
  }
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function countWeekendNights(checkIn: string, nights: number): number {
  const start = new Date(checkIn);
  if (Number.isNaN(start.getTime())) return 0;
  let weekend = 0;
  for (let i = 0; i < nights; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const day = d.getDay();
    if (day === 5 || day === 6) weekend += 1;
  }
  return weekend;
}

export default function SmartInquiryBuilder({
  tenant,
  cms,
  categories,
  rooms,
  visibleWings,
  totalResortPax,
  cleanWhatsApp,
  externalPreset,
  onCallbackLogged,
}: SmartInquiryBuilderProps) {
  const { sahyadri_dark, sahyadri, terracotta, sand } = cms.theme;
  const rawSettings = useMemo(
    () => (tenant.settings || {}) as Record<string, unknown>,
    [tenant.settings]
  );
  const hasInventoryData = categories.length > 0 || rooms.length > 0;

  // Dates & Nights State
  const [checkInDate, setCheckInDate] = useState<string>('');
  const [checkOutDate, setCheckOutDate] = useState<string>('');

  useEffect(() => {
    const sat = getUpcomingSaturday();
    setCheckInDate(sat);
    setCheckOutDate(addDaysToIso(sat, 1));
  }, []);

  const nights = useMemo(() => {
    if (!checkInDate || !checkOutDate) return 1;
    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(1, diff);
  }, [checkInDate, checkOutDate]);

  const weekendNights = useMemo(
    () => (checkInDate ? countWeekendNights(checkInDate, nights) : 0),
    [checkInDate, nights]
  );

  // Live availability for selected dates
  const [liveAvailableRooms, setLiveAvailableRooms] = useState<RoomWithPricing[]>([]);
  const [liveAvailabilityChecked, setLiveAvailabilityChecked] = useState(false);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadDatesAvailability() {
      if (!hasInventoryData || !checkInDate || !checkOutDate) return;
      if (new Date(checkOutDate) <= new Date(checkInDate)) return;

      setIsCheckingAvailability(true);
      try {
        const res = await checkRoomAvailability(tenant.id, checkInDate, checkOutDate, 1, 0);
        if (!cancelled && res.success && res.rooms) {
          setLiveAvailableRooms(res.rooms);
          setLiveAvailabilityChecked(true);
        }
      } catch {
        // Silent fallback to static inventory counts
      } finally {
        if (!cancelled) setIsCheckingAvailability(false);
      }
    }
    loadDatesAvailability();
    return () => {
      cancelled = true;
    };
  }, [hasInventoryData, tenant.id, checkInDate, checkOutDate]);

  // Build smart inventory-backed profiles for each stay wing
  const smartWings: SmartWingProfile[] = useMemo(() => {
    return visibleWings.map((w) => {
      const matchedCat = categories.find(
        (c) => c.id === w.id || c.name.toLowerCase() === w.title.toLowerCase()
      );
      const catRooms = rooms.filter(
        (r) =>
          (matchedCat && r.category_id === matchedCat.id) ||
          r.room_type?.toLowerCase() === w.title.toLowerCase()
      );
      const activeRooms = catRooms.filter(
        (r) => r.status !== 'maintenance' && r.status !== 'blocked'
      );

      const perUnitPax = matchedCat
        ? matchedCat.max_total_guests || matchedCat.max_adults + matchedCat.max_children || 2
        : parseInt(w.matrix_capacity_per_unit.replace(/\D/g, ''), 10) || 4;

      const totalUnits = catRooms.length > 0 ? activeRooms.length : 1;
      const totalPax =
        catRooms.length > 0
          ? totalUnits * perUnitPax
          : parseInt(w.matrix_total_pax.replace(/\D/g, ''), 10) || perUnitPax;

      let openUnits = totalUnits;
      if (liveAvailabilityChecked && catRooms.length > 0) {
        const openForWing = liveAvailableRooms.filter(
          (lr) =>
            (matchedCat && lr.category_id === matchedCat.id) ||
            lr.room_type?.toLowerCase() === w.title.toLowerCase()
        );
        openUnits = openForWing.length;
      }

      const isMaintenance = catRooms.length > 0 && activeRooms.length === 0;
      const isSoldOutForDates =
        liveAvailabilityChecked && catRooms.length > 0 && openUnits === 0 && !isMaintenance;

      return {
        id: w.id,
        title: w.title,
        subtitle: w.badge_secondary,
        inquiryValue: w.inquiry_value,
        totalUnits,
        openUnits,
        perUnitPax,
        totalPax,
        openPax: openUnits * perUnitPax,
        isMaintenance,
        isSoldOutForDates,
      };
    });
  }, [visibleWings, categories, rooms, liveAvailabilityChecked, liveAvailableRooms]);

  const effectiveTotalResortPax = useMemo(() => {
    if (totalResortPax > 0) return totalResortPax;
    return smartWings.reduce((acc, w) => acc + w.totalPax, 0);
  }, [totalResortPax, smartWings]);

  // Core Builder State
  const [purpose, setPurpose] = useState<string>(
    cms.inquiry_section.purposes[0]?.value || 'Family / Leisure Stay'
  );
  const [guestCount, setGuestCount] = useState<number>(cms.inquiry_section.slider_default || 12);
  const [selectionMode, setSelectionMode] = useState<SelectionMode>('single');
  const [selectedWingId, setSelectedWingId] = useState<string>(visibleWings[0]?.id || '');
  const [comboCounts, setComboCounts] = useState<Record<string, number>>({});
  const [mealPlanCode, setMealPlanCode] = useState<MealPlanCode>('EP');
  const [eventAddons, setEventAddons] = useState<string[]>([]);
  const [showEventAddons, setShowEventAddons] = useState(false);
  const [pets, setPets] = useState(false);
  const [wheelchair, setWheelchair] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestMobile, setGuestMobile] = useState('');
  const [callbackError, setCallbackError] = useState<string | null>(null);
  const [isLoggingCallback, setIsLoggingCallback] = useState(false);
  const [enquirySubmitted, setEnquirySubmitted] = useState(false);

  const mealPlans = useMemo(() => getAvailableMealPlans(null, rawSettings), [rawSettings]);

  const buyoutOption = useMemo(
    () =>
      cms.inquiry_section.stay_options.find((o) => o.value.toLowerCase().includes('buyout')) || {
        label: `Full Resort Buyout (${smartWings.reduce((s, w) => s + w.totalUnits, 0)} Units • Up to ${effectiveTotalResortPax} Overnight Pax)`,
        value: 'Full Resort Buyout (All Stays + Event Spaces)',
      },
    [cms.inquiry_section.stay_options, smartWings, effectiveTotalResortPax]
  );

  // Zone / Event venue pills derived generically from CMS zones
  const eventVenuePills = useMemo(() => {
    const zones = cms.events_section?.zones || [];
    const seen = new Set<string>();
    const list: string[] = [];
    zones.forEach((z) => {
      const label = z.title?.trim();
      if (label && !seen.has(label)) {
        seen.add(label);
        list.push(label);
      }
    });
    return list;
  }, [cms.events_section?.zones]);

  // Keep selectedWingId valid if wings change
  useEffect(() => {
    if (smartWings.length > 0 && !smartWings.some((w) => w.id === selectedWingId)) {
      setSelectedWingId(smartWings[0].id);
    }
  }, [smartWings, selectedWingId]);

  // Smart Auto-Fit Recommendation Engine
  const smartRecommendation = useMemo(() => {
    const activeOpenWings = smartWings.filter(
      (w) => !w.isMaintenance && !w.isSoldOutForDates && w.openUnits > 0
    );
    const totalOpenPax = activeOpenWings.reduce((s, w) => s + w.openPax, 0);
    const pLower = purpose.toLowerCase();
    const isLargeEvent =
      (effectiveTotalResortPax > 0 && guestCount > effectiveTotalResortPax) ||
      (pLower.includes('wedding') && guestCount >= 60);

    // 1. Full Resort Buyout for large events or exceeding total resort overnight capacity
    if (isLargeEvent || (totalOpenPax > 0 && guestCount > totalOpenPax)) {
      return {
        mode: 'buyout' as SelectionMode,
        wingId: '',
        comboMap: {} as Record<string, number>,
        totalCapacity: totalOpenPax || effectiveTotalResortPax,
        unitsNeeded: activeOpenWings.reduce((s, w) => s + w.openUnits, 0),
        headline: `Full Resort Buyout recommended for ${guestCount} guests`,
        reason:
          totalOpenPax > 0 && guestCount > totalOpenPax
            ? `Exceeds single-stay overnight capacity (${totalOpenPax} pax open) — book all stays + event spaces.`
            : 'Includes all residential wings plus dedicated event lawns & common spaces.',
      };
    }

    // 2. Single Wing Fit
    const singleCandidates = activeOpenWings.filter((w) => w.openPax >= guestCount);
    if (singleCandidates.length > 0) {
      // Score: match purpose hint if any, then prefer tightest comfortable capacity
      const scored = [...singleCandidates].sort((a, b) => {
        const aTitle = a.title.toLowerCase();
        const bTitle = b.title.toLowerCase();
        const aPurposeMatch =
          (pLower.includes('corporate') && (aTitle.includes('dorm') || aTitle.includes('deluxe'))) ||
          (pLower.includes('wellness') && (aTitle.includes('standard') || aTitle.includes('villa'))) ||
          (pLower.includes('family') && guestCount <= 12 && (aTitle.includes('villa') || aTitle.includes('cozy')))
            ? -1
            : 0;
        const bPurposeMatch =
          (pLower.includes('corporate') && (bTitle.includes('dorm') || bTitle.includes('deluxe'))) ||
          (pLower.includes('wellness') && (bTitle.includes('standard') || bTitle.includes('villa'))) ||
          (pLower.includes('family') && guestCount <= 12 && (bTitle.includes('villa') || bTitle.includes('cozy')))
            ? -1
            : 0;
        if (aPurposeMatch !== bPurposeMatch) return aPurposeMatch - bPurposeMatch;
        return a.openPax - b.openPax;
      });

      const best = scored[0];
      const unitsNeeded = Math.max(1, Math.min(best.openUnits, Math.ceil(guestCount / best.perUnitPax)));
      return {
        mode: 'single' as SelectionMode,
        wingId: best.id,
        comboMap: {} as Record<string, number>,
        totalCapacity: unitsNeeded * best.perUnitPax,
        unitsNeeded,
        headline: `Best Fit: ${unitsNeeded > 1 ? `${unitsNeeded}× ` : ''}${best.title} (Up to ${unitsNeeded * best.perUnitPax} Pax)`,
        reason: `Accommodates ${guestCount} guests in ${unitsNeeded} ${
          unitsNeeded === 1 ? 'unit' : 'units'
        } without splitting across categories.`,
      };
    }

    // 3. Multi-Wing Combination (exceeds any single wing, fits across resort)
    const sortedForCombo = [...activeOpenWings].sort((a, b) => b.openPax - a.openPax);
    let remaining = guestCount;
    const comboMap: Record<string, number> = {};
    let comboCapacity = 0;
    let comboUnits = 0;

    for (const w of sortedForCombo) {
      if (remaining <= 0) break;
      const units = Math.min(w.openUnits, Math.ceil(remaining / w.perUnitPax));
      if (units > 0) {
        comboMap[w.id] = units;
        const cap = units * w.perUnitPax;
        comboCapacity += cap;
        comboUnits += units;
        remaining -= cap;
      }
    }

    const summaryParts = Object.entries(comboMap)
      .map(([id, cnt]) => {
        const wing = smartWings.find((w) => w.id === id);
        return wing ? `${cnt}× ${wing.title}` : '';
      })
      .filter(Boolean);

    return {
      mode: 'combo' as SelectionMode,
      wingId: '',
      comboMap,
      totalCapacity: comboCapacity,
      unitsNeeded: comboUnits,
      headline: `Recommended Multi-Wing Mix: ${summaryParts.join(' + ')}`,
      reason: `Combines ${comboUnits} units across wings for up to ${comboCapacity} guests.`,
    };
  }, [smartWings, guestCount, purpose, effectiveTotalResortPax]);

  // Apply Purpose Preset cleanly against live inventory
  function applyPurposePreset(purposeVal: string, guestsOverride?: number, stayOverride?: string) {
    setPurpose(purposeVal);
    const pLower = purposeVal.toLowerCase();
    const nextGuests =
      guestsOverride ??
      (pLower.includes('wedding')
        ? 180
        : pLower.includes('corporate')
        ? 45
        : pLower.includes('wellness')
        ? 24
        : cms.inquiry_section.slider_default || 12);

    setGuestCount(nextGuests);

    if (pLower.includes('wedding') || pLower.includes('corporate') || pLower.includes('wellness')) {
      setShowEventAddons(true);
    }

    if (stayOverride) {
      const lowerOverride = stayOverride.toLowerCase();
      if (lowerOverride.includes('buyout')) {
        setSelectionMode('buyout');
        return;
      }
      const matched = smartWings.find(
        (w) =>
          w.inquiryValue.toLowerCase() === lowerOverride ||
          w.title.toLowerCase() === lowerOverride ||
          lowerOverride.includes(w.title.toLowerCase())
      );
      if (matched) {
        setSelectionMode('single');
        setSelectedWingId(matched.id);
        return;
      }
    }

    // Auto-select matching mode from live inventory for the occasion
    if (pLower.includes('wedding') || (effectiveTotalResortPax > 0 && nextGuests > effectiveTotalResortPax)) {
      setSelectionMode('buyout');
    } else if (pLower.includes('corporate')) {
      const corpWing =
        smartWings.find((w) => w.title.toLowerCase().includes('dorm')) ||
        smartWings.find((w) => w.openPax >= nextGuests) ||
        smartWings[0];
      if (corpWing && corpWing.openPax >= nextGuests) {
        setSelectionMode('single');
        setSelectedWingId(corpWing.id);
      } else {
        setSelectionMode('combo');
        // Pre-fill smart combo
        const activeSorted = [...smartWings]
          .filter((w) => !w.isMaintenance && w.openUnits > 0)
          .sort((a, b) => b.openPax - a.openPax);
        let rem = nextGuests;
        const map: Record<string, number> = {};
        for (const w of activeSorted) {
          if (rem <= 0) break;
          const u = Math.min(w.openUnits, Math.ceil(rem / w.perUnitPax));
          if (u > 0) {
            map[w.id] = u;
            rem -= u * w.perUnitPax;
          }
        }
        setComboCounts(map);
      }
    } else {
      const fitWing = smartWings.find((w) => !w.isMaintenance && w.openPax >= nextGuests) || smartWings[0];
      if (fitWing) {
        setSelectionMode('single');
        setSelectedWingId(fitWing.id);
      }
    }
  }

  // Handle external click from Stay Cards / Hero Intent cards
  useEffect(() => {
    if (!externalPreset) return;
    if (externalPreset.purpose) {
      applyPurposePreset(externalPreset.purpose, externalPreset.guests, externalPreset.stayValue);
    } else if (externalPreset.stayValue) {
      const lower = externalPreset.stayValue.toLowerCase();
      if (lower.includes('buyout')) {
        setSelectionMode('buyout');
      } else {
        const matched = smartWings.find(
          (w) =>
            w.inquiryValue.toLowerCase() === lower ||
            w.title.toLowerCase() === lower ||
            lower.includes(w.title.toLowerCase())
        );
        if (matched) {
          setSelectionMode('single');
          setSelectedWingId(matched.id);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPreset?.nonce]);

  function applySmartRecommendation() {
    setSelectionMode(smartRecommendation.mode);
    if (smartRecommendation.mode === 'single' && smartRecommendation.wingId) {
      setSelectedWingId(smartRecommendation.wingId);
    } else if (smartRecommendation.mode === 'combo') {
      setComboCounts(smartRecommendation.comboMap);
    }
  }

  function handleCheckInChange(nextIn: string) {
    setCheckInDate(nextIn);
    if (nextIn) {
      setCheckOutDate(addDaysToIso(nextIn, nights));
    }
  }

  function handleNightsPreset(targetNights: number) {
    if (!checkInDate) return;
    setCheckOutDate(addDaysToIso(checkInDate, targetNights));
  }

  function adjustComboCount(wingId: string, delta: number, maxUnits: number) {
    setComboCounts((prev) => {
      const next = Math.max(0, Math.min(maxUnits, (prev[wingId] || 0) + delta));
      const updated = { ...prev, [wingId]: next };
      if (next === 0) delete updated[wingId];
      return updated;
    });
  }

  function toggleEventAddon(label: string) {
    setEventAddons((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  }

  // Compute Selected Stay Summary & Capacity Fit (enquiry mode — no tariff shown)
  const activeSelectionSummary = useMemo(() => {
    if (selectionMode === 'buyout') {
      return {
        stayText: buyoutOption.value,
        capacityPax: effectiveTotalResortPax,
        unitsSelected: smartWings.reduce((s, w) => s + w.openUnits, 0),
        fitsGuests: true,
        shortfallPax: 0,
      };
    }

    if (selectionMode === 'combo') {
      const entries = Object.entries(comboCounts).filter(([, cnt]) => cnt > 0);
      let cap = 0;
      let units = 0;
      const parts: string[] = [];

      entries.forEach(([id, cnt]) => {
        const w = smartWings.find((item) => item.id === id);
        if (!w) return;
        cap += cnt * w.perUnitPax;
        units += cnt;
        parts.push(`${cnt}× ${w.title} (${cnt * w.perUnitPax} Pax)`);
      });

      const shortfall = Math.max(0, guestCount - cap);
      return {
        stayText: parts.length > 0 ? `Custom Multi-Wing Mix: ${parts.join(' + ')}` : 'Custom Multi-Wing Mix (No units selected yet)',
        capacityPax: cap,
        unitsSelected: units,
        fitsGuests: parts.length > 0 && shortfall === 0,
        shortfallPax: shortfall,
      };
    }

    const wing = smartWings.find((w) => w.id === selectedWingId) || smartWings[0];
    if (!wing) {
      return {
        stayText: cms.inquiry_section.stay_options[0]?.value || 'Best Available Stay',
        capacityPax: 0,
        unitsSelected: 1,
        fitsGuests: true,
        shortfallPax: 0,
      };
    }

    const unitsNeeded = Math.max(1, Math.min(wing.openUnits || 1, Math.ceil(guestCount / wing.perUnitPax)));
    const wingOpenCap = wing.openPax;
    const shortfall = Math.max(0, guestCount - wingOpenCap);

    return {
      stayText:
        unitsNeeded > 1
          ? `${wing.title} (${unitsNeeded} of ${wing.openUnits} open units • Up to ${unitsNeeded * wing.perUnitPax} Pax)`
          : wing.inquiryValue,
      capacityPax: wingOpenCap,
      unitsSelected: unitsNeeded,
      fitsGuests: !wing.isMaintenance && !wing.isSoldOutForDates && shortfall === 0,
      shortfallPax: shortfall,
    };
  }, [
    selectionMode,
    buyoutOption.value,
    effectiveTotalResortPax,
    smartWings,
    comboCounts,
    selectedWingId,
    guestCount,
    cms.inquiry_section.stay_options,
  ]);

  const isRecommendationAlreadyApplied = useMemo(() => {
    if (selectionMode !== smartRecommendation.mode) return false;
    if (selectionMode === 'buyout') return true;
    if (selectionMode === 'single') return selectedWingId === smartRecommendation.wingId;
    const keysA = Object.keys(comboCounts).filter((k) => comboCounts[k] > 0);
    const keysB = Object.keys(smartRecommendation.comboMap);
    return (
      keysA.length === keysB.length &&
      keysB.every((k) => comboCounts[k] === smartRecommendation.comboMap[k])
    );
  }, [selectionMode, smartRecommendation, selectedWingId, comboCounts]);

  const liveWhatsAppMessage = useMemo(() => {
    const extras: string[] = [];
    if (pets) extras.push('Traveling with Pets (Confirmation requested)');
    if (wheelchair) extras.push('Wheelchair Accessibility Required');
    const extrasLine = extras.length > 0 ? `\n• Special Notes: ${extras.join(' | ')}` : '';
    const venueLine =
      eventAddons.length > 0 ? `\n• Event / Venue Add-ons: ${eventAddons.join(', ')}` : '';
    const guestLine =
      guestName.trim() || guestMobile.trim()
        ? `\n• Guest Contact: ${[guestName.trim(), guestMobile.trim()].filter(Boolean).join(' • ')}`
        : '';
    const mealObj = cms.inquiry_section.show_meal_plans
      ? mealPlans.find((m) => m.code === mealPlanCode)
      : null;
    const mealLine = mealObj ? `\n• Meal Plan Preference: ${mealObj.name}` : '';

    return `${cms.inquiry_section.whatsapp_intro}
• Occasion: ${purpose}
• Stay Configuration: ${activeSelectionSummary.stayText}
• Dates: ${checkInDate || 'Flexible'} to ${checkOutDate || 'Flexible'} (${nights} ${nights === 1 ? 'Night' : 'Nights'})
• Group Size: ~${guestCount} Guests${mealLine}${venueLine}${extrasLine}${guestLine}

Please share availability and quote details.`;
  }, [
    cms.inquiry_section.whatsapp_intro,
    cms.inquiry_section.show_meal_plans,
    purpose,
    activeSelectionSummary,
    checkInDate,
    checkOutDate,
    nights,
    guestCount,
    mealPlans,
    mealPlanCode,
    eventAddons,
    pets,
    wheelchair,
    guestName,
    guestMobile,
  ]);

  const whatsappHref = `https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(liveWhatsAppMessage)}`;

  async function handleUnifiedSendEnquiry() {
    setCallbackError(null);
    const cleanedMobile = guestMobile.replace(/\D/g, '');
    if (cleanedMobile.length < 10) {
      setCallbackError('Please enter your 10-digit WhatsApp / mobile number so we can send availability & coordinate your enquiry.');
      return;
    }

    setIsLoggingCallback(true);
    try {
      const res = await submitResortEnquiryLead({
        tenantId: tenant.id,
        purpose,
        stayWing: activeSelectionSummary.stayText,
        checkInDate: checkInDate || 'Flexible Dates',
        checkOutDate: checkOutDate || undefined,
        guestCount,
        pets,
        wheelchair,
        guestName: guestName.trim() || 'Website Visitor',
        guestMobile: guestMobile.trim(),
        mealPlanCode: cms.inquiry_section.show_meal_plans ? mealPlanCode : undefined,
        eventAddons,
        source: 'homepage_builder',
      });

      if (!res.success) {
        setCallbackError(res.error || 'Could not log your enquiry to Resort Desk.');
        return;
      }

      setEnquirySubmitted(true);
      onCallbackLogged?.();
      window.open(whatsappHref, '_blank', 'noopener,noreferrer');
    } catch {
      setCallbackError('Network error while submitting enquiry. Opening WhatsApp...');
      window.open(whatsappHref, '_blank', 'noopener,noreferrer');
    } finally {
      setIsLoggingCallback(false);
    }
  }

  return (
    <section id="inquiry-builder" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span
          className="inline-block text-xs font-bold uppercase tracking-[0.2em] mb-2"
          style={{ color: terracotta }}
        >
          {cms.inquiry_section.eyebrow}
        </span>
        <h2 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold" style={{ color: sahyadri_dark }}>
          {cms.inquiry_section.headline}
        </h2>
        <p className="text-gray-700 text-sm sm:text-base mt-3">{cms.inquiry_section.description}</p>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border overflow-hidden" style={{ borderColor: `${sahyadri}26` }}>
        <div className="p-6 sm:p-10 space-y-8">
          {/* STEP 1: OCCASION, DATES & GUEST COUNT */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <span
                className="w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center"
                style={{ backgroundColor: sahyadri_dark }}
              >
                1
              </span>
              <h3 className="font-bold text-base sm:text-lg" style={{ color: sahyadri_dark }}>
                Occasion, Dates &amp; Group Size
              </h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {cms.inquiry_section.purposes.map((p) => {
                const active = purpose === p.value;
                return (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => applyPurposePreset(p.value)}
                    className={`p-3.5 rounded-2xl text-xs sm:text-sm text-left transition-all ${
                      active ? 'border-2 font-bold shadow-xs' : 'border font-semibold'
                    }`}
                    style={
                      active
                        ? {
                            borderColor: sahyadri_dark,
                            backgroundColor: '#D8F3DC66',
                            color: sahyadri_dark,
                          }
                        : {
                            borderColor: `${sahyadri}26`,
                            backgroundColor: sand,
                            color: '#1F2937',
                          }
                    }
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            {/* Check-In, Check-Out & Quick Nights */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label
                  htmlFor="smart-checkin-date"
                  className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5"
                >
                  Check-In Date
                </label>
                <input
                  type="date"
                  id="smart-checkin-date"
                  value={checkInDate}
                  onChange={(e) => handleCheckInChange(e.target.value)}
                  className="w-full p-3 rounded-xl border text-sm font-semibold focus:outline-none"
                  style={{ backgroundColor: sand, borderColor: `${sahyadri}33`, color: sahyadri_dark }}
                />
              </div>
              <div>
                <label
                  htmlFor="smart-checkout-date"
                  className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5"
                >
                  Check-Out Date
                </label>
                <input
                  type="date"
                  id="smart-checkout-date"
                  min={checkInDate ? addDaysToIso(checkInDate, 1) : undefined}
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  className="w-full p-3 rounded-xl border text-sm font-semibold focus:outline-none"
                  style={{ backgroundColor: sand, borderColor: `${sahyadri}33`, color: sahyadri_dark }}
                />
              </div>
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Stay Duration ({nights} {nights === 1 ? 'Night' : 'Nights'})
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => handleNightsPreset(n)}
                      className={`py-3 rounded-xl text-xs font-bold border transition ${
                        nights === n ? 'text-white shadow-xs' : 'text-gray-700 hover:bg-emerald-50'
                      }`}
                      style={
                        nights === n
                          ? { backgroundColor: sahyadri_dark, borderColor: sahyadri_dark }
                          : { backgroundColor: sand, borderColor: `${sahyadri}33` }
                      }
                    >
                      {n}N
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Guest Count Slider */}
            <div
              className="mt-5 p-5 rounded-2xl border"
              style={{ backgroundColor: sand, borderColor: `${sahyadri}1A` }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="guest-slider"
                  className="text-xs font-bold uppercase tracking-wider text-gray-600"
                >
                  Estimated Guest Count
                </label>
                <div className="flex items-center gap-2">
                  {weekendNights > 0 && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      Includes {weekendNights} Weekend {weekendNights === 1 ? 'Night' : 'Nights'}
                    </span>
                  )}
                  <span
                    className="text-base font-extrabold bg-white px-3.5 py-1 rounded-full shadow-sm border"
                    style={{ color: terracotta, borderColor: `${terracotta}33` }}
                  >
                    {guestCount} Guests
                  </span>
                </div>
              </div>
              <input
                type="range"
                id="guest-slider"
                min={cms.inquiry_section.slider_min}
                max={cms.inquiry_section.slider_max}
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className="w-full resort-range"
              />
              <div className="flex justify-between text-[11px] font-semibold text-gray-500 mt-1">
                {cms.inquiry_section.slider_labels.map((lbl, idx) => (
                  <span key={idx}>{lbl}</span>
                ))}
              </div>
            </div>
          </div>

          {/* STEP 2: SMART ACCOMMODATION MATCHER & ADD-ONS */}
          <div className="pt-6 border-t border-emerald-950/10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center"
                  style={{ backgroundColor: sahyadri_dark }}
                >
                  2
                </span>
                <div>
                  <h3 className="font-bold text-base sm:text-lg" style={{ color: sahyadri_dark }}>
                    Smart Stay Recommendation &amp; Add-Ons
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    {isCheckingAvailability
                      ? 'Checking live date availability...'
                      : liveAvailabilityChecked
                      ? 'Showing real-time open units for your dates'
                      : 'Powered live by resort room inventory & pax capacity'}
                  </p>
                </div>
              </div>

              {/* Selection Mode Switcher */}
              <div className="inline-flex rounded-xl border p-1 bg-neutral-50" style={{ borderColor: `${sahyadri}26` }}>
                <button
                  type="button"
                  onClick={() => setSelectionMode('single')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    selectionMode === 'single' ? 'text-white shadow-xs' : 'text-gray-600'
                  }`}
                  style={selectionMode === 'single' ? { backgroundColor: sahyadri_dark } : undefined}
                >
                  Single Wing
                </button>
                {smartWings.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSelectionMode('combo')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      selectionMode === 'combo' ? 'text-white shadow-xs' : 'text-gray-600'
                    }`}
                    style={selectionMode === 'combo' ? { backgroundColor: sahyadri_dark } : undefined}
                  >
                    Multi-Wing Mix
                  </button>
                )}
                {smartWings.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSelectionMode('buyout')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      selectionMode === 'buyout' ? 'text-white shadow-xs' : 'text-gray-600'
                    }`}
                    style={selectionMode === 'buyout' ? { backgroundColor: sahyadri_dark } : undefined}
                  >
                    Full Buyout
                  </button>
                )}
              </div>
            </div>

            {/* Smart Auto-Fit Recommendation Banner */}
            <div
              className="mb-5 rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{
                backgroundColor: isRecommendationAlreadyApplied ? '#ECFDF5' : '#FFF7ED',
                borderColor: isRecommendationAlreadyApplied ? '#10B98155' : `${terracotta}55`,
              }}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: isRecommendationAlreadyApplied ? sahyadri : terracotta }}
                  >
                    {isRecommendationAlreadyApplied ? '✓ Optimal Match Selected' : '✨ Smart Fit Suggestion'}
                  </span>
                </div>
                <p className="text-sm font-bold mt-1" style={{ color: sahyadri_dark }}>
                  {smartRecommendation.headline}
                </p>
                <p className="text-xs text-gray-600 mt-0.5">{smartRecommendation.reason}</p>
              </div>
              {!isRecommendationAlreadyApplied && (
                <button
                  type="button"
                  onClick={applySmartRecommendation}
                  className="shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:brightness-110 transition"
                  style={{ backgroundColor: terracotta }}
                >
                  Apply Smart Fit →
                </button>
              )}
            </div>

            {/* Mode 1: Single Wing Smart Cards */}
            {selectionMode === 'single' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {smartWings.map((w) => {
                  const isSelected = selectedWingId === w.id;
                  const disabled = w.isMaintenance || w.isSoldOutForDates;
                  const unitsNeeded = Math.max(1, Math.min(w.openUnits || 1, Math.ceil(guestCount / w.perUnitPax)));
                  const fitsThisWing = !disabled && w.openPax >= guestCount;

                  return (
                    <button
                      key={w.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelectedWingId(w.id)}
                      className={`p-4 rounded-2xl text-left transition-all border ${
                        disabled
                          ? 'opacity-55 cursor-not-allowed bg-neutral-50 border-neutral-200'
                          : isSelected
                          ? 'border-2 shadow-md'
                          : 'hover:border-emerald-700/40'
                      }`}
                      style={
                        !disabled
                          ? isSelected
                            ? {
                                borderColor: sahyadri_dark,
                                backgroundColor: '#D8F3DC4D',
                              }
                            : {
                                borderColor: `${sahyadri}26`,
                                backgroundColor: sand,
                              }
                          : undefined
                      }
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-sm" style={{ color: sahyadri_dark }}>
                            {w.title}
                          </p>
                          <p className="text-[11px] font-semibold text-gray-600 mt-0.5">{w.subtitle}</p>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        {w.isMaintenance ? (
                          <span className="font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                            Under Maintenance
                          </span>
                        ) : w.isSoldOutForDates ? (
                          <span className="font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">
                            Sold out for selected dates
                          </span>
                        ) : fitsThisWing ? (
                          <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                            ✓ Fits {guestCount} guests ({unitsNeeded} {unitsNeeded === 1 ? 'unit' : 'units'})
                          </span>
                        ) : (
                          <span className="font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                            Max {w.openPax} pax — use Mix for {guestCount}
                          </span>
                        )}

                        {liveAvailabilityChecked && !disabled && (
                          <span className="text-gray-500 font-semibold">
                            {w.openUnits} open
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Mode 2: Multi-Wing Custom Mix Steppers */}
            {selectionMode === 'combo' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {smartWings.map((w) => {
                    const qty = comboCounts[w.id] || 0;
                    const disabled = w.isMaintenance || w.isSoldOutForDates || w.openUnits === 0;
                    return (
                      <div
                        key={w.id}
                        className="p-4 rounded-2xl border flex items-center justify-between gap-3"
                        style={{
                          borderColor: qty > 0 ? sahyadri_dark : `${sahyadri}26`,
                          backgroundColor: qty > 0 ? '#D8F3DC40' : sand,
                        }}
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-sm truncate" style={{ color: sahyadri_dark }}>
                            {w.title}
                          </p>
                          <p className="text-[11px] text-gray-600">
                            {w.perUnitPax} pax/unit • {w.openUnits} open
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={disabled || qty <= 0}
                            onClick={() => adjustComboCount(w.id, -1, w.openUnits)}
                            className="w-8 h-8 rounded-lg border bg-white font-bold text-sm disabled:opacity-40"
                            style={{ borderColor: `${sahyadri}33`, color: sahyadri_dark }}
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-sm font-extrabold" style={{ color: sahyadri_dark }}>
                            {qty}
                          </span>
                          <button
                            type="button"
                            disabled={disabled || qty >= w.openUnits}
                            onClick={() => adjustComboCount(w.id, 1, w.openUnits)}
                            className="w-8 h-8 rounded-lg border bg-white font-bold text-sm disabled:opacity-40"
                            style={{ borderColor: `${sahyadri}33`, color: sahyadri_dark }}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-neutral-50 border border-neutral-200 px-4 py-2.5 text-xs">
                  <span className="font-semibold text-gray-700">
                    Selected Combo Capacity:{' '}
                    <strong style={{ color: activeSelectionSummary.fitsGuests ? sahyadri : terracotta }}>
                      {activeSelectionSummary.capacityPax} Pax
                    </strong>{' '}
                    ({activeSelectionSummary.unitsSelected} units) for {guestCount} Guests
                  </span>
                  {activeSelectionSummary.shortfallPax > 0 && (
                    <span className="font-bold text-amber-700">
                      Add {activeSelectionSummary.shortfallPax} more pax or switch to Full Buyout
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Mode 3: Full Resort Buyout Card */}
            {selectionMode === 'buyout' && (
              <div
                className="p-5 rounded-2xl border-2"
                style={{ borderColor: sahyadri_dark, backgroundColor: '#D8F3DC40' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: sahyadri }}>
                      Exclusive Property Booking
                    </span>
                    <h4 className="font-bold text-base mt-0.5" style={{ color: sahyadri_dark }}>
                      {buyoutOption.label}
                    </h4>
                  </div>
                </div>
                <p className="text-xs text-gray-700 mt-2">
                  Includes all {activeSelectionSummary.unitsSelected} available stay units across{' '}
                  {smartWings.length} accommodation categories ({effectiveTotalResortPax} overnight guests) plus event &amp; common spaces.
                </p>
              </div>
            )}

            {/* Quick Meal Plan Selector (Controlled from CMS — disabled until backend meal plans configured) */}
            {cms.inquiry_section.show_meal_plans === true && (
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-600">
                    Meal Plan Preference
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {mealPlans.map((plan) => {
                    const selected = mealPlanCode === plan.code;
                    return (
                      <button
                        key={plan.code}
                        type="button"
                        onClick={() => setMealPlanCode(plan.code)}
                        className={`p-3 rounded-xl border text-left transition ${
                          selected ? 'border-2 shadow-xs' : ''
                        }`}
                        style={
                          selected
                            ? { borderColor: sahyadri_dark, backgroundColor: '#D8F3DC4D' }
                            : { borderColor: `${sahyadri}26`, backgroundColor: sand }
                        }
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold" style={{ color: sahyadri_dark }}>
                            {plan.code}
                          </span>
                        </div>
                        <p className="text-[11px] font-semibold text-gray-700 mt-0.5 truncate">
                          {plan.short_label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Event Space Pills & Accessibility Checkboxes */}
            <div className="mt-5 space-y-3">
              {eventVenuePills.length > 0 && (
                <div>
                  {!showEventAddons ? (
                    <button
                      type="button"
                      onClick={() => setShowEventAddons(true)}
                      className="text-xs font-bold underline"
                      style={{ color: sahyadri }}
                    >
                      + Include Event Lawns / Conference / Activity Zones
                    </button>
                  ) : (
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                        Property Event / Activity Zones Interested In
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {eventVenuePills.map((venue) => {
                          const picked = eventAddons.includes(venue);
                          return (
                            <button
                              key={venue}
                              type="button"
                              onClick={() => toggleEventAddon(venue)}
                              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                                picked ? 'text-white' : 'text-gray-700'
                              }`}
                              style={
                                picked
                                  ? { backgroundColor: sahyadri, borderColor: sahyadri }
                                  : { backgroundColor: sand, borderColor: `${sahyadri}26` }
                              }
                            >
                              {picked ? '✓ ' : '+ '}
                              {venue}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <label
                  className="inline-flex items-center gap-2.5 cursor-pointer px-4 py-2.5 rounded-xl border transition-colors"
                  style={{ backgroundColor: sand, borderColor: `${sahyadri}26` }}
                >
                  <input
                    type="checkbox"
                    checked={pets}
                    onChange={(e) => setPets(e.target.checked)}
                    className="w-4 h-4 rounded accent-emerald-900"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-gray-800">
                    {cms.inquiry_section.pets_label}
                  </span>
                </label>

                <label
                  className="inline-flex items-center gap-2.5 cursor-pointer px-4 py-2.5 rounded-xl border transition-colors"
                  style={{ backgroundColor: sand, borderColor: `${sahyadri}26` }}
                >
                  <input
                    type="checkbox"
                    checked={wheelchair}
                    onChange={(e) => setWheelchair(e.target.checked)}
                    className="w-4 h-4 rounded accent-emerald-900"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-gray-800">
                    {cms.inquiry_section.wheelchair_label}
                  </span>
                </label>
              </div>
            </div>

          </div>

          {/* STEP 3: CONTACT DETAILS & UNIFIED SEND */}
          <div className="pt-6 border-t border-emerald-950/10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center"
                  style={{ backgroundColor: terracotta }}
                >
                  3
                </span>
                <div>
                  <h3 className="font-bold text-base sm:text-lg" style={{ color: sahyadri_dark }}>
                    Your Contact Details &amp; Send Enquiry
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    Sent directly to our Resort Desk and opens your WhatsApp app for quick replies.
                  </p>
                </div>
              </div>
            </div>

            {/* Guest Contact Details — Mobile Number Compulsory */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="e.g., Aarav Sharma"
                  className="w-full p-3 rounded-xl border text-sm font-semibold focus:outline-none"
                  style={{ backgroundColor: sand, borderColor: `${sahyadri}33`, color: sahyadri_dark }}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  WhatsApp / Mobile Number <span className="text-rose-600">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={guestMobile}
                  onChange={(e) => {
                    setGuestMobile(e.target.value);
                    if (callbackError) setCallbackError(null);
                  }}
                  placeholder="+91 98XXXXXXXX (Required)"
                  className="w-full p-3 rounded-xl border text-sm font-semibold focus:outline-none"
                  style={{ backgroundColor: sand, borderColor: `${sahyadri}33`, color: sahyadri_dark }}
                />
              </div>
            </div>

            {callbackError && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
                {callbackError}
              </div>
            )}

            <div
              className="text-white/95 p-5 rounded-2xl font-mono text-xs sm:text-sm leading-relaxed mb-6"
              style={{ backgroundColor: sahyadri_dark }}
            >
              <span className="block text-[10px] uppercase tracking-widest text-teal-200 font-sans font-bold mb-2">
                Ready-to-Send WhatsApp Message Preview:
              </span>
              <p className="whitespace-pre-line">{liveWhatsAppMessage}</p>
            </div>

            {enquirySubmitted ? (
              <div
                className="rounded-2xl border-2 p-6 text-center space-y-4"
                style={{ backgroundColor: '#ECFDF5', borderColor: sahyadri }}
              >
                <div
                  className="w-12 h-12 rounded-full mx-auto flex items-center justify-center text-white text-xl font-bold shadow-sm"
                  style={{ backgroundColor: sahyadri }}
                >
                  ✓
                </div>
                <div>
                  <h4 className="text-lg sm:text-xl font-extrabold" style={{ color: sahyadri_dark }}>
                    Thank You{guestName.trim() ? `, ${guestName.trim()}` : ''}! Your Enquiry Is Sent.
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-700 mt-1.5 max-w-xl mx-auto">
                    We have logged your <strong>{purpose}</strong> request for{' '}
                    <strong>{activeSelectionSummary.stayText}</strong> ({checkInDate} to {checkOutDate},{' '}
                    {guestCount} guests) and will reply on WhatsApp at <strong>{guestMobile}</strong>.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-sm hover:brightness-95"
                  >
                    <span>Open WhatsApp Chat Again →</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setEnquirySubmitted(false)}
                    className="inline-flex items-center justify-center rounded-xl border px-5 py-3 text-xs sm:text-sm font-bold bg-white hover:bg-neutral-50"
                    style={{ borderColor: `${sahyadri}33`, color: sahyadri_dark }}
                  >
                    Edit or Send Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={isLoggingCallback}
                onClick={handleUnifiedSendEnquiry}
                className="w-full py-4 px-6 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm sm:text-base shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2.5 disabled:opacity-60"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824z" />
                </svg>
                <span>{isLoggingCallback ? 'Sending Enquiry...' : 'Send Enquiry via WhatsApp'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

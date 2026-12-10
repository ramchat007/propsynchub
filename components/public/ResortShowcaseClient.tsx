'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Tenant,
  Room,
  RoomCategory,
  ResortActivity,
  ResortReview,
  CmsIntentOption,
  CmsTrustBadge,
  CmsExperienceCard,
} from '@/types';
import {
  resolveHomepageCmsConfig,
  buildInventoryBackedStayWings,
} from '@/lib/homepage-cms-defaults';
import { formatAddress } from '@/lib/utils';
import {
  ClassicBoutiqueTemplate,
  CustomCmsSectionsRenderer,
} from './ClassicAndVillaTemplates';
import SmartInquiryBuilder, { InquiryPresetPayload } from './SmartInquiryBuilder';

interface ResortShowcaseClientProps {
  tenant: Tenant;
  rooms: Room[];
  categories: RoomCategory[];
  tenantParam: string;
  activities?: ResortActivity[];
  reviews?: ResortReview[];
}

function IntentIcon({ icon }: { icon: CmsIntentOption['icon'] }) {
  if (icon === 'heart') {
    return (
      <svg className="w-5 h-5 mb-1.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
    );
  }
  if (icon === 'briefcase') {
    return (
      <svg className="w-5 h-5 mb-1.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
        />
      </svg>
    );
  }
  if (icon === 'sun') {
    return (
      <svg className="w-5 h-5 mb-1.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
        />
      </svg>
    );
  }
  return (
    <svg className="w-5 h-5 mb-1.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
      />
    </svg>
  );
}

function TrustIcon({ icon }: { icon: CmsTrustBadge['icon'] }) {
  if (icon === 'shield') {
    return (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
        />
      </svg>
    );
  }
  if (icon === 'smile') {
    return (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    );
  }
  if (icon === 'users') {
    return (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    );
  }
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function ExperienceCardIcon({ icon }: { icon: CmsExperienceCard['icon'] }) {
  if (icon === 'sports') {
    return (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    );
  }
  if (icon === 'adventure') {
    return (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    );
  }
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"
      />
    </svg>
  );
}

export default function ResortShowcaseClient({
  tenant,
  rooms,
  categories,
  tenantParam,
  activities = [],
  reviews = [],
}: ResortShowcaseClientProps) {
  const router = useRouter();
  const cms = useMemo(() => resolveHomepageCmsConfig(tenant), [tenant]);
  const rawSettings = (tenant.settings || {}) as Record<string, unknown>;

  const { wings: inventorySyncedWings, totalResortPax } = useMemo(
    () => buildInventoryBackedStayWings(categories, rooms, cms),
    [categories, rooms, cms]
  );

  const whatsappNumber =
    (rawSettings.whatsapp_number as string) || tenant.contact_phone || '+919800000000';
  const cleanWhatsApp = whatsappNumber.replace(/\D/g, '') || '919800000000';
  const contactPhone =
    (rawSettings.contact_phone as string) || tenant.contact_phone || '+919800000000';
  const cleanPhone = contactPhone.replace(/\D/g, '') || '919800000000';
  const restaurantPhone = (rawSettings.restaurant_phone as string) || '';
  const cleanRestaurantPhone = restaurantPhone.replace(/\D/g, '');
  const contactEmail =
    (rawSettings.contact_email as string) || tenant.contact_email || 'stay@resort.com';
  const resortAddress =
    cms.footer.address_line ||
    formatAddress(rawSettings.address, 'Resort Address, India');
  const googleMapsUrl =
    (rawSettings.google_maps_url as string) ||
    `https://maps.google.com/?q=${encodeURIComponent(`${cms.brand.display_name}, ${resortAddress}`)}`;
  const mapEmbedUrl =
    cms.contact_section?.map_embed_url?.trim() ||
    `https://maps.google.com/maps?q=${encodeURIComponent(
      `${cms.brand.display_name}, ${resortAddress}`
    )}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  const checkInTime = (rawSettings.check_in_time as string) || '14:00';
  const checkOutTime = (rawSettings.check_out_time as string) || '11:00';
  const galleryImages = Array.isArray(rawSettings.gallery_images)
    ? (rawSettings.gallery_images as Array<{ id: string; url: string; caption: string; category?: string }>)
    : [];
  const amenitiesList = Array.isArray(rawSettings.amenities) && rawSettings.amenities.length > 0
    ? (rawSettings.amenities as string[])
    : [
        'Private Swimming Pool',
        'Outdoor Hydrotherapy Jacuzzi',
        'Party Lawn & Gazebo',
        'High-Speed Wi-Fi',
      ];

  // UI Interactive States
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [stayViewMode, setStayViewMode] = useState<'cards' | 'matrix'>('cards');
  const [stayFilter, setStayFilter] = useState<string>('all');
  const [activeEventTab, setActiveEventTab] = useState<'wedding' | 'corporate' | 'wellness'>('wedding');
  const [activeZoneId, setActiveZoneId] = useState<string>(cms.events_section.zones[0]?.id || 'cozy');
  const [showLookupModal, setShowLookupModal] = useState(false);
  const [lookupBookingId, setLookupBookingId] = useState('');
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [galleryFilter, setGalleryFilter] = useState<string>('All');

  // Smart Inquiry Builder Preset & Toast State
  const [inquiryPreset, setInquiryPreset] = useState<InquiryPresetPayload | null>(null);
  const [showCallbackToast, setShowCallbackToast] = useState(false);

  const visibleWings = inventorySyncedWings;

  const filteredWings = useMemo(() => {
    if (stayFilter === 'all') return visibleWings;
    return visibleWings.filter((w) => w.filter_key === stayFilter);
  }, [stayFilter, visibleWings]);

  const currentEventTab = useMemo(
    () => cms.events_section.tabs.find((t) => t.id === activeEventTab) || cms.events_section.tabs[0],
    [cms.events_section.tabs, activeEventTab]
  );

  const currentZone = useMemo(
    () => cms.events_section.zones.find((z) => z.id === activeZoneId) || cms.events_section.zones[0],
    [cms.events_section.zones, activeZoneId]
  );

  function scrollToElement(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  function handleRouteByIntent(intent: CmsIntentOption) {
    scrollToElement(intent.target_section);
    if (intent.event_tab) {
      setActiveEventTab(intent.event_tab);
    }
    setInquiryPreset({
      purpose: intent.purpose_value,
      guests: intent.default_guests,
      stayValue: intent.default_stay,
      nonce: Date.now(),
    });
  }

  function handleSelectStayAndInquire(stayValue: string) {
    setInquiryPreset({
      stayValue,
      nonce: Date.now(),
    });
    scrollToElement('inquiry-builder');
  }

  function handlePreselectPurpose(purposeValue: string) {
    setInquiryPreset({
      purpose: purposeValue,
      nonce: Date.now(),
    });
    scrollToElement('inquiry-builder');
  }

  function handleCallbackLogged() {
    setShowCallbackToast(true);
    setTimeout(() => setShowCallbackToast(false), 5000);
  }

  const { sahyadri_dark, sahyadri, terracotta, sand, lagoon } = cms.theme;
  const vis = cms.section_visibility;

  if (cms.template_id !== 'tropical_agro_events') {
    return (
      <>
        <ClassicBoutiqueTemplate
          tenant={tenant}
          tenantParam={tenantParam}
          cms={cms}
          wings={visibleWings}
          activities={activities}
          reviews={reviews}
          galleryImages={galleryImages}
          amenitiesList={amenitiesList}
          cleanWhatsApp={cleanWhatsApp}
          contactPhone={contactPhone}
          contactEmail={contactEmail}
          onOpenGuestPortal={() => setShowLookupModal(true)}
        />
        {showLookupModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <h3 className="text-lg font-bold" style={{ color: sahyadri_dark }}>
                  Guest Portal Access
                </h3>
                <button
                  type="button"
                  onClick={() => setShowLookupModal(false)}
                  className="p-1.5 text-gray-400 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const cleaned = lookupBookingId.trim();
                  if (!cleaned) return;
                  router.push(`/${tenantParam}/portal/${encodeURIComponent(cleaned)}`);
                }}
                className="mt-4 space-y-4"
              >
                <input
                  type="text"
                  required
                  value={lookupBookingId}
                  onChange={(e) => setLookupBookingId(e.target.value)}
                  placeholder="Enter Booking Reference ID..."
                  className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-xs font-mono font-bold"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl py-3 text-xs font-bold text-white"
                  style={{ backgroundColor: sahyadri_dark }}
                >
                  Open Guest Portal →
                </button>
              </form>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div
      className="min-h-screen antialiased pb-16 md:pb-0 selection:text-white"
      style={
        {
          backgroundColor: sand,
          color: '#1F2937',
          '--sahyadri-dark': sahyadri_dark,
          '--sahyadri': sahyadri,
          '--terracotta': terracotta,
          '--sand': sand,
          '--lagoon': lagoon,
        } as React.CSSProperties
      }
    >
      {/* ===================================================================== */}
      {/* 1. STICKY TOP NAVIGATION BAR                                          */}
      {/* ===================================================================== */}
      <header
        id="navbar"
        className="sticky top-0 z-50 backdrop-blur-md border-b transition-all duration-300"
        style={{ backgroundColor: `${sand}F2`, borderColor: `${sahyadri}1A` }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Brand Logo */}
            <Link href={`/${tenantParam}`} className="flex items-center gap-3 group">
              {tenant.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={tenant.logo_url}
                  alt={cms.brand.display_name}
                  className="w-11 h-11 rounded-xl object-contain shadow-sm"
                />
              ) : (
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-sm transition-colors"
                  style={{ backgroundColor: sahyadri_dark }}
                >
                  <svg
                    className="w-6 h-6"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4" />
                    <path d="M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3" />
                    <path d="M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35z" />
                    <path d="M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14" />
                  </svg>
                </div>
              )}
              <div>
                <span
                  className="block font-editorial text-xl sm:text-2xl font-bold tracking-tight leading-none"
                  style={{ color: sahyadri_dark }}
                >
                  {cms.brand.display_name}
                </span>
                <span
                  className="block text-[11px] font-semibold uppercase tracking-[0.2em] mt-1"
                  style={{ color: terracotta }}
                >
                  {cms.brand.location_subtitle}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-8">
              {cms.brand.nav_links.map((nav) => (
                <a
                  key={nav.id}
                  href={nav.href}
                  className="text-sm font-semibold text-gray-800/80 hover:text-gray-950 transition-colors"
                >
                  {nav.label}
                </a>
              ))}
            </nav>

            {/* Primary CTA + Mobile Menu Button */}
            <div className="flex items-center gap-3">
              {/* {cms.brand.show_guest_portal_btn && (
                <button
                  type="button"
                  onClick={() => setShowLookupModal(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-gray-300 bg-white/80 px-3.5 py-2 text-xs font-bold text-gray-800 hover:bg-white transition"
                >
                  <span>🔑 Guest Portal</span>
                </button>
              )}*/}

              {cms.booking_mode === 'online_booking' ? (
                <Link
                  href={`/${tenantParam}/book`}
                  className="inline-flex items-center gap-2 text-white text-sm font-semibold px-5 py-2.5 rounded-full shadow-sm hover:brightness-95 transition-all"
                  style={{ backgroundColor: terracotta }}
                >
                  <span>{cms.brand.cta_label}</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              ) : (
                <a
                  href="#inquiry-builder"
                  onClick={(e) => {
                    e.preventDefault();
                    handlePreselectPurpose(
                      cms.inquiry_section.purposes[0]?.value || 'Family / Leisure Stay'
                    );
                  }}
                  className="inline-flex items-center gap-2 text-white text-sm font-semibold px-5 py-2.5 rounded-full shadow-sm hover:brightness-95 transition-all"
                  style={{ backgroundColor: terracotta }}
                >
                  <span>{cms.brand.cta_label}</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </a>
              )}

              <button
                type="button"
                aria-label="Toggle Menu"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="lg:hidden p-2.5 rounded-xl hover:bg-emerald-950/10 transition-colors"
                style={{ color: sahyadri_dark }}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div
            className="lg:hidden border-t px-4 pt-3 pb-5 space-y-2 shadow-lg"
            style={{ backgroundColor: sand, borderColor: `${sahyadri}1A` }}
          >
            {cms.brand.nav_links.map((nav) => (
              <a
                key={nav.id}
                href={nav.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-800 hover:bg-emerald-950/5"
              >
                {nav.label}
              </a>
            ))}
            <Link
              href={`/${tenantParam}/book`}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-2.5 rounded-xl text-sm font-bold text-white text-center"
              style={{ backgroundColor: sahyadri_dark }}
            >
              {cms.inquiry_section.timeline_cta_label}
            </Link>
          </div>
        )}
      </header>

      {/* ===================================================================== */}
      {/* 2. HERO SECTION WITH INTENT-BASED ROUTING                             */}
      {/* ===================================================================== */}
      <section className="relative min-h-[88vh] flex items-center justify-center overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cms.hero.background_image_url}
          alt={cms.hero.headline}
          className="absolute inset-0 w-full h-full object-cover object-center scale-105"
        />
        <div className="absolute inset-0 hero-gradient" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center text-white">
          {/* Location Pill */}
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/25 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium tracking-wide mb-6">
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: lagoon }} />
            <span>{cms.hero.location_pill}</span>
          </div>

          {/* Editorial Headline */}
          <h1 className="font-editorial text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] max-w-4xl mx-auto mb-6">
            {cms.hero.headline}
          </h1>

          {/* Sub-headline */}
          <p className="text-base sm:text-lg md:text-xl text-white/90 max-w-3xl mx-auto leading-relaxed font-normal mb-10">
            {cms.hero.subheadline}
          </p>

          {/* Intent-Based Routing Bar */}
          {vis.intent_router && (
          <div className="max-w-4xl mx-auto bg-white/95 backdrop-blur-md rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl text-gray-800 border border-white">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="text-left">
                <span
                  className="block text-xs font-bold uppercase tracking-wider"
                  style={{ color: terracotta }}
                >
                  {cms.hero.intent_eyebrow}
                </span>
                <p className="text-sm sm:text-base font-semibold" style={{ color: sahyadri_dark }}>
                  {cms.hero.intent_heading}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 flex-1">
                {cms.hero.intents.map((intent) => (
                  <button
                    key={intent.id}
                    type="button"
                    onClick={() => handleRouteByIntent(intent)}
                    className="group flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-center hover:text-white"
                    style={{
                      backgroundColor: sand,
                      borderColor: `${sahyadri}26`,
                      color: sahyadri_dark,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = sahyadri_dark;
                      e.currentTarget.style.color = '#ffffff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = sand;
                      e.currentTarget.style.color = sahyadri_dark;
                    }}
                  >
                    <span className="transition-colors" style={{ color: terracotta }}>
                      <IntentIcon icon={intent.icon} />
                    </span>
                    <span className="text-xs sm:text-sm font-bold">{intent.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          )}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. GLOBAL TRUST & CONVENIENCE STRIP                                   */}
      {/* ===================================================================== */}
      {vis.trust_strip && (
      <section className="text-white border-b border-white/10" style={{ backgroundColor: sahyadri_dark }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {cms.trust_strip.map((badge) => (
              <div key={badge.id} className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 text-teal-200">
                  <TrustIcon icon={badge.icon} />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{badge.title}</p>
                  <p className="text-xs text-white/75 mt-0.5">{badge.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* ===================================================================== */}
      {/* 4. INTERACTIVE ACCOMMODATIONS ("THOUGHTFULLY ZONED STAYS")            */}
      {/* ===================================================================== */}
      <section id="stays" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span
              className="inline-block text-xs font-bold uppercase tracking-[0.2em] mb-2"
              style={{ color: terracotta }}
            >
              {cms.stays_section.eyebrow}
            </span>
            <h2
              className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold leading-tight"
              style={{ color: sahyadri_dark }}
            >
              {cms.stays_section.headline}
            </h2>
            <p className="text-gray-700 text-base sm:text-lg mt-4 leading-relaxed">
              {cms.stays_section.description}
            </p>
          </div>

          {/* View Mode Switcher */}
          {vis.stays_matrix_view && (
          <div
            className="inline-flex p-1.5 rounded-2xl border self-start lg:self-end"
            style={{ backgroundColor: '#EFECE6', borderColor: `${sahyadri}1A` }}
          >
            <button
              type="button"
              onClick={() => setStayViewMode('cards')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${stayViewMode === 'cards' ? 'text-white shadow-sm' : 'text-gray-700'
                }`}
              style={stayViewMode === 'cards' ? { backgroundColor: sahyadri_dark } : {}}
            >
              Visual Stay Cards
            </button>
            <button
              type="button"
              onClick={() => setStayViewMode('matrix')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${stayViewMode === 'matrix' ? 'text-white shadow-sm' : 'text-gray-700'
                }`}
              style={stayViewMode === 'matrix' ? { backgroundColor: sahyadri_dark } : {}}
            >
              Capacity Matrix
            </button>
          </div>
          )}
        </div>

        {/* Category Filter Pills (Visible in Card View) */}
        {stayViewMode === 'cards' && (
          <>
            <div className="flex flex-wrap gap-2 mb-8">
              <button
                type="button"
                onClick={() => setStayFilter('all')}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${stayFilter === 'all' ? 'text-white' : 'bg-white text-gray-800 border'
                  }`}
                style={
                  stayFilter === 'all'
                    ? { backgroundColor: sahyadri }
                    : { borderColor: `${sahyadri}26` }
                }
              >
                {totalResortPax > 0
                  ? `All Stays (${totalResortPax}+ Pax Total)`
                  : cms.stays_section.all_filter_label}
              </button>
              {visibleWings.map((wing) => (
                <button
                  key={wing.id}
                  type="button"
                  onClick={() => setStayFilter(wing.filter_key)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${stayFilter === wing.filter_key ? 'text-white' : 'bg-white text-gray-800 border'
                    }`}
                  style={
                    stayFilter === wing.filter_key
                      ? { backgroundColor: sahyadri }
                      : { borderColor: `${sahyadri}26` }
                  }
                >
                  {wing.filter_label}
                </button>
              ))}
            </div>

            {/* VIEW 1: VISUAL STAY CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filteredWings.map((wing) => (
                <article
                  key={wing.id}
                  className="bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-xl border transition-all flex flex-col"
                  style={{ borderColor: `${sahyadri}1A` }}
                >
                  <div className="relative h-64 sm:h-72 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={wing.image_url}
                      alt={wing.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                      <span
                        className="text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow"
                        style={{
                          backgroundColor: wing.is_highlighted ? terracotta : sahyadri_dark,
                        }}
                      >
                        {wing.badge_primary}
                      </span>
                      <span className="bg-white/95 text-xs font-bold px-3 py-1.5 rounded-full" style={{ color: sahyadri_dark }}>
                        {wing.badge_secondary}
                      </span>
                    </div>
                    {wing.indicative_price_inr ? (
                      <div className="absolute bottom-4 right-4 bg-black/75 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full">
                        ₹{wing.indicative_price_inr.toLocaleString('en-IN')} / night
                      </div>
                    ) : null}
                  </div>

                  <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <h3 className="font-editorial text-2xl sm:text-3xl font-bold" style={{ color: sahyadri_dark }}>
                          {wing.title}
                        </h3>
                        <span
                          className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg"
                          style={{
                            color: wing.is_highlighted ? lagoon : sahyadri,
                            backgroundColor: wing.is_highlighted ? '#CCFBF1' : '#D8F3DC',
                          }}
                        >
                          {wing.capacity_badge}
                        </span>
                      </div>
                      <p className="text-sm font-medium mb-3" style={{ color: terracotta }}>
                        {wing.subtitle}
                      </p>
                      <p className="text-sm text-gray-700 leading-relaxed mb-5">{wing.description}</p>

                      <div className="flex flex-wrap gap-2 mb-6">
                        {wing.feature_tags.map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="text-xs font-semibold px-3 py-1.5 rounded-lg border"
                            style={{
                              backgroundColor: sand,
                              color: sahyadri_dark,
                              borderColor: `${sahyadri}1A`,
                            }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {cms.booking_mode === 'online_booking' ? (
                      <Link
                        href={`/${tenantParam}/book?stay=${encodeURIComponent(wing.inquiry_value)}`}
                        className="w-full py-3.5 px-5 rounded-xl text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 hover:brightness-110"
                        style={{ backgroundColor: sahyadri_dark }}
                      >
                        <span>Book {wing.title} Now</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSelectStayAndInquire(wing.inquiry_value)}
                        className="w-full py-3.5 px-5 rounded-xl text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 hover:brightness-110"
                        style={{ backgroundColor: sahyadri_dark }}
                      >
                        <span>{wing.cta_label}</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {/* VIEW 2: SCANNABLE CAPACITY MATRIX TABLE */}
        {stayViewMode === 'matrix' && (
          <div
            className="bg-white rounded-3xl shadow-md border overflow-hidden"
            style={{ borderColor: `${sahyadri}1A` }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-white text-xs uppercase tracking-wider" style={{ backgroundColor: sahyadri_dark }}>
                    <th className="py-4 px-6 font-bold">Stay Category</th>
                    <th className="py-4 px-6 font-bold">Inventory</th>
                    <th className="py-4 px-6 font-bold">Capacity / Unit</th>
                    <th className="py-4 px-6 font-bold">Total Pax</th>
                    <th className="py-4 px-6 font-bold">Architectural Zoning &amp; Best Use</th>
                    <th className="py-4 px-6 font-bold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-950/10 text-sm">
                  {visibleWings.map((wing) => (
                    <tr key={wing.id} className="hover:bg-stone-50 transition-colors">
                      <td className="py-5 px-6 font-bold" style={{ color: sahyadri_dark }}>
                        {wing.title}
                      </td>
                      <td className="py-5 px-6">{wing.matrix_inventory}</td>
                      <td className="py-5 px-6">{wing.matrix_capacity_per_unit}</td>
                      <td className="py-5 px-6 font-bold" style={{ color: terracotta }}>
                        {wing.matrix_total_pax}
                      </td>
                      <td className="py-5 px-6 text-gray-700">{wing.matrix_best_use}</td>
                      <td className="py-5 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => handleSelectStayAndInquire(wing.inquiry_value)}
                          className="text-xs font-bold text-white px-3.5 py-2 rounded-lg hover:brightness-110"
                          style={{
                            backgroundColor: wing.is_highlighted ? terracotta : sahyadri_dark,
                          }}
                        >
                          Select
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* ===================================================================== */}
      {/* 5. INTERACTIVE EVENTS & CELEBRATIONS HUB (TABBED + ZONING MAP)        */}
      {/* ===================================================================== */}
      {(vis.events_hub || vis.spatial_blueprint) && (
      <section id="events" className="py-20 sm:py-24 text-white" style={{ backgroundColor: sahyadri_dark }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {vis.events_hub && (
          <>
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-teal-200 mb-2">
              {cms.events_section.eyebrow}
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold leading-tight">
              {cms.events_section.headline}
            </h2>
            <p className="text-white/80 text-base sm:text-lg mt-4">{cms.events_section.description}</p>
          </div>

          {/* Event Category Tabs */}
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {cms.events_section.tabs.map((tab) => {
              const isActive = tab.id === activeEventTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveEventTab(tab.id)}
                  className={`px-6 py-3 rounded-full text-sm font-bold transition-all ${isActive
                      ? 'text-white shadow-lg'
                      : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  style={isActive ? { backgroundColor: terracotta } : {}}
                >
                  {tab.tab_label}
                </button>
              );
            })}
          </div>

          {/* Active Event Tab Panel */}
          {currentEventTab && (
            <div className="bg-white text-gray-800 rounded-3xl p-6 sm:p-10 shadow-2xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-6">
                  <div
                    className="inline-flex items-center gap-2 text-xs font-bold px-3.5 py-1.5 rounded-full"
                    style={{
                      backgroundColor:
                        currentEventTab.id === 'wedding'
                          ? '#F4E4DE'
                          : currentEventTab.id === 'wellness'
                            ? '#CCFBF1'
                            : '#D8F3DC',
                      color:
                        currentEventTab.id === 'wedding'
                          ? terracotta
                          : currentEventTab.id === 'wellness'
                            ? lagoon
                            : sahyadri_dark,
                    }}
                  >
                    <span>{currentEventTab.pill_text}</span>
                  </div>

                  <h3 className="font-editorial text-3xl sm:text-4xl font-bold" style={{ color: sahyadri_dark }}>
                    {currentEventTab.headline}
                  </h3>

                  <p className="text-gray-700 leading-relaxed">{currentEventTab.description}</p>

                  {currentEventTab.layout_type === 'grid' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {currentEventTab.features.map((feat) => (
                        <div
                          key={feat.id}
                          className="p-4 rounded-2xl border"
                          style={{
                            backgroundColor: feat.highlight ? '#D8F3DC80' : sand,
                            borderColor: feat.highlight ? `${sahyadri}33` : `${sahyadri}1A`,
                          }}
                        >
                          {feat.eyebrow && (
                            <span
                              className="text-xs font-bold uppercase"
                              style={{ color: feat.highlight ? sahyadri_dark : terracotta }}
                            >
                              {feat.eyebrow}
                            </span>
                          )}
                          <p className="font-bold mt-0.5" style={{ color: sahyadri_dark }}>
                            {feat.title}
                          </p>
                          {feat.description && (
                            <p className="text-xs text-gray-600 mt-1">{feat.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {currentEventTab.layout_type === 'zoning_rows' && (
                    <div
                      className="rounded-2xl p-5 border"
                      style={{ backgroundColor: sand, borderColor: `${sahyadri}26` }}
                    >
                      {currentEventTab.zoning_heading && (
                        <h4
                          className="text-sm font-bold uppercase tracking-wider mb-3"
                          style={{ color: sahyadri_dark }}
                        >
                          {currentEventTab.zoning_heading}
                        </h4>
                      )}
                      <div className="space-y-3">
                        {currentEventTab.features.map((feat, idx) => (
                          <div
                            key={feat.id}
                            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm ${idx < currentEventTab.features.length - 1
                                ? 'pb-2 border-b border-emerald-950/10'
                                : ''
                              }`}
                          >
                            <span className="font-bold text-gray-800">{feat.title}</span>
                            <span
                              className="text-xs font-semibold px-2.5 py-1 rounded-md border"
                              style={{
                                backgroundColor: feat.highlight ? '#F4E4DE' : '#D8F3DC',
                                color: feat.highlight ? terracotta : sahyadri_dark,
                                borderColor: 'transparent',
                              }}
                            >
                              {feat.description}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {currentEventTab.layout_type === 'bullets' && (
                    <ul className="space-y-3 text-sm text-gray-700">
                      {currentEventTab.features.map((feat) => (
                        <li key={feat.id} className="flex items-start gap-2.5">
                          <span className="font-bold" style={{ color: lagoon }}>
                            ✓
                          </span>
                          <span>
                            <strong>{feat.title}:</strong> {feat.description}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => handlePreselectPurpose(currentEventTab.purpose_value)}
                      className="inline-flex items-center gap-2 text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow transition-all hover:brightness-110"
                      style={{
                        backgroundColor:
                          currentEventTab.id === 'wedding'
                            ? terracotta
                            : currentEventTab.id === 'wellness'
                              ? lagoon
                              : sahyadri_dark,
                      }}
                    >
                      <span>{currentEventTab.cta_label}</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="relative rounded-2xl overflow-hidden shadow-lg aspect-[4/5]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentEventTab.image_url}
                      alt={currentEventTab.headline}
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute bottom-4 inset-x-4 backdrop-blur-md text-white p-4 rounded-xl border border-white/15"
                      style={{ backgroundColor: `${sahyadri_dark}E6` }}
                    >
                      <p className="text-xs font-bold uppercase tracking-wider text-teal-200">
                        {currentEventTab.image_overlay_title}
                      </p>
                      <p className="text-xs text-white/90 mt-1">{currentEventTab.image_overlay_text}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          </>
          )}

          {/* INTERACTIVE PROPERTY ZONING VISUALIZER */}
          {vis.spatial_blueprint && (
          <div className="mt-12 bg-white/5 border border-white/15 rounded-3xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-200">
                  {cms.events_section.blueprint_eyebrow}
                </span>
                <h3 className="font-editorial text-2xl font-bold text-white">
                  {cms.events_section.blueprint_headline}
                </h3>
              </div>
              <p className="text-xs text-white/70">{cms.events_section.blueprint_helper}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {cms.events_section.zones.map((zone) => {
                const isSelected = zone.id === activeZoneId;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setActiveZoneId(zone.id)}
                    className={`p-4 rounded-2xl text-left transition-all border ${isSelected
                        ? 'ring-2 ring-white/50 border-white/40'
                        : 'bg-white/10 hover:bg-white/20 border-white/15'
                      }`}
                    style={
                      isSelected
                        ? { backgroundColor: terracotta }
                        : zone.is_highlighted
                          ? {}
                          : {}
                    }
                  >
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-200">
                      {zone.zone_number}
                    </span>
                    <p className="font-bold text-sm text-white mt-1">{zone.title}</p>
                    <p className="text-xs text-white/85 mt-1">{zone.summary}</p>
                  </button>
                );
              })}
            </div>

            {currentZone && (
              <div className="mt-4 p-4 rounded-2xl bg-black/25 border border-white/10 text-sm text-white/90">
                <strong className="text-teal-200">{currentZone.detail_title}:</strong>{' '}
                {currentZone.detail_description}
              </div>
            )}
          </div>
          )}
        </div>
      </section>
      )}

      {/* ===================================================================== */}
      {/* 6. LAKEFRONT DINING, SPORTS & NEARBY ATTRACTIONS                      */}
      {/* ===================================================================== */}
      {(vis.dine_play_explore || vis.cultural_landmark) && (
      <section id="experiences" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {vis.dine_play_explore && (
        <>
        <div className="max-w-3xl mb-14">
          <span
            className="inline-block text-xs font-bold uppercase tracking-[0.2em] mb-2"
            style={{ color: terracotta }}
          >
            {cms.experiences_section.eyebrow}
          </span>
          <h2
            className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold leading-tight"
            style={{ color: sahyadri_dark }}
          >
            {cms.experiences_section.headline}
          </h2>
        </div>

        {/* Feature Showcase: Lakefront Restaurant */}
        <div
          className="bg-white rounded-3xl overflow-hidden shadow-md border mb-12"
          style={{ borderColor: `${sahyadri}1A` }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 h-72 sm:h-96 lg:h-auto relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cms.experiences_section.lakefront_image_url}
                alt={cms.experiences_section.lakefront_headline}
                className="w-full h-full object-cover"
              />
              <span
                className="absolute top-4 left-4 text-white text-xs font-bold px-3.5 py-1.5 rounded-full"
                style={{ backgroundColor: `${sahyadri_dark}E6` }}
              >
                {cms.experiences_section.lakefront_badge}
              </span>
            </div>

            <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center">
              <span className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: lagoon }}>
                {cms.experiences_section.lakefront_eyebrow}
              </span>
              <h3 className="font-editorial text-2xl sm:text-3xl font-bold mb-4" style={{ color: sahyadri_dark }}>
                {cms.experiences_section.lakefront_headline}
              </h3>
              <p className="text-gray-700 text-sm sm:text-base leading-relaxed mb-6">
                {cms.experiences_section.lakefront_description}
              </p>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-emerald-950/10">
                {cms.experiences_section.lakefront_highlights.map((hl, idx) => (
                  <div key={idx}>
                    <p className="font-bold text-sm" style={{ color: sahyadri_dark }}>
                      {hl.title}
                    </p>
                    <p className="text-xs text-gray-600 mt-0.5">{hl.subtitle}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 3-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {cms.experiences_section.cards.map((card) => (
            <div
              key={card.id}
              className="bg-white rounded-3xl p-7 shadow-md border"
              style={{ borderColor: `${sahyadri}1A` }}
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
                style={{
                  backgroundColor:
                    card.icon === 'pool'
                      ? '#CCFBF1'
                      : card.icon === 'sports'
                        ? '#D8F3DC'
                        : '#F4E4DE',
                  color:
                    card.icon === 'pool'
                      ? lagoon
                      : card.icon === 'sports'
                        ? sahyadri_dark
                        : terracotta,
                }}
              >
                <ExperienceCardIcon icon={card.icon} />
              </div>
              <h3 className="font-editorial text-2xl font-bold mb-3" style={{ color: sahyadri_dark }}>
                {card.title}
              </h3>
              <p className="text-sm text-gray-700 leading-relaxed mb-4">{card.description}</p>

              {card.bullets && (
                <ul className="text-xs font-semibold space-y-1.5" style={{ color: sahyadri_dark }}>
                  {card.bullets.map((b, bIdx) => (
                    <li key={bIdx}>• {b}</li>
                  ))}
                </ul>
              )}

              {card.tags && (
                <div className="flex flex-wrap gap-1.5">
                  {card.tags.map((t, tIdx) => (
                    <span
                      key={tIdx}
                      className="text-xs font-semibold px-2.5 py-1 rounded-md"
                      style={{ backgroundColor: sand, color: sahyadri_dark }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}

              {card.distance_items && (
                <div className="space-y-2.5">
                  {card.distance_items.map((item, dIdx) => (
                    <div
                      key={dIdx}
                      className="p-3 rounded-xl flex items-center justify-between"
                      style={{ backgroundColor: sand }}
                    >
                      <span className="text-xs font-bold" style={{ color: sahyadri_dark }}>
                        {item.label}
                      </span>
                      <span className="text-xs font-extrabold" style={{ color: terracotta }}>
                        {item.distance}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Upcoming Cultural Landmark Banner */}
        </>
        )}
        {vis.cultural_landmark && (
        <div
          className="rounded-3xl text-white p-7 sm:p-10 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-white/10"
          style={{
            background: `linear-gradient(90deg, ${sahyadri_dark}, ${sahyadri}, ${sahyadri_dark})`,
          }}
        >
          <div className="space-y-2 max-w-2xl">
            <span
              className="inline-block text-white text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full"
              style={{ backgroundColor: terracotta }}
            >
              {cms.experiences_section.landmark_badge}
            </span>
            <h3 className="font-editorial text-2xl sm:text-3xl font-bold">
              {cms.experiences_section.landmark_title}
            </h3>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              {cms.experiences_section.landmark_description}
            </p>
          </div>
          <div className="shrink-0">
            <span className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/25 px-5 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider">
              <span>{cms.experiences_section.landmark_tag}</span>
            </span>
          </div>
        </div>
        )}
      </section>
      )}

      {/* CUSTOM CMS SECTIONS */}
      <CustomCmsSectionsRenderer sections={cms.custom_sections || []} theme={cms.theme} />

      {/* OPTIONAL: PHOTO GALLERY (Controlled via CMS Toggle) */}
      {(vis.gallery || cms.experiences_section.show_gallery_section) && galleryImages.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-emerald-950/10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: terracotta }}>
                Visual Journey
              </span>
              <h2 className="font-editorial text-3xl font-bold mt-1" style={{ color: sahyadri_dark }}>
                Resort Photo Gallery
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {['All', ...new Set(galleryImages.map((g) => g.category || 'Resort'))].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setGalleryFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${galleryFilter === cat ? 'text-white' : 'bg-white text-gray-700 border'
                    }`}
                  style={galleryFilter === cat ? { backgroundColor: sahyadri_dark } : {}}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {galleryImages
              .filter((img) => galleryFilter === 'All' || (img.category || 'Resort') === galleryFilter)
              .map((img) => (
                <div
                  key={img.id}
                  onClick={() => setLightboxImage(img.url)}
                  className="group relative h-64 cursor-pointer overflow-hidden rounded-3xl shadow-sm"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.caption}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/75 via-transparent to-transparent p-5">
                    <p className="text-xs font-bold text-white">{img.caption}</p>
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* OPTIONAL: BOOKABLE ACTIVITIES (Controlled via CMS Toggle) */}
      {(vis.activities || cms.experiences_section.show_activities_section) && activities.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-emerald-950/10">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: terracotta }}>
              Curated Add-Ons
            </span>
            <h2 className="font-editorial text-3xl font-bold mt-1" style={{ color: sahyadri_dark }}>
              Add-On Activities &amp; Experiences
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {activities.map((act) => (
              <div key={act.id} className="bg-white rounded-3xl p-6 border border-emerald-950/10 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-bold text-lg" style={{ color: sahyadri_dark }}>
                      {act.title}
                    </h3>
                    <span className="text-sm font-extrabold" style={{ color: terracotta }}>
                      ₹{act.price_inr}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-2">{act.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center text-xs">
                  <span className="text-gray-500">⏱️ {act.duration_minutes} mins</span>
                  <Link href={`/${tenantParam}/book`} className="font-bold hover:underline" style={{ color: sahyadri }}>
                    Include in Enquiry →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* OPTIONAL: VERIFIED REVIEWS (Controlled via CMS Toggle) */}
      {(vis.reviews || cms.experiences_section.show_reviews_section) && reviews.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-emerald-950/10">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: terracotta }}>
              Guest Stories
            </span>
            <h2 className="font-editorial text-3xl font-bold mt-1" style={{ color: sahyadri_dark }}>
              Verified Guest Reviews
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div key={rev.id} className="bg-white rounded-3xl p-6 border border-emerald-950/10 shadow-sm">
                <div className="text-amber-500 text-sm mb-2">
                  {'★'.repeat(rev.rating)}
                  {'☆'.repeat(5 - rev.rating)}
                </div>
                <p className="text-xs text-gray-700 italic leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                <p className="mt-4 text-xs font-bold" style={{ color: sahyadri_dark }}>
                  {rev.guest_name}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* 7. LOCATION & CONNECTIVITY SECTION                                    */}
      {/* ===================================================================== */}
      {vis.connectivity && (
      <section
        id="connectivity"
        className="py-20 border-y"
        style={{ backgroundColor: '#EFECE699', borderColor: `${sahyadri}1A` }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span
              className="inline-block text-xs font-bold uppercase tracking-[0.2em] mb-2"
              style={{ color: terracotta }}
            >
              {cms.connectivity_section.eyebrow}
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold" style={{ color: sahyadri_dark }}>
              {cms.connectivity_section.headline}
            </h2>
            <p className="text-gray-700 text-base sm:text-lg mt-3">{cms.connectivity_section.description}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* By Road Card */}
            <div className="bg-white rounded-3xl p-7 sm:p-9 shadow-md border" style={{ borderColor: `${sahyadri}1A` }}>
              <div className="flex items-center gap-3 mb-6">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center font-bold"
                  style={{ backgroundColor: '#F4E4DE', color: terracotta }}
                >
                  🚗
                </div>
                <div>
                  <h3 className="font-editorial text-2xl font-bold" style={{ color: sahyadri_dark }}>
                    {cms.connectivity_section.road_title}
                  </h3>
                  <p className="text-xs text-gray-600">{cms.connectivity_section.road_subtitle}</p>
                </div>
              </div>

              <div className="space-y-4">
                {cms.connectivity_section.road_items.map((road, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl flex items-center justify-between border"
                    style={{ backgroundColor: sand, borderColor: `${sahyadri}1A` }}
                  >
                    <div>
                      <p className="font-bold" style={{ color: sahyadri_dark }}>
                        {road.title}
                      </p>
                      <p className="text-xs text-gray-600">{road.subtitle}</p>
                    </div>
                    <span className="text-lg font-extrabold" style={{ color: terracotta }}>
                      {road.time_badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* By Rail Card */}
            <div className="bg-white rounded-3xl p-7 sm:p-9 shadow-md border" style={{ borderColor: `${sahyadri}1A` }}>
              <div className="flex items-center gap-3 mb-6">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center font-bold"
                  style={{ backgroundColor: '#D8F3DC', color: sahyadri_dark }}
                >
                  🚆
                </div>
                <div>
                  <h3 className="font-editorial text-2xl font-bold" style={{ color: sahyadri_dark }}>
                    {cms.connectivity_section.rail_title}
                  </h3>
                  <p className="text-xs text-gray-600">{cms.connectivity_section.rail_subtitle}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {cms.connectivity_section.rail_stations.map((st, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl text-center border"
                    style={{ backgroundColor: sand, borderColor: `${sahyadri}1A` }}
                  >
                    <span className="block text-2xl font-extrabold" style={{ color: sahyadri_dark }}>
                      {st.distance}
                    </span>
                    <span className="block font-bold text-sm text-gray-800 mt-1">{st.station}</span>
                    <span className="block text-xs mt-0.5" style={{ color: terracotta }}>
                      {st.drive_time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* ===================================================================== */}
      {/* 8. SMART INVENTORY-DRIVEN STAY & EVENT INQUIRY BUILDER                */}
      {/* ===================================================================== */}
      {vis.inquiry_builder && (
        <SmartInquiryBuilder
          tenant={tenant}
          tenantParam={tenantParam}
          cms={cms}
          categories={categories}
          rooms={rooms}
          visibleWings={visibleWings}
          totalResortPax={totalResortPax}
          cleanWhatsApp={cleanWhatsApp}
          externalPreset={inquiryPreset}
          onCallbackLogged={handleCallbackLogged}
        />
      )}

      {/* ===================================================================== */}
      {/* 9. DEDICATED CONTACT, RESTAURANT DIRECT LINE & LOCATION MAP SECTION   */}
      {/* ===================================================================== */}
      {vis.contact_section !== false && (
        <section id="contact" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span
              className="inline-block text-xs font-bold uppercase tracking-[0.2em] mb-2"
              style={{ color: terracotta }}
            >
              {cms.contact_section?.eyebrow || 'Visit & Contact'}
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold" style={{ color: sahyadri_dark }}>
              {cms.contact_section?.headline || `Contact ${cms.brand.display_name}`}
            </h2>
            <p className="text-gray-700 text-sm sm:text-base mt-2">
              {cms.contact_section?.description ||
                'Reach our front desk, dining team, or get turn-by-turn directions to the property.'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Contact Cards */}
            <div
              className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 shadow-md border flex flex-col justify-between space-y-6"
              style={{ borderColor: `${sahyadri}26` }}
            >
              <div className="space-y-5">
                <div className="flex items-start gap-3.5">
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-base"
                    style={{ backgroundColor: '#D8F3DC', color: sahyadri_dark }}
                  >
                    📍
                  </span>
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Property Address
                    </span>
                    <p className="text-sm font-semibold text-gray-800 mt-0.5 leading-relaxed">
                      {resortAddress}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-base"
                    style={{ backgroundColor: '#D8F3DC', color: sahyadri_dark }}
                  >
                    📞
                  </span>
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Front Desk &amp; Stay Reservations
                    </span>
                    <a
                      href={`tel:${cleanPhone}`}
                      className="text-sm font-extrabold hover:underline mt-0.5 inline-block"
                      style={{ color: sahyadri_dark }}
                    >
                      {contactPhone}
                    </a>
                  </div>
                </div>

                {restaurantPhone.trim() && (
                  <div className="flex items-start gap-3.5">
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-base"
                      style={{ backgroundColor: '#F4E4DE', color: terracotta }}
                    >
                      🍽️
                    </span>
                    <div>
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">
                        Restaurant &amp; Dining Direct Desk
                      </span>
                      <a
                        href={`tel:${cleanRestaurantPhone || restaurantPhone}`}
                        className="text-sm font-extrabold hover:underline mt-0.5 inline-block"
                        style={{ color: terracotta }}
                      >
                        {restaurantPhone}
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3.5">
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-base"
                    style={{ backgroundColor: '#CCFBF1', color: lagoon }}
                  >
                    ✉️
                  </span>
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Concierge Email &amp; Timings
                    </span>
                    <a
                      href={`mailto:${contactEmail}`}
                      className="text-sm font-bold text-gray-800 hover:underline mt-0.5 inline-block"
                    >
                      {contactEmail}
                    </a>
                    <p className="text-xs text-gray-500 mt-1">
                      Check-In: {checkInTime} • Check-Out: {checkOutTime}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex flex-wrap gap-3">
                <a
                  href={`tel:${cleanPhone}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold text-white shadow-xs hover:brightness-110"
                  style={{ backgroundColor: sahyadri_dark }}
                >
                  Call Resort Desk
                </a>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold hover:bg-stone-50"
                  style={{ borderColor: `${sahyadri}33`, color: sahyadri_dark }}
                >
                  Get Directions ↗
                </a>
              </div>
            </div>

            {/* Interactive Map */}
            <div
              className="lg:col-span-7 bg-white rounded-3xl overflow-hidden shadow-md border flex flex-col min-h-[340px]"
              style={{ borderColor: `${sahyadri}26` }}
            >
              <iframe
                title={`${cms.brand.display_name} Location Map`}
                src={mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full flex-1 min-h-[290px] border-0"
              />
              <div
                className="px-5 py-3 flex items-center justify-between text-xs border-t"
                style={{ backgroundColor: sand, borderColor: `${sahyadri}1A` }}
              >
                <span className="font-semibold text-gray-700 truncate pr-4">{resortAddress}</span>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 font-bold hover:underline"
                  style={{ color: terracotta }}
                >
                  Open in Google Maps ↗
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* FOOTER                                                                */}
      {/* ===================================================================== */}
      <footer
        className="text-white/80 pt-16 pb-24 md:pb-14 border-t border-white/10"
        style={{ backgroundColor: sahyadri_dark }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-12 border-b border-white/10">
            <div>
              <span className="font-editorial text-2xl font-bold text-white">
                {cms.footer.brand_title}
              </span>
              <span
                className="block text-xs uppercase tracking-[0.2em] font-bold mt-1"
                style={{ color: terracotta }}
              >
                {cms.footer.brand_subtitle}
              </span>
              <p className="text-sm text-white/70 mt-4 leading-relaxed">{cms.footer.address_line}</p>
            </div>

            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
                {cms.footer.quick_links_title}
              </h4>
              <ul className="space-y-2 text-sm">
                {cms.footer.quick_links.map((ql, idx) => (
                  <li key={idx}>
                    <a href={ql.href} className="hover:text-white transition-colors">
                      {ql.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
                {cms.footer.highlights_title}
              </h4>
              <ul className="space-y-2 text-sm text-white/75">
                {cms.footer.highlights.map((hl, idx) => (
                  <li key={idx}>• {hl}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
            <p>{cms.footer.copyright_text}</p>
            <div className="flex items-center gap-4">
              <span>{cms.footer.tagline_right}</span>
              <span>·</span>
              <Link href="/login" className="hover:text-white">
                Staff Login
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* ===================================================================== */}
      {/* 9. STICKY MOBILE BOTTOM ACTION BAR                                    */}
      {/* ===================================================================== */}
      <div
        className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-white/95 backdrop-blur-md border-t px-3 py-2.5 shadow-2xl"
        style={{ borderColor: `${sahyadri}26` }}
      >
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={`tel:${cleanPhone}`}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-white font-bold text-xs"
            style={{ backgroundColor: sahyadri_dark }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
              />
            </svg>
            <span>Call Resort</span>
          </a>
          <a
            href="#inquiry-builder"
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-white font-bold text-xs"
            style={{ backgroundColor: terracotta }}
          >
            <span>WhatsApp Inquiry</span>
          </a>
        </div>
      </div>

      {/* Callback Confirmation Toast */}
      {showCallbackToast && (
        <div
          className="fixed bottom-20 md:bottom-8 right-4 sm:right-8 z-50 max-w-sm text-white p-4 rounded-2xl shadow-2xl border border-white/15"
          style={{ backgroundColor: sahyadri_dark }}
        >
          <div className="flex items-start gap-3">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-sm"
              style={{ backgroundColor: lagoon }}
            >
              ✓
            </div>
            <div>
              <p className="font-bold text-sm">Inquiry Logged for Resort Desk</p>
              <p className="text-xs text-white/80 mt-1">
                Our hospitality coordinator has your room &amp; event preferences ready. You can also tap WhatsApp for an instant reply!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Gallery Lightbox */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
        >
          <div className="relative max-h-[90vh] max-w-5xl overflow-hidden rounded-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxImage}
              alt="Enlarged preview"
              className="max-h-[85vh] w-auto rounded-2xl object-contain shadow-2xl"
            />
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-black"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Guest Portal Lookup Modal */}
      {showLookupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <h3 className="text-lg font-bold" style={{ color: sahyadri_dark }}>
                Guest Portal Access
              </h3>
              <button
                type="button"
                onClick={() => setShowLookupModal(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const cleaned = lookupBookingId.trim();
                if (!cleaned) return;
                router.push(`/${tenantParam}/portal/${encodeURIComponent(cleaned)}`);
              }}
              className="mt-4 space-y-4"
            >
              <input
                type="text"
                required
                value={lookupBookingId}
                onChange={(e) => setLookupBookingId(e.target.value)}
                placeholder="Enter Booking Reference ID..."
                className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-xs font-mono font-bold"
              />
              <button
                type="submit"
                className="w-full rounded-xl py-3 text-xs font-bold text-white"
                style={{ backgroundColor: sahyadri_dark }}
              >
                Open Guest Portal →
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

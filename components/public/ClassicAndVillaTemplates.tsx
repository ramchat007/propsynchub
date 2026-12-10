'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Tenant,
  HomepageCmsConfig,
  CmsStayWing,
  CmsCustomSection,
  ResortActivity,
  ResortReview,
} from '@/types';
import { formatAddress } from '@/lib/utils';

export function CustomCmsSectionsRenderer({
  sections,
  theme,
}: {
  sections: CmsCustomSection[];
  theme: HomepageCmsConfig['theme'];
}) {
  const visible = sections.filter((s) => s.is_visible);
  if (visible.length === 0) return null;

  return (
    <div className="space-y-12 py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {visible.map((sec) => {
        if (sec.layout === 'banner') {
          return (
            <div
              key={sec.id}
              className="rounded-3xl text-white p-8 sm:p-10 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              style={{
                background: `linear-gradient(90deg, ${theme.sahyadri_dark}, ${theme.sahyadri})`,
              }}
            >
              <div className="space-y-2 max-w-2xl">
                <span
                  className="inline-block text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full text-white"
                  style={{ backgroundColor: theme.terracotta }}
                >
                  {sec.eyebrow}
                </span>
                <h3 className="font-editorial text-2xl sm:text-3xl font-bold">{sec.title}</h3>
                <p className="text-sm text-white/85 leading-relaxed">{sec.description}</p>
              </div>
              {sec.cta_label && (
                <a
                  href={sec.cta_href || '#inquiry-builder'}
                  className="shrink-0 rounded-2xl bg-white px-6 py-3 text-xs font-bold shadow-sm hover:bg-stone-100"
                  style={{ color: theme.sahyadri_dark }}
                >
                  {sec.cta_label}
                </a>
              )}
            </div>
          );
        }

        if (sec.layout === 'cards') {
          return (
            <div key={sec.id} className="space-y-6">
              <div>
                <span
                  className="text-xs font-bold uppercase tracking-[0.2em]"
                  style={{ color: theme.terracotta }}
                >
                  {sec.eyebrow}
                </span>
                <h3
                  className="font-editorial text-2xl sm:text-3xl font-bold mt-1"
                  style={{ color: theme.sahyadri_dark }}
                >
                  {sec.title}
                </h3>
                <p className="text-sm text-gray-600 mt-2 max-w-2xl">{sec.description}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {sec.bullets.map((b, bIdx) => (
                  <div
                    key={bIdx}
                    className="rounded-2xl bg-white p-5 border border-black/10 shadow-xs flex items-start gap-3"
                  >
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                      style={{ backgroundColor: theme.sahyadri }}
                    >
                      ✓
                    </span>
                    <p className="text-sm font-semibold text-gray-800">{b}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        return (
          <div
            key={sec.id}
            className="bg-white rounded-3xl overflow-hidden shadow-md border border-black/10 grid grid-cols-1 lg:grid-cols-12"
          >
            {sec.image_url && (
              <div className="lg:col-span-5 h-64 lg:h-auto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sec.image_url} alt={sec.title} className="w-full h-full object-cover" />
              </div>
            )}
            <div className={`${sec.image_url ? 'lg:col-span-7' : 'lg:col-span-12'} p-8 sm:p-10 flex flex-col justify-center`}>
              <span
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: theme.terracotta }}
              >
                {sec.eyebrow}
              </span>
              <h3
                className="font-editorial text-2xl sm:text-3xl font-bold mt-1"
                style={{ color: theme.sahyadri_dark }}
              >
                {sec.title}
              </h3>
              <p className="text-sm text-gray-700 mt-3 leading-relaxed">{sec.description}</p>
              {sec.bullets.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {sec.bullets.map((b, bIdx) => (
                    <span
                      key={bIdx}
                      className="rounded-lg px-3 py-1.5 text-xs font-semibold border border-black/10"
                      style={{ backgroundColor: theme.sand, color: theme.sahyadri_dark }}
                    >
                      {b}
                    </span>
                  ))}
                </div>
              )}
              {sec.cta_label && (
                <div className="mt-6">
                  <a
                    href={sec.cta_href || '#inquiry-builder'}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white"
                    style={{ backgroundColor: theme.sahyadri_dark }}
                  >
                    {sec.cta_label} →
                  </a>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface ClassicTemplateProps {
  tenant: Tenant;
  tenantParam: string;
  cms: HomepageCmsConfig;
  wings: CmsStayWing[];
  activities: ResortActivity[];
  reviews: ResortReview[];
  galleryImages: Array<{ id: string; url: string; caption: string; category?: string }>;
  amenitiesList: string[];
  cleanWhatsApp: string;
  contactPhone: string;
  contactEmail: string;
  onOpenGuestPortal: () => void;
}

export function ClassicBoutiqueTemplate({
  tenant,
  tenantParam,
  cms,
  wings,
  activities,
  reviews,
  galleryImages,
  amenitiesList,
  cleanWhatsApp,
  contactPhone,
  contactEmail,
  onOpenGuestPortal,
}: ClassicTemplateProps) {
  const rawSettings = (tenant.settings || {}) as Record<string, unknown>;
  const primaryColor = cms.theme.sahyadri || '#059669';
  const address = formatAddress(rawSettings.address, cms.footer.address_line);

  const getToday = () => new Date().toISOString().split('T')[0];
  const getTomorrow = () => {
    const tmr = new Date();
    tmr.setDate(tmr.getDate() + 1);
    return tmr.toISOString().split('T')[0];
  };

  const [checkIn, setCheckIn] = useState(getToday());
  const [checkOut, setCheckOut] = useState(getTomorrow());
  const [guests, setGuests] = useState('2');
  const [activeGalleryCat, setActiveGalleryCat] = useState('All');
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const isLuxuryVilla = cms.template_id === 'luxury_villa_retreat';
  const bookingUrl = `/${tenantParam}/book?checkIn=${checkIn}&checkOut=${checkOut}&adults=${guests}`;
  const ctaButtonText =
    cms.booking_mode === 'online_booking' ? 'Book Your Stay' : 'Plan Stay & Inquire';

  return (
    <div
      className="min-h-screen font-sans text-stone-900 antialiased"
      style={{ backgroundColor: isLuxuryVilla ? '#FAF8F5' : '#FAFAF9' }}
    >
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 border-b border-stone-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href={`/${tenantParam}`} className="flex items-center gap-3">
            {tenant.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={tenant.logo_url}
                alt={cms.brand.display_name}
                className="h-10 w-10 rounded-xl object-contain"
              />
            ) : (
              <span
                style={{ backgroundColor: primaryColor }}
                className="flex h-11 w-11 items-center justify-center rounded-2xl text-xl font-black text-white shadow-sm"
              >
                {cms.brand.display_name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <div>
              <span className="font-editorial text-xl font-extrabold tracking-tight text-stone-900">
                {cms.brand.display_name}
              </span>
              <span className="block text-[10px] font-semibold tracking-widest text-stone-500 uppercase">
                {cms.brand.location_subtitle}
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-xs font-semibold tracking-wider text-stone-600 uppercase md:flex">
            <a href="#stays" className="hover:text-stone-950">
              Stays
            </a>
            <a href="#amenities" className="hover:text-stone-950">
              Amenities
            </a>
            {cms.section_visibility.gallery && galleryImages.length > 0 && (
              <a href="#gallery" className="hover:text-stone-950">
                Gallery
              </a>
            )}
            {cms.section_visibility.activities && activities.length > 0 && (
              <a href="#activities" className="hover:text-stone-950">
                Experiences
              </a>
            )}
            <a href="#contact" className="hover:text-stone-950">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {cms.brand.show_guest_portal_btn && (
              <button
                type="button"
                onClick={onOpenGuestPortal}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-bold text-stone-700 hover:bg-stone-100"
              >
                🔑 Guest Portal
              </button>
            )}
            <Link
              href={bookingUrl}
              style={{ backgroundColor: primaryColor }}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-md hover:brightness-110"
            >
              <span>{ctaButtonText}</span>
              <span>→</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      {isLuxuryVilla ? (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl bg-white p-6 sm:p-10 shadow-md border border-stone-200/80">
            <div className="lg:col-span-6 space-y-5">
              <span
                className="inline-block rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white"
                style={{ backgroundColor: primaryColor }}
              >
                {cms.hero.location_pill}
              </span>
              <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-stone-900 leading-tight">
                {cms.hero.headline}
              </h1>
              <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                {cms.hero.subheadline}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={bookingUrl}
                  style={{ backgroundColor: primaryColor }}
                  className="rounded-xl px-6 py-3 text-xs font-bold text-white shadow-sm hover:brightness-110"
                >
                  {cms.booking_mode === 'online_booking'
                    ? 'Check Live Availability →'
                    : 'Build Stay & Meal Enquiry →'}
                </Link>
                <a
                  href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
                    `Hello ${cms.brand.display_name}, I would like to inquire about a stay.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-stone-300 bg-stone-50 px-5 py-3 text-xs font-bold text-stone-800 hover:bg-stone-100"
                >
                  💬 WhatsApp Desk
                </a>
              </div>
            </div>
            <div className="lg:col-span-6 h-80 sm:h-[420px] rounded-2xl overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cms.hero.background_image_url}
                alt={cms.hero.headline}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>
      ) : (
        <section
          className="relative flex min-h-[78vh] items-center justify-center bg-cover bg-center px-4 py-20 text-center"
          style={{ backgroundImage: `url('${cms.hero.background_image_url}')` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/55 to-stone-950/35" />
          <div className="relative z-10 mx-auto max-w-4xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-widest text-white backdrop-blur-md uppercase">
              ✦ {cms.hero.location_pill}
            </span>
            <h1 className="font-editorial text-4xl font-extrabold tracking-tight text-white sm:text-6xl sm:leading-tight">
              {cms.hero.headline}
            </h1>
            <p className="mx-auto max-w-2xl text-sm leading-relaxed text-stone-200 sm:text-base">
              {cms.hero.subheadline}
            </p>

            {/* Quick Date / Enquiry Bar */}
            <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-white/20 bg-white/95 p-3 shadow-2xl backdrop-blur-lg sm:p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:gap-4">
                <div className="text-left">
                  <label className="block text-[10px] font-bold text-stone-500 uppercase">
                    Check-in Date
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-900"
                  />
                </div>
                <div className="text-left">
                  <label className="block text-[10px] font-bold text-stone-500 uppercase">
                    Check-out Date
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-900"
                  />
                </div>
                <div className="text-left">
                  <label className="block text-[10px] font-bold text-stone-500 uppercase">
                    Guests / Pax
                  </label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-900"
                  >
                    <option value="2">2 Adults</option>
                    <option value="4">4 Adults (Family)</option>
                    <option value="6">6 Adults</option>
                    <option value="10">10+ Guests</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <Link
                    href={bookingUrl}
                    style={{ backgroundColor: primaryColor }}
                    className="flex h-10 w-full items-center justify-center rounded-xl text-xs font-bold text-white shadow-sm hover:brightness-110"
                  >
                    {cms.booking_mode === 'online_booking' ? 'Check Rates →' : 'Plan Stay →'}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Trust Strip */}
      {cms.section_visibility.trust_strip && (
        <section className="border-y border-stone-200/80 bg-white py-5">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {cms.trust_strip.map((badge) => (
              <div key={badge.id} className="text-left">
                <p className="text-xs font-bold text-stone-900">{badge.title}</p>
                <p className="text-[11px] text-stone-500">{badge.subtitle}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Stays / Room Categories Showcase */}
      <section id="stays" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span style={{ color: primaryColor }} className="text-xs font-bold tracking-widest uppercase">
            {cms.stays_section.eyebrow}
          </span>
          <h2 className="font-editorial mt-2 text-3xl font-extrabold text-stone-900 sm:text-4xl">
            {cms.stays_section.headline}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-xs text-stone-500 sm:text-sm">
            {cms.stays_section.description}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {wings.map((wing) => (
            <div
              key={wing.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-xs transition hover:shadow-xl"
            >
              <div className="relative h-60 overflow-hidden bg-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={wing.image_url}
                  alt={wing.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {wing.indicative_price_inr ? (
                  <div className="absolute top-4 right-4 rounded-full bg-stone-950/75 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                    ₹{wing.indicative_price_inr.toLocaleString('en-IN')} / night
                  </div>
                ) : null}
                <div className="absolute bottom-4 left-4 rounded-xl bg-white/95 px-2.5 py-1 text-[10px] font-bold text-stone-900">
                  {wing.badge_secondary}
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3 className="font-editorial text-xl font-bold text-stone-900">{wing.title}</h3>
                  <p className="mt-1 text-xs font-semibold text-stone-500">{wing.subtitle}</p>
                  <p className="mt-2 text-xs text-stone-600 leading-relaxed">{wing.description}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {wing.feature_tags.slice(0, 4).map((tag, i) => (
                      <span
                        key={i}
                        className="rounded-lg bg-stone-100 px-2.5 py-1 text-[10px] font-semibold text-stone-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4">
                  <span className="text-xs font-bold text-stone-700">{wing.capacity_badge}</span>
                  <Link
                    href={`${bookingUrl}&stay=${encodeURIComponent(wing.inquiry_value)}`}
                    style={{ backgroundColor: primaryColor }}
                    className="rounded-xl px-4 py-2 text-xs font-bold text-white hover:brightness-110"
                  >
                    {cms.booking_mode === 'online_booking' ? 'Reserve →' : 'Plan & Inquire →'}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Custom CMS Sections */}
      <CustomCmsSectionsRenderer sections={cms.custom_sections || []} theme={cms.theme} />

      {/* Amenities */}
      <section id="amenities" className="border-y border-stone-200/80 bg-stone-100/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span style={{ color: primaryColor }} className="text-xs font-bold tracking-widest uppercase">
              Estate Features
            </span>
            <h2 className="font-editorial mt-2 text-3xl font-extrabold text-stone-900">
              The {cms.brand.display_name} Experience
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {amenitiesList.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 rounded-2xl border border-stone-200/70 bg-white p-4 shadow-xs"
              >
                <span
                  style={{ backgroundColor: `${primaryColor}20`, color: primaryColor }}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold"
                >
                  ✦
                </span>
                <span className="text-xs font-bold text-stone-800">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Photo Gallery */}
      {cms.section_visibility.gallery && galleryImages.length > 0 && (
        <section id="gallery" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span style={{ color: primaryColor }} className="text-xs font-bold tracking-widest uppercase">
                Visual Journey
              </span>
              <h2 className="font-editorial mt-1 text-3xl font-extrabold text-stone-900">
                Resort Photo Gallery
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {['All', ...new Set(galleryImages.map((g) => g.category || 'Resort'))].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveGalleryCat(cat)}
                  style={activeGalleryCat === cat ? { backgroundColor: primaryColor, color: '#fff' } : {}}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold ${
                    activeGalleryCat === cat ? '' : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {galleryImages
              .filter((img) => activeGalleryCat === 'All' || (img.category || 'Resort') === activeGalleryCat)
              .map((img) => (
                <div
                  key={img.id}
                  onClick={() => setLightboxImage(img.url)}
                  className="group relative h-64 cursor-pointer overflow-hidden rounded-3xl bg-stone-100"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.caption}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-stone-950/80 via-transparent to-transparent p-5">
                    <p className="text-xs font-bold text-white">{img.caption}</p>
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Activities */}
      {cms.section_visibility.activities && activities.length > 0 && (
        <section id="activities" className="border-t border-stone-200/80 bg-stone-100/60 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <span style={{ color: primaryColor }} className="text-xs font-bold tracking-widest uppercase">
                Curated Adventures
              </span>
              <h2 className="font-editorial mt-2 text-3xl font-extrabold text-stone-900">
                Resort Experiences &amp; Activities
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {activities.map((act) => (
                <div key={act.id} className="rounded-3xl border border-stone-200 bg-white p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-bold text-stone-900">{act.title}</h3>
                      <span className="text-sm font-extrabold text-emerald-600">₹{act.price_inr}</span>
                    </div>
                    <p className="mt-2 text-xs text-stone-600">{act.description}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-stone-100 flex justify-between items-center text-xs">
                    <span className="text-stone-500">⏱️ {act.duration_minutes} mins</span>
                    <Link href={bookingUrl} className="font-bold text-emerald-700 hover:underline">
                      Include in Stay →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Reviews */}
      {cms.section_visibility.reviews && reviews.length > 0 && (
        <section className="border-t border-stone-200/80 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <span style={{ color: primaryColor }} className="text-xs font-bold tracking-widest uppercase">
                Guest Hospitality
              </span>
              <h2 className="font-editorial mt-2 text-3xl font-extrabold text-stone-900">
                Verified Guest Reviews
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {reviews.map((rev) => (
                <div key={rev.id} className="rounded-3xl border border-stone-200 bg-stone-50 p-6 flex flex-col justify-between">
                  <div>
                    <div className="text-amber-500 text-sm mb-2">
                      {'★'.repeat(rev.rating)}
                      {'☆'.repeat(5 - rev.rating)}
                    </div>
                    <p className="text-xs text-stone-700 italic">&ldquo;{rev.comment}&rdquo;</p>
                  </div>
                  <p className="mt-4 pt-3 border-t border-stone-200/70 text-xs font-bold text-stone-900">
                    {rev.guest_name}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact & Footer */}
      {cms.section_visibility.contact_section !== false && (
      <section id="contact" className="border-t border-stone-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
          <div className="space-y-4">
            <span style={{ color: primaryColor }} className="text-xs font-bold tracking-widest uppercase">
              {cms.contact_section?.eyebrow || 'Plan Your Arrival'}
            </span>
            <h2 className="font-editorial text-3xl font-extrabold text-stone-900">
              {cms.contact_section?.headline || `Visit ${cms.brand.display_name}`}
            </h2>
            <p className="text-xs text-stone-600">📍 {address}</p>
            <p className="text-xs text-stone-600">
              📞 Front Desk:{' '}
              <a href={`tel:${contactPhone.replace(/\D/g, '')}`} className="font-bold hover:underline">
                {contactPhone}
              </a>
            </p>
            {Boolean(rawSettings.restaurant_phone) && (
              <p className="text-xs text-stone-600">
                🍽️ Restaurant Direct:{' '}
                <a
                  href={`tel:${String(rawSettings.restaurant_phone).replace(/\D/g, '')}`}
                  className="font-bold hover:underline"
                >
                  {String(rawSettings.restaurant_phone)}
                </a>
              </p>
            )}
            <p className="text-xs text-stone-600">✉️ {contactEmail}</p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
                  `Hi ${cms.brand.display_name}, I would like to inquire about booking a stay.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-xs font-bold text-white shadow-sm hover:bg-emerald-500"
              >
                💬 Chat on WhatsApp Directly
              </a>
              <Link
                href={bookingUrl}
                style={{ backgroundColor: primaryColor }}
                className="inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-xs font-bold text-white shadow-sm hover:brightness-110"
              >
                {ctaButtonText} →
              </Link>
            </div>
          </div>
          <div className="overflow-hidden rounded-3xl border border-stone-200 bg-stone-50">
            <iframe
              title={`${cms.brand.display_name} Location Map`}
              src={
                cms.contact_section?.map_embed_url?.trim() ||
                `https://maps.google.com/maps?q=${encodeURIComponent(
                  `${cms.brand.display_name}, ${address}`
                )}&t=&z=14&ie=UTF8&iwloc=&output=embed`
              }
              loading="lazy"
              className="h-64 w-full border-0"
            />
            <div className="p-4 flex items-center justify-between gap-3 text-xs">
              <p className="font-bold text-stone-700 truncate">{address}</p>
              <a
                href={
                  (rawSettings.google_maps_url as string) ||
                  `https://maps.google.com/?q=${encodeURIComponent(`${cms.brand.display_name}, ${address}`)}`
                }
                target="_blank"
                rel="noreferrer"
                className="shrink-0 font-bold text-emerald-700 hover:underline"
              >
                Open in Google Maps ↗
              </a>
            </div>
          </div>
        </div>
      </section>
      )}

      <footer className="border-t border-stone-200 bg-stone-100 py-8 text-center text-xs text-stone-500">
        <p>{cms.footer.copyright_text}</p>
        <div className="mt-3 flex justify-center gap-4 text-[11px]">
          <Link href="/login" className="hover:text-stone-800">
            🔒 Staff / Owner Login
          </Link>
        </div>
      </footer>

      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={lightboxImage} alt="Preview" className="max-h-[85vh] rounded-2xl object-contain" />
        </div>
      )}
    </div>
  );
}

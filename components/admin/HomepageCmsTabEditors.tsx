'use client';

import React from 'react';
import Link from 'next/link';
import {
  HomepageCmsConfig,
  HomepageTemplateId,
  CmsStayWing,
  CmsEventTab,
  CmsPropertyZone,
  CmsIntentOption,
  CmsTrustBadge,
  CmsSectionVisibility,
  CmsCustomSection,
  Room,
  RoomCategory,
  Tenant,
} from '@/types';
import {
  HOMEPAGE_TEMPLATES,
  getNeutralDefaultCms,
  getZonedAgroDefaultCms,
  getRaigadTropicalDefaultCms,
  isRaigadTenant,
} from '@/lib/homepage-cms-defaults';

interface EditorProps {
  cms: HomepageCmsConfig;
  setCms: React.Dispatch<React.SetStateAction<HomepageCmsConfig>>;
  onUploadImage: (file: File, onUrl: (url: string) => void) => Promise<void>;
  isUploading: boolean;
}

interface StaysEditorProps extends EditorProps {
  categories: RoomCategory[];
  rooms: Room[];
}

interface TemplateBrandEditorProps extends EditorProps {
  tenant: Tenant;
  logoUrl?: string;
  onLogoChange?: (url: string) => void;
}

const inputCls =
  'mt-1 w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-2 text-xs text-neutral-900 focus:border-emerald-500 focus:outline-none dark:border-neutral-700 dark:text-neutral-100';
const labelCls =
  'block text-[11px] font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400';
const cardCls =
  'rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 sm:p-8 space-y-5';

/**
 * Shared image URL + upload + live thumbnail preview field used across all CMS and Settings forms.
 */
export function ImagePreviewField({
  label,
  value,
  onChange,
  onUploadFile,
  isUploading = false,
  placeholder = 'https://...',
  uploadLabel = '📁 Upload',
  fallbackPreviewUrl,
  showClear = false,
  accept = 'image/*',
  previewContain = false,
}: {
  label?: string;
  value: string;
  onChange: (next: string) => void;
  onUploadFile?: (file: File) => void;
  isUploading?: boolean;
  placeholder?: string;
  uploadLabel?: string;
  fallbackPreviewUrl?: string;
  showClear?: boolean;
  accept?: string;
  previewContain?: boolean;
}) {
  const previewSrc = value.trim() || fallbackPreviewUrl || '';
  return (
    <div>
      {label && <label className={labelCls}>{label}</label>}
      <div className="mt-1.5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800">
          {previewSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewSrc}
              alt={label || 'Image preview'}
              className={`h-full w-full ${previewContain ? 'object-contain p-1' : 'object-cover'}`}
            />
          ) : (
            <span className="text-[10px] font-bold text-neutral-400">No Image</span>
          )}
        </div>
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${inputCls} mt-0 flex-1`}
        />
        {(onUploadFile || (showClear && value)) && (
          <div className="flex items-center gap-2 shrink-0">
            {onUploadFile && (
              <label className="cursor-pointer rounded-xl border border-dashed border-neutral-400 bg-white px-3.5 py-2 text-center text-xs font-semibold text-neutral-700 hover:bg-neutral-100 dark:border-neutral-600 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800">
                <span>{isUploading ? 'Uploading...' : uploadLabel}</span>
                <input
                  type="file"
                  accept={accept}
                  disabled={isUploading}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onUploadFile(f);
                  }}
                />
              </label>
            )}
            {showClear && value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
              >
                Clear
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const VISIBILITY_LABELS: Array<{ key: keyof CmsSectionVisibility; label: string; desc: string }> = [
  { key: 'intent_router', label: 'Hero Intent Router Bar', desc: '4 quick planning cards inside Hero' },
  { key: 'trust_strip', label: 'Trust & Perks Strip', desc: '4 highlight badges below Hero' },
  { key: 'stays_matrix_view', label: 'Capacity Matrix Switcher', desc: 'Cards vs Capacity Matrix table' },
  { key: 'events_hub', label: 'Events & Celebrations Hub', desc: 'Weddings, Corporate & Wellness tabs' },
  { key: 'spatial_blueprint', label: 'Property Zoning Blueprint', desc: 'Interactive clickable property zones' },
  { key: 'dine_play_explore', label: 'Dine, Play & Explore', desc: 'Restaurant showcase & 3 adventure cards' },
  { key: 'cultural_landmark', label: 'Landmark / Highlight Banner', desc: 'Upcoming landmark / promo banner' },
  { key: 'connectivity', label: 'Location & Connectivity', desc: 'Road & Rail distance cards' },
  { key: 'gallery', label: 'Photo Gallery Grid', desc: 'Filterable resort photo gallery' },
  { key: 'activities', label: 'Bookable Activities Grid', desc: 'Live activities from Experiences CRUD' },
  { key: 'reviews', label: 'Verified Guest Reviews', desc: 'Guest testimonials section' },
  { key: 'inquiry_builder', label: 'Embedded Inquiry Builder', desc: 'Smart WhatsApp builder on homepage' },
  { key: 'contact_section', label: 'Contact, Restaurant & Map', desc: 'Dedicated address, phone, dining desk & map' },
];

export function BrandHeroTrustEditor({
  cms,
  setCms,
  onUploadImage,
  isUploading,
  tenant,
  logoUrl = '',
  onLogoChange,
}: TemplateBrandEditorProps) {
  function handleSelectTemplate(templateId: HomepageTemplateId, applyRecommendedVisibility = false) {
    setCms((prev) => {
      if (!applyRecommendedVisibility) {
        return { ...prev, template_id: templateId };
      }
      const preset =
        templateId === 'tropical_agro_events'
          ? isRaigadTenant(tenant)
            ? getRaigadTropicalDefaultCms(tenant.name)
            : getZonedAgroDefaultCms(tenant)
          : { ...getNeutralDefaultCms(tenant), template_id: templateId };
      return {
        ...prev,
        template_id: templateId,
        section_visibility: preset.section_visibility,
        theme: preset.theme,
      };
    });
  }

  function updateVisibility(key: keyof CmsSectionVisibility, val: boolean) {
    setCms((prev) => ({
      ...prev,
      section_visibility: {
        ...prev.section_visibility,
        [key]: val,
      },
    }));
  }

  function updateIntent(idx: number, patch: Partial<CmsIntentOption>) {
    setCms((prev) => {
      const next = [...prev.hero.intents];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, hero: { ...prev.hero, intents: next } };
    });
  }

  function updateTrust(idx: number, patch: Partial<CmsTrustBadge>) {
    setCms((prev) => {
      const next = [...prev.trust_strip];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, trust_strip: next };
    });
  }

  function addCustomSection() {
    const newSection: CmsCustomSection = {
      id: `custom_${Date.now().toString(36)}`,
      layout: 'split',
      eyebrow: 'Featured Highlight',
      title: 'Custom Resort Section',
      description: 'Add your own story, seasonal offer, or unique resort highlight here.',
      image_url:
        'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80',
      bullets: ['Highlight Point 1', 'Highlight Point 2'],
      cta_label: 'Inquire Now',
      cta_href: '#inquiry-builder',
      is_visible: true,
    };
    setCms((prev) => ({
      ...prev,
      custom_sections: [...(prev.custom_sections || []), newSection],
    }));
  }

  function updateCustomSection(idx: number, patch: Partial<CmsCustomSection>) {
    setCms((prev) => {
      const next = [...(prev.custom_sections || [])];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, custom_sections: next };
    });
  }

  function removeCustomSection(idx: number) {
    setCms((prev) => ({
      ...prev,
      custom_sections: (prev.custom_sections || []).filter((_, i) => i !== idx),
    }));
  }

  return (
    <div className="space-y-6">
      {/* Booking Mode Toggle + Template Picker */}
      <div className={cardCls}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-100 pb-5 dark:border-neutral-800">
          <div>
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Booking Flow Mode (WhatsApp Enquiry vs Booking Engine)
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Keep WhatsApp Enquiry active now, or flip to the Online Booking Engine when ready for instant payments.
            </p>
          </div>
          <div className="inline-flex rounded-2xl border border-neutral-200 bg-neutral-100 p-1 dark:border-neutral-700 dark:bg-neutral-800 self-start">
            <button
              type="button"
              onClick={() => setCms((prev) => ({ ...prev, booking_mode: 'whatsapp_enquiry' }))}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                cms.booking_mode === 'whatsapp_enquiry'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-300'
              }`}
            >
              💬 WhatsApp Enquiry
            </button>
            <button
              type="button"
              onClick={() => setCms((prev) => ({ ...prev, booking_mode: 'online_booking' }))}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                cms.booking_mode === 'online_booking'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-300'
              }`}
            >
              💳 Online Booking Engine
            </button>
          </div>
        </div>

        {/* Website Template Picker */}
        <div>
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
            Homepage Design Template
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500">
            Choose a layout template for this resort. All new resorts default to Classic Boutique unless you pick another template.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {HOMEPAGE_TEMPLATES.map((tpl) => {
              const isSelected = cms.template_id === tpl.id;
              return (
                <div
                  key={tpl.id}
                  onClick={() => handleSelectTemplate(tpl.id, true)}
                  className={`cursor-pointer rounded-2xl border p-4 transition flex flex-col justify-between ${
                    isSelected
                      ? 'border-2 border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/30'
                      : 'border-neutral-200 hover:border-neutral-300 dark:border-neutral-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-neutral-900 px-2 py-0.5 text-[10px] font-bold text-white dark:bg-white dark:text-neutral-900">
                        {tpl.badge}
                      </span>
                      {isSelected && (
                        <span className="text-xs font-extrabold text-emerald-600">✓ Active</span>
                      )}
                    </div>
                    <h4 className="mt-3 text-sm font-bold text-neutral-900 dark:text-white">
                      {tpl.name}
                    </h4>
                    <p className="mt-1 text-xs text-neutral-500 leading-relaxed">{tpl.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectTemplate(tpl.id, true);
                    }}
                    className={`mt-4 w-full rounded-xl py-2 text-xs font-bold ${
                      isSelected
                        ? 'bg-emerald-600 text-white'
                        : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-200'
                    }`}
                  >
                    {isSelected ? 'Selected Template' : 'Switch to This Template'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Theme Colors */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5 border-t border-neutral-100 pt-5 dark:border-neutral-800">
          {(
            [
              ['sahyadri_dark', 'Primary Dark'],
              ['sahyadri', 'Primary Green'],
              ['terracotta', 'Accent CTA'],
              ['sand', 'Page Surface'],
              ['lagoon', 'Highlight Teal'],
            ] as const
          ).map(([key, title]) => (
            <div key={key} className="rounded-2xl border border-neutral-200 p-3 dark:border-neutral-800">
              <label className={labelCls}>{title}</label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="color"
                  value={cms.theme[key]}
                  onChange={(e) =>
                    setCms((prev) => ({
                      ...prev,
                      theme: { ...prev.theme, [key]: e.target.value },
                    }))
                  }
                  className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="font-mono text-[11px] text-neutral-600 dark:text-neutral-300">
                  {cms.theme[key]}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section Visibility Toggles */}
      <div className={cardCls}>
        <div>
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">
            Homepage Section Visibility Toggles
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500">
            Turn sections ON or OFF for this specific property. Hidden sections will not appear on its public website.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {VISIBILITY_LABELS.map((item) => {
            const enabled = Boolean(cms.section_visibility?.[item.key]);
            return (
              <label
                key={item.key}
                className={`flex items-start gap-3 rounded-2xl border p-3.5 cursor-pointer transition ${
                  enabled
                    ? 'border-emerald-500/50 bg-emerald-50/40 dark:bg-emerald-950/20'
                    : 'border-neutral-200 bg-neutral-50/50 opacity-75 dark:border-neutral-800 dark:bg-neutral-900'
                }`}
              >
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => updateVisibility(item.key, e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-emerald-600"
                />
                <div>
                  <span className="block text-xs font-bold text-neutral-900 dark:text-white">
                    {item.label}
                  </span>
                  <span className="block text-[11px] text-neutral-500">{item.desc}</span>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* Navbar & Brand Header */}
      <div className={cardCls}>
        <h2 className="text-base font-bold text-neutral-900 dark:text-white">
          Sticky Navbar, Resort Logo &amp; Brand Header
        </h2>

        {/* Resort Logo Upload */}
        {onLogoChange && (
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-neutral-800 dark:bg-neutral-800/40">
            <ImagePreviewField
              label="Resort Logo (Navbar & Browser Favicon)"
              value={logoUrl}
              onChange={onLogoChange}
              onUploadFile={(f) => onUploadImage(f, onLogoChange)}
              isUploading={isUploading}
              placeholder="Paste logo image URL or upload PNG / SVG / WEBP..."
              uploadLabel="📁 Upload Logo"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              showClear
              previewContain
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Brand Display Name</label>
            <input
              type="text"
              value={cms.brand.display_name}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  brand: { ...prev.brand, display_name: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Location Subtitle</label>
            <input
              type="text"
              value={cms.brand.location_subtitle}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  brand: { ...prev.brand, location_subtitle: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Header CTA Button Label</label>
            <input
              type="text"
              value={cms.brand.cta_label}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  brand: { ...prev.brand, cta_label: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
          <input
            type="checkbox"
            checked={cms.brand.show_guest_portal_btn}
            onChange={(e) =>
              setCms((prev) => ({
                ...prev,
                brand: { ...prev.brand, show_guest_portal_btn: e.target.checked },
              }))
            }
            className="h-4 w-4 rounded accent-emerald-600"
          />
          Show &ldquo;Guest Portal&rdquo; lookup button in navbar
        </label>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {cms.brand.nav_links.map((link, idx) => (
            <div key={link.id} className="rounded-2xl border border-neutral-200 p-3 dark:border-neutral-800">
              <label className={labelCls}>Nav Link {idx + 1}</label>
              <input
                type="text"
                value={link.label}
                onChange={(e) => {
                  const next = [...cms.brand.nav_links];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setCms((prev) => ({ ...prev, brand: { ...prev.brand, nav_links: next } }));
                }}
                className={inputCls}
              />
              <input
                type="text"
                value={link.href}
                onChange={(e) => {
                  const next = [...cms.brand.nav_links];
                  next[idx] = { ...next[idx], href: e.target.value };
                  setCms((prev) => ({ ...prev, brand: { ...prev.brand, nav_links: next } }));
                }}
                className={inputCls}
                placeholder="#stays"
              />
            </div>
          ))}
        </div>
      </div>

      {/* SEO & Search Engine Metadata */}
      <div className={cardCls}>
        <div>
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">
            SEO &amp; Browser Tab Metadata
          </h2>
          <p className="mt-0.5 text-xs text-neutral-500">
            Replaces generic platform titles in browser tabs, Google Search results, and WhatsApp link previews.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Page Title (&lt;title&gt;)</label>
            <input
              type="text"
              value={cms.seo?.title || ''}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  seo: { ...(prev.seo || {}), title: e.target.value },
                }))
              }
              placeholder={`${cms.brand.display_name} — ${cms.brand.location_subtitle}`}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Meta Description (Google &amp; WhatsApp Preview)</label>
            <textarea
              rows={2}
              value={cms.seo?.description || ''}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  seo: { ...(prev.seo || {}), description: e.target.value },
                }))
              }
              placeholder="Describe your resort stays, location, and highlights in 140–160 characters..."
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>SEO Keywords (Comma-Separated)</label>
            <input
              type="text"
              value={cms.seo?.keywords || ''}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  seo: { ...(prev.seo || {}), keywords: e.target.value },
                }))
              }
              placeholder="resort, private pool villa, weekend getaway"
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <ImagePreviewField
              label="Social Share OG Image URL"
              value={cms.seo?.og_image_url || ''}
              fallbackPreviewUrl={cms.hero.background_image_url}
              onChange={(val) =>
                setCms((prev) => ({
                  ...prev,
                  seo: { ...(prev.seo || {}), og_image_url: val },
                }))
              }
              onUploadFile={(f) =>
                onUploadImage(f, (url) =>
                  setCms((prev) => ({
                    ...prev,
                    seo: { ...(prev.seo || {}), og_image_url: url },
                  }))
                )
              }
              isUploading={isUploading}
              placeholder="https://... (defaults to Hero background)"
              uploadLabel="📁 Upload OG Image"
            />
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className={cardCls}>
        <h2 className="text-base font-bold text-neutral-900 dark:text-white">
          Hero Section {cms.section_visibility.intent_router ? '& Intent Routing Bar' : ''}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Location Pill Badge</label>
            <input
              type="text"
              value={cms.hero.location_pill}
              onChange={(e) =>
                setCms((prev) => ({ ...prev, hero: { ...prev.hero, location_pill: e.target.value } }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Hero Headline</label>
            <input
              type="text"
              value={cms.hero.headline}
              onChange={(e) =>
                setCms((prev) => ({ ...prev, hero: { ...prev.hero, headline: e.target.value } }))
              }
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Hero Sub-headline</label>
            <textarea
              rows={2}
              value={cms.hero.subheadline}
              onChange={(e) =>
                setCms((prev) => ({ ...prev, hero: { ...prev.hero, subheadline: e.target.value } }))
              }
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <ImagePreviewField
              label="Hero Background Image URL"
              value={cms.hero.background_image_url}
              onChange={(val) =>
                setCms((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, background_image_url: val },
                }))
              }
              onUploadFile={(f) =>
                onUploadImage(f, (url) =>
                  setCms((prev) => ({
                    ...prev,
                    hero: { ...prev.hero, background_image_url: url },
                  }))
                )
              }
              isUploading={isUploading}
              uploadLabel="📁 Upload Hero Photo"
            />
          </div>
        </div>

        {cms.section_visibility.intent_router && (
          <div className="border-t border-neutral-100 pt-4 dark:border-neutral-800">
            <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Intent Bar Eyebrow</label>
                <input
                  type="text"
                  value={cms.hero.intent_eyebrow}
                  onChange={(e) =>
                    setCms((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, intent_eyebrow: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Intent Bar Heading</label>
                <input
                  type="text"
                  value={cms.hero.intent_heading}
                  onChange={(e) =>
                    setCms((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, intent_heading: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {cms.hero.intents.map((intent, idx) => (
                <div
                  key={intent.id}
                  className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-850/40 space-y-2"
                >
                  <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                    Intent Card {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={intent.label}
                    onChange={(e) => updateIntent(idx, { label: e.target.value })}
                    className={inputCls}
                    placeholder="Label"
                  />
                  <input
                    type="text"
                    value={intent.purpose_value}
                    onChange={(e) => updateIntent(idx, { purpose_value: e.target.value })}
                    className={inputCls}
                    placeholder="Inquiry Purpose"
                  />
                  <input
                    type="number"
                    min={1}
                    value={intent.default_guests}
                    onChange={(e) =>
                      updateIntent(idx, { default_guests: Number(e.target.value) || 2 })
                    }
                    className={inputCls}
                    placeholder="Default guests"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Trust Strip */}
      {cms.section_visibility.trust_strip && (
        <div className={cardCls}>
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">
            Global Trust &amp; Convenience Strip
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cms.trust_strip.map((badge, idx) => (
              <div
                key={badge.id}
                className="rounded-2xl border border-neutral-200 p-3.5 dark:border-neutral-800 space-y-2"
              >
                <span className="text-[10px] font-bold uppercase text-neutral-500">
                  Badge {idx + 1}
                </span>
                <input
                  type="text"
                  value={badge.title}
                  onChange={(e) => updateTrust(idx, { title: e.target.value })}
                  className={inputCls}
                  placeholder="Title"
                />
                <input
                  type="text"
                  value={badge.subtitle}
                  onChange={(e) => updateTrust(idx, { subtitle: e.target.value })}
                  className={inputCls}
                  placeholder="Subtitle"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Custom Sections Builder */}
      <div className={cardCls}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Custom Homepage Sections ({(cms.custom_sections || []).length})
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Add bespoke promo banners, story split-blocks, or highlight cards unique to this resort.
            </p>
          </div>
          <button
            type="button"
            onClick={addCustomSection}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
          >
            + Add Custom Section
          </button>
        </div>

        {(cms.custom_sections || []).length === 0 ? (
          <p className="rounded-2xl border border-dashed border-neutral-300 p-6 text-center text-xs text-neutral-500 dark:border-neutral-700">
            No custom sections added yet. Click &ldquo;+ Add Custom Section&rdquo; to create one.
          </p>
        ) : (
          <div className="space-y-4">
            {(cms.custom_sections || []).map((sec, idx) => (
              <div
                key={sec.id}
                className="rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                      Custom #{idx + 1}
                    </span>
                    <select
                      value={sec.layout}
                      onChange={(e) =>
                        updateCustomSection(idx, {
                          layout: e.target.value as 'split' | 'cards' | 'banner',
                        })
                      }
                      className="rounded-lg border border-neutral-300 px-2.5 py-1 text-xs font-semibold dark:border-neutral-700 dark:bg-neutral-900"
                    >
                      <option value="split">Split Photo + Story</option>
                      <option value="cards">Bullet Highlight Cards</option>
                      <option value="banner">Gradient Banner CTA</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={sec.is_visible}
                        onChange={(e) =>
                          updateCustomSection(idx, { is_visible: e.target.checked })
                        }
                        className="h-4 w-4 accent-emerald-600"
                      />
                      Visible
                    </label>
                    <button
                      type="button"
                      onClick={() => removeCustomSection(idx)}
                      className="text-xs font-bold text-rose-600 hover:text-rose-500"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Eyebrow</label>
                    <input
                      type="text"
                      value={sec.eyebrow}
                      onChange={(e) => updateCustomSection(idx, { eyebrow: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Title</label>
                    <input
                      type="text"
                      value={sec.title}
                      onChange={(e) => updateCustomSection(idx, { title: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Description</label>
                    <textarea
                      rows={2}
                      value={sec.description}
                      onChange={(e) => updateCustomSection(idx, { description: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <ImagePreviewField
                      label="Image URL (Optional)"
                      value={sec.image_url || ''}
                      onChange={(val) => updateCustomSection(idx, { image_url: val })}
                      onUploadFile={(f) =>
                        onUploadImage(f, (url) => updateCustomSection(idx, { image_url: url }))
                      }
                      isUploading={isUploading}
                      showClear
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Highlights / Tags (Comma Separated)</label>
                    <input
                      type="text"
                      value={sec.bullets.join(', ')}
                      onChange={(e) =>
                        updateCustomSection(idx, {
                          bullets: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={labelCls}>CTA Label</label>
                      <input
                        type="text"
                        value={sec.cta_label || ''}
                        onChange={(e) => updateCustomSection(idx, { cta_label: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>CTA Link</label>
                      <input
                        type="text"
                        value={sec.cta_href || ''}
                        onChange={(e) => updateCustomSection(idx, { cta_href: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function StaysCmsEditor({
  cms,
  setCms,
  onUploadImage,
  isUploading,
  categories,
  rooms,
}: StaysEditorProps) {
  function updateWing(idx: number, patch: Partial<CmsStayWing>) {
    setCms((prev) => {
      const next = [...prev.stays_section.wings];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, stays_section: { ...prev.stays_section, wings: next } };
    });
  }

  function handleAddWing() {
    const id = `wing_${Date.now().toString(36)}`;
    const newWing: CmsStayWing = {
      id,
      filter_key: id,
      filter_label: 'New Wing',
      title: 'New Stay Wing',
      badge_primary: 'Private Wing',
      badge_secondary: 'Up to 8 Pax',
      capacity_badge: '8 Pax Total',
      subtitle: 'Tailored accommodation wing.',
      description: 'Describe this stay wing and who it is best suited for.',
      image_url:
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
      feature_tags: ['🌴 Garden View', '❄️ Air Conditioned'],
      cta_label: 'Inquire for This Wing',
      inquiry_value: 'New Stay Wing (Up to 8 Pax)',
      matrix_inventory: '2 Units',
      matrix_capacity_per_unit: 'Up to 4 Pax',
      matrix_total_pax: '8 Pax',
      matrix_best_use: 'Families and small groups',
      is_highlighted: false,
      is_visible: true,
    };
    setCms((prev) => ({
      ...prev,
      stays_section: {
        ...prev.stays_section,
        wings: [...prev.stays_section.wings, newWing],
      },
    }));
  }

  function handleRemoveWing(idx: number) {
    setCms((prev) => ({
      ...prev,
      stays_section: {
        ...prev.stays_section,
        wings: prev.stays_section.wings.filter((_, i) => i !== idx),
      },
    }));
  }

  function updateCategoryEnrichment(
    categoryId: string,
    patch: Partial<NonNullable<HomepageCmsConfig['category_enrichments'][string]>>
  ) {
    setCms((prev) => {
      const existing = prev.category_enrichments?.[categoryId] || { category_id: categoryId };
      return {
        ...prev,
        category_enrichments: {
          ...(prev.category_enrichments || {}),
          [categoryId]: {
            ...existing,
            ...patch,
          },
        },
      };
    });
  }

  return (
    <div className="space-y-6">
      <div className={cardCls}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Accommodations &amp; Room Categories (Synced from /inventory)
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Room categories, unit counts, pax capacities, maintenance status, and tariffs are managed in{' '}
              <Link href="/inventory" className="font-bold text-emerald-600 underline">
                Rooms &amp; Inventory
              </Link>{' '}
              as your single source of truth. Add optional marketing badges, zoning notes, and custom photos below.
            </p>
          </div>

          <Link
            href="/inventory"
            className="shrink-0 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
          >
            Manage Rooms &amp; Tariffs in /inventory ↗
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-neutral-100 pt-4 dark:border-neutral-800">
          <div>
            <label className={labelCls}>Section Eyebrow</label>
            <input
              type="text"
              value={cms.stays_section.eyebrow}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  stays_section: { ...prev.stays_section, eyebrow: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>&ldquo;All&rdquo; Filter Pill Label</label>
            <input
              type="text"
              value={cms.stays_section.all_filter_label}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  stays_section: { ...prev.stays_section, all_filter_label: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Section Headline</label>
            <input
              type="text"
              value={cms.stays_section.headline}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  stays_section: { ...prev.stays_section, headline: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-3">
            <label className={labelCls}>Section Description</label>
            <textarea
              rows={2}
              value={cms.stays_section.description}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  stays_section: { ...prev.stays_section, description: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {/* INVENTORY CATEGORIES VIEW (Single Source of Truth) */}
      {categories.length > 0 ? (
        <div className="space-y-4">
          {categories.map((cat) => {
            const matchedRooms = rooms.filter(
              (r) =>
                r.category_id === cat.id ||
                r.room_type?.toLowerCase() === cat.name.toLowerCase()
            );
            const activeRooms = matchedRooms.filter(
              (r) => r.status !== 'maintenance' && r.status !== 'blocked'
            );
            const perUnitPax =
              cat.max_total_guests || cat.max_adults + cat.max_children || 2;
            const totalPax =
              matchedRooms.length > 0 ? activeRooms.length * perUnitPax : perUnitPax;
            const enrich = cms.category_enrichments?.[cat.id];

              return (
                <div key={cat.id} className={cardCls}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 dark:border-neutral-800">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                          {cat.name}
                        </h3>
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                          {activeRooms.length}/{matchedRooms.length} Active Units · {perUnitPax} Pax/Unit · {totalPax} Pax Total
                        </span>
                        <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                          ₹{Number(cat.base_price_inr).toLocaleString('en-IN')}/night
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-neutral-500">
                        Counts, pax capacity, and pricing synced live from /inventory. Customize marketing tags below:
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                        <input
                          type="checkbox"
                          checked={enrich?.is_visible !== false}
                          onChange={(e) =>
                            updateCategoryEnrichment(cat.id, { is_visible: e.target.checked })
                          }
                          className="h-4 w-4 accent-emerald-600"
                        />
                        Show on Homepage
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                        <input
                          type="checkbox"
                          checked={Boolean(enrich?.is_highlighted)}
                          onChange={(e) =>
                            updateCategoryEnrichment(cat.id, { is_highlighted: e.target.checked })
                          }
                          className="h-4 w-4 accent-emerald-600"
                        />
                        Highlight Accent
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className={labelCls}>Marketing Badge (Top Left)</label>
                      <input
                        type="text"
                        value={enrich?.badge_primary || ''}
                        onChange={(e) =>
                          updateCategoryEnrichment(cat.id, { badge_primary: e.target.value })
                        }
                        placeholder="e.g. Signature Private Villa"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Filter Pill Label Override</label>
                      <input
                        type="text"
                        value={enrich?.filter_label || ''}
                        onChange={(e) =>
                          updateCategoryEnrichment(cat.id, { filter_label: e.target.value })
                        }
                        placeholder={`${cat.name} (${totalPax} Pax)`}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>CTA Button Text</label>
                      <input
                        type="text"
                        value={enrich?.cta_label || ''}
                        onChange={(e) =>
                          updateCategoryEnrichment(cat.id, { cta_label: e.target.value })
                        }
                        placeholder={`Inquire for ${cat.name}`}
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className={labelCls}>Marketing Subtitle</label>
                      <input
                        type="text"
                        value={enrich?.subtitle || ''}
                        onChange={(e) =>
                          updateCategoryEnrichment(cat.id, { subtitle: e.target.value })
                        }
                        placeholder="e.g. Your own private resort within the resort."
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Feature Tags (Comma Separated)</label>
                      <input
                        type="text"
                        value={(enrich?.feature_tags || []).join(', ')}
                        onChange={(e) =>
                          updateCategoryEnrichment(cat.id, {
                            feature_tags: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        placeholder="🏊 Private Pool, 🛁 Indoor Jacuzzi"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Matrix Best-Use Note</label>
                      <input
                        type="text"
                        value={enrich?.matrix_best_use || ''}
                        onChange={(e) =>
                          updateCategoryEnrichment(cat.id, { matrix_best_use: e.target.value })
                        }
                        placeholder="VIPs, Bride/Groom Family"
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <ImagePreviewField
                        label="Custom Photo Override URL (Optional)"
                        value={enrich?.custom_image_url || ''}
                        fallbackPreviewUrl={matchedRooms.find((r) => r.images?.[0])?.images[0]}
                        onChange={(val) =>
                          updateCategoryEnrichment(cat.id, { custom_image_url: val })
                        }
                        onUploadFile={(f) =>
                          onUploadImage(f, (url) =>
                            updateCategoryEnrichment(cat.id, { custom_image_url: url })
                          )
                        }
                        isUploading={isUploading}
                        placeholder="Leave blank to use room photo from /inventory"
                        showClear
                      />
                    </div>
                  </div>
                </div>
            );
          })}
        </div>
      ) : (
        /* FALLBACK PREVIEW CARDS WHEN /inventory IS EMPTY */
        <div className="space-y-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-200">
            <strong>No categories in /inventory yet.</strong> Add your room categories &amp; physical units in{' '}
            <Link href="/inventory" className="font-bold underline">
              Rooms &amp; Inventory
            </Link>{' '}
            to manage capacities, maintenance blocks, and tariffs from one place. Until then, the fallback preview cards below are shown:
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleAddWing}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
            >
              + Add Fallback Preview Card
            </button>
          </div>

          {cms.stays_section.wings.map((wing, idx) => (
            <div key={wing.id} className={cardCls}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3 dark:border-neutral-800">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                  Wing #{idx + 1}: {wing.title}
                </h3>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={wing.is_visible !== false}
                      onChange={(e) => updateWing(idx, { is_visible: e.target.checked })}
                      className="h-4 w-4 accent-emerald-600"
                    />
                    Visible
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={Boolean(wing.is_highlighted)}
                      onChange={(e) => updateWing(idx, { is_highlighted: e.target.checked })}
                      className="h-4 w-4 accent-emerald-600"
                    />
                    Highlight
                  </label>
                  <button
                    type="button"
                    onClick={() => handleRemoveWing(idx)}
                    className="text-xs font-bold text-rose-600 hover:text-rose-500"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelCls}>Title</label>
                  <input
                    type="text"
                    value={wing.title}
                    onChange={(e) => updateWing(idx, { title: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Filter Pill Label</label>
                  <input
                    type="text"
                    value={wing.filter_label}
                    onChange={(e) => updateWing(idx, { filter_label: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Capacity Badge</label>
                  <input
                    type="text"
                    value={wing.capacity_badge}
                    onChange={(e) => updateWing(idx, { capacity_badge: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Image Badge 1 (Left)</label>
                  <input
                    type="text"
                    value={wing.badge_primary}
                    onChange={(e) => updateWing(idx, { badge_primary: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Image Badge 2 (Right)</label>
                  <input
                    type="text"
                    value={wing.badge_secondary}
                    onChange={(e) => updateWing(idx, { badge_secondary: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Indicative Nightly Rate (INR)</label>
                  <input
                    type="number"
                    min={0}
                    value={wing.indicative_price_inr ?? ''}
                    onChange={(e) =>
                      updateWing(idx, {
                        indicative_price_inr: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    placeholder="Optional"
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className={labelCls}>Tagline Subtitle</label>
                  <input
                    type="text"
                    value={wing.subtitle}
                    onChange={(e) => updateWing(idx, { subtitle: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className={labelCls}>Description</label>
                  <textarea
                    rows={2}
                    value={wing.description}
                    onChange={(e) => updateWing(idx, { description: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Feature Tags (Comma Separated)</label>
                  <input
                    type="text"
                    value={wing.feature_tags.join(', ')}
                    onChange={(e) =>
                      updateWing(idx, {
                        feature_tags: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>CTA Button Label</label>
                  <input
                    type="text"
                    value={wing.cta_label}
                    onChange={(e) => updateWing(idx, { cta_label: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-3">
                  <ImagePreviewField
                    label="Photo URL"
                    value={wing.image_url}
                    onChange={(val) => updateWing(idx, { image_url: val })}
                    onUploadFile={(f) =>
                      onUploadImage(f, (url) => updateWing(idx, { image_url: url }))
                    }
                    isUploading={isUploading}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-neutral-100 pt-4 dark:border-neutral-800 sm:grid-cols-4">
                <div>
                  <label className={labelCls}>Matrix: Inventory</label>
                  <input
                    type="text"
                    value={wing.matrix_inventory}
                    onChange={(e) => updateWing(idx, { matrix_inventory: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Matrix: Capacity / Unit</label>
                  <input
                    type="text"
                    value={wing.matrix_capacity_per_unit}
                    onChange={(e) => updateWing(idx, { matrix_capacity_per_unit: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Matrix: Total Pax</label>
                  <input
                    type="text"
                    value={wing.matrix_total_pax}
                    onChange={(e) => updateWing(idx, { matrix_total_pax: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Dropdown / Inquiry Value</label>
                  <input
                    type="text"
                    value={wing.inquiry_value}
                    onChange={(e) => updateWing(idx, { inquiry_value: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className={labelCls}>Matrix: Architectural Zoning &amp; Best Use</label>
                  <input
                    type="text"
                    value={wing.matrix_best_use}
                    onChange={(e) => updateWing(idx, { matrix_best_use: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preferred Stay / Venue Dropdown Options Editor */}
      <div className={cardCls}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Inquiry &amp; Booking Dropdown Options ({cms.inquiry_section.stay_options.length})
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Options displayed in the &ldquo;Preferred Stay / Venue&rdquo; dropdown on your homepage inquiry builder and Step 1 of the timeline planner.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setCms((prev) => ({
                ...prev,
                inquiry_section: {
                  ...prev.inquiry_section,
                  stay_options: [
                    ...prev.inquiry_section.stay_options,
                    { label: 'New Stay Option', value: 'New Stay Option' },
                  ],
                },
              }))
            }
            className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
          >
            + Add Dropdown Option
          </button>
        </div>

        <div className="space-y-3">
          {cms.inquiry_section.stay_options.map((opt, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-3 rounded-2xl border border-neutral-200 p-3.5 dark:border-neutral-800 sm:grid-cols-11 items-end"
            >
              <div className="sm:col-span-5">
                <label className={labelCls}>Dropdown Display Label</label>
                <input
                  type="text"
                  value={opt.label}
                  onChange={(e) => {
                    const next = [...cms.inquiry_section.stay_options];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setCms((prev) => ({
                      ...prev,
                      inquiry_section: { ...prev.inquiry_section, stay_options: next },
                    }));
                  }}
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-5">
                <label className={labelCls}>WhatsApp Summary Value (Must match Wing Inquiry Value)</label>
                <input
                  type="text"
                  value={opt.value}
                  onChange={(e) => {
                    const next = [...cms.inquiry_section.stay_options];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setCms((prev) => ({
                      ...prev,
                      inquiry_section: { ...prev.inquiry_section, stay_options: next },
                    }));
                  }}
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-1 text-right">
                <button
                  type="button"
                  onClick={() =>
                    setCms((prev) => ({
                      ...prev,
                      inquiry_section: {
                        ...prev.inquiry_section,
                        stay_options: prev.inquiry_section.stay_options.filter((_, i) => i !== idx),
                      },
                    }))
                  }
                  className="text-xs font-bold text-rose-600 hover:text-rose-500 py-2"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function EventsAndZonesEditor({ cms, setCms, onUploadImage, isUploading }: EditorProps) {
  function updateTab(idx: number, patch: Partial<CmsEventTab>) {
    setCms((prev) => {
      const next = [...prev.events_section.tabs];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, events_section: { ...prev.events_section, tabs: next } };
    });
  }

  function updateZone(idx: number, patch: Partial<CmsPropertyZone>) {
    setCms((prev) => {
      const next = [...prev.events_section.zones];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, events_section: { ...prev.events_section, zones: next } };
    });
  }

  function addZone() {
    const nextNum = cms.events_section.zones.length + 1;
    const newZone: CmsPropertyZone = {
      id: `zone_${Date.now().toString(36)}`,
      zone_number: `Zone ${nextNum < 10 ? `0${nextNum}` : nextNum}`,
      title: 'New Property Zone',
      summary: 'Summary & capacity',
      detail_title: `Zone ${nextNum < 10 ? `0${nextNum}` : nextNum} — New Zone`,
      detail_description: 'Describe how this area is zoned for guests and events.',
    };
    setCms((prev) => ({
      ...prev,
      events_section: {
        ...prev.events_section,
        zones: [...prev.events_section.zones, newZone],
      },
    }));
  }

  function removeZone(idx: number) {
    setCms((prev) => ({
      ...prev,
      events_section: {
        ...prev.events_section,
        zones: prev.events_section.zones.filter((_, i) => i !== idx),
      },
    }));
  }

  return (
    <div className="space-y-6">
      {/* Events Section Header + Visibility Toggle */}
      <div className={cardCls}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Events &amp; Celebrations Highlight Section
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Showcase Destination Weddings, Corporate Offsites, and Yoga/Wellness Retreats.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-50/50 px-3.5 py-2 text-xs font-bold text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200 cursor-pointer">
            <input
              type="checkbox"
              checked={cms.section_visibility.events_hub}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  section_visibility: { ...prev.section_visibility, events_hub: e.target.checked },
                }))
              }
              className="h-4 w-4 accent-emerald-600"
            />
            Show Events Section on Homepage
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Section Eyebrow</label>
            <input
              type="text"
              value={cms.events_section.eyebrow}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  events_section: { ...prev.events_section, eyebrow: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Section Headline</label>
            <input
              type="text"
              value={cms.events_section.headline}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  events_section: { ...prev.events_section, headline: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Section Description</label>
            <textarea
              rows={2}
              value={cms.events_section.description}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  events_section: { ...prev.events_section, description: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {cms.events_section.tabs.map((tab, idx) => (
        <div key={tab.id} className={cardCls}>
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
            Event Tab: {tab.tab_label}
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Tab Button Label</label>
              <input
                type="text"
                value={tab.tab_label}
                onChange={(e) => updateTab(idx, { tab_label: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Top Pill Badge</label>
              <input
                type="text"
                value={tab.pill_text}
                onChange={(e) => updateTab(idx, { pill_text: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Tab Headline</label>
              <input
                type="text"
                value={tab.headline}
                onChange={(e) => updateTab(idx, { headline: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Tab Description</label>
              <textarea
                rows={2}
                value={tab.description}
                onChange={(e) => updateTab(idx, { description: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>CTA Button Label</label>
              <input
                type="text"
                value={tab.cta_label}
                onChange={(e) => updateTab(idx, { cta_label: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Image Overlay Title</label>
              <input
                type="text"
                value={tab.image_overlay_title}
                onChange={(e) => updateTab(idx, { image_overlay_title: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Image Overlay Text</label>
              <input
                type="text"
                value={tab.image_overlay_text}
                onChange={(e) => updateTab(idx, { image_overlay_text: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <ImagePreviewField
                label="Showcase Image URL"
                value={tab.image_url}
                onChange={(val) => updateTab(idx, { image_url: val })}
                onUploadFile={(f) =>
                  onUploadImage(f, (url) => updateTab(idx, { image_url: url }))
                }
                isUploading={isUploading}
                uploadLabel="📁 Upload Photo"
              />
            </div>
          </div>

          <div className="space-y-2 border-t border-neutral-100 pt-4 dark:border-neutral-800">
            <label className={labelCls}>Highlights / Venue Cards</label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {tab.features.map((feat, fIdx) => (
                <div
                  key={feat.id}
                  className="rounded-2xl border border-neutral-200 p-3 dark:border-neutral-800 space-y-2"
                >
                  {feat.eyebrow !== undefined && (
                    <input
                      type="text"
                      value={feat.eyebrow}
                      onChange={(e) => {
                        const next = [...tab.features];
                        next[fIdx] = { ...next[fIdx], eyebrow: e.target.value };
                        updateTab(idx, { features: next });
                      }}
                      className={inputCls}
                      placeholder="Eyebrow"
                    />
                  )}
                  <input
                    type="text"
                    value={feat.title}
                    onChange={(e) => {
                      const next = [...tab.features];
                      next[fIdx] = { ...next[fIdx], title: e.target.value };
                      updateTab(idx, { features: next });
                    }}
                    className={inputCls}
                    placeholder="Title"
                  />
                  <input
                    type="text"
                    value={feat.description || ''}
                    onChange={(e) => {
                      const next = [...tab.features];
                      next[fIdx] = { ...next[fIdx], description: e.target.value };
                      updateTab(idx, { features: next });
                    }}
                    className={inputCls}
                    placeholder="Description"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}

      {/* Interactive Spatial Blueprint Zones */}
      <div className={cardCls}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Property Zoning Blueprint ({cms.events_section.zones.length} Zones)
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Interactive spatial map showing how the property separates guests &amp; event areas.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-50/50 px-3 py-1.5 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={cms.section_visibility.spatial_blueprint}
                onChange={(e) =>
                  setCms((prev) => ({
                    ...prev,
                    section_visibility: {
                      ...prev.section_visibility,
                      spatial_blueprint: e.target.checked,
                    },
                  }))
                }
                className="h-4 w-4 accent-emerald-600"
              />
              Visible
            </label>
            <button
              type="button"
              onClick={addZone}
              className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
            >
              + Add Zone
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Blueprint Eyebrow</label>
            <input
              type="text"
              value={cms.events_section.blueprint_eyebrow}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  events_section: { ...prev.events_section, blueprint_eyebrow: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Blueprint Headline</label>
            <input
              type="text"
              value={cms.events_section.blueprint_headline}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  events_section: { ...prev.events_section, blueprint_headline: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Blueprint Helper Text</label>
            <input
              type="text"
              value={cms.events_section.blueprint_helper}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  events_section: { ...prev.events_section, blueprint_helper: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {cms.events_section.zones.map((zone, idx) => (
            <div
              key={zone.id}
              className="rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  {zone.zone_number}
                </span>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold">
                    <input
                      type="checkbox"
                      checked={Boolean(zone.is_highlighted)}
                      onChange={(e) => updateZone(idx, { is_highlighted: e.target.checked })}
                      className="h-3.5 w-3.5 accent-emerald-600"
                    />
                    Accent
                  </label>
                  <button
                    type="button"
                    onClick={() => removeZone(idx)}
                    className="text-[11px] font-bold text-rose-600"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={zone.title}
                onChange={(e) => updateZone(idx, { title: e.target.value })}
                className={inputCls}
                placeholder="Zone Title"
              />
              <input
                type="text"
                value={zone.summary}
                onChange={(e) => updateZone(idx, { summary: e.target.value })}
                className={inputCls}
                placeholder="Short Summary"
              />
              <input
                type="text"
                value={zone.detail_title}
                onChange={(e) => updateZone(idx, { detail_title: e.target.value })}
                className={inputCls}
                placeholder="Detail Readout Title"
              />
              <textarea
                rows={2}
                value={zone.detail_description}
                onChange={(e) => updateZone(idx, { detail_description: e.target.value })}
                className={inputCls}
                placeholder="Detail Readout Description"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function DiningAdventuresConnectivityEditor({
  cms,
  setCms,
  onUploadImage,
  isUploading,
}: EditorProps) {
  return (
    <div className="space-y-6">
      <div className={cardCls}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Dine, Play &amp; Explore Showcase
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Restaurant highlight, Aquatic/Sports/Adventure cards, and Cultural Landmark banner.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-50/50 px-3.5 py-2 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={cms.section_visibility.dine_play_explore}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  section_visibility: {
                    ...prev.section_visibility,
                    dine_play_explore: e.target.checked,
                  },
                }))
              }
              className="h-4 w-4 accent-emerald-600"
            />
            Show Dine, Play &amp; Explore
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Section Eyebrow</label>
            <input
              type="text"
              value={cms.experiences_section.eyebrow}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  experiences_section: { ...prev.experiences_section, eyebrow: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Section Headline</label>
            <input
              type="text"
              value={cms.experiences_section.headline}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  experiences_section: { ...prev.experiences_section, headline: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Restaurant Card Badge</label>
            <input
              type="text"
              value={cms.experiences_section.lakefront_badge}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  experiences_section: {
                    ...prev.experiences_section,
                    lakefront_badge: e.target.value,
                  },
                }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Restaurant Eyebrow</label>
            <input
              type="text"
              value={cms.experiences_section.lakefront_eyebrow}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  experiences_section: {
                    ...prev.experiences_section,
                    lakefront_eyebrow: e.target.value,
                  },
                }))
              }
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Restaurant Headline</label>
            <input
              type="text"
              value={cms.experiences_section.lakefront_headline}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  experiences_section: {
                    ...prev.experiences_section,
                    lakefront_headline: e.target.value,
                  },
                }))
              }
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Restaurant Description</label>
            <textarea
              rows={2}
              value={cms.experiences_section.lakefront_description}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  experiences_section: {
                    ...prev.experiences_section,
                    lakefront_description: e.target.value,
                  },
                }))
              }
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <ImagePreviewField
              label="Restaurant Showcase Image URL"
              value={cms.experiences_section.lakefront_image_url}
              onChange={(val) =>
                setCms((prev) => ({
                  ...prev,
                  experiences_section: {
                    ...prev.experiences_section,
                    lakefront_image_url: val,
                  },
                }))
              }
              onUploadFile={(f) =>
                onUploadImage(f, (url) =>
                  setCms((prev) => ({
                    ...prev,
                    experiences_section: {
                      ...prev.experiences_section,
                      lakefront_image_url: url,
                    },
                  }))
                )
              }
              isUploading={isUploading}
              uploadLabel="📁 Upload Photo"
            />
          </div>
        </div>

        {/* 3 Experience Cards */}
        <div className="grid grid-cols-1 gap-4 border-t border-neutral-100 pt-4 dark:border-neutral-800 md:grid-cols-3">
          {cms.experiences_section.cards.map((card, cIdx) => (
            <div
              key={card.id}
              className="rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800 space-y-2"
            >
              <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                Highlight Card {cIdx + 1}
              </span>
              <input
                type="text"
                value={card.title}
                onChange={(e) => {
                  const next = [...cms.experiences_section.cards];
                  next[cIdx] = { ...next[cIdx], title: e.target.value };
                  setCms((prev) => ({
                    ...prev,
                    experiences_section: { ...prev.experiences_section, cards: next },
                  }));
                }}
                className={inputCls}
              />
              <textarea
                rows={3}
                value={card.description}
                onChange={(e) => {
                  const next = [...cms.experiences_section.cards];
                  next[cIdx] = { ...next[cIdx], description: e.target.value };
                  setCms((prev) => ({
                    ...prev,
                    experiences_section: { ...prev.experiences_section, cards: next },
                  }));
                }}
                className={inputCls}
              />
              {card.bullets && (
                <div>
                  <label className={labelCls}>Bullets (One per line)</label>
                  <textarea
                    rows={3}
                    value={card.bullets.join('\n')}
                    onChange={(e) => {
                      const next = [...cms.experiences_section.cards];
                      next[cIdx] = {
                        ...next[cIdx],
                        bullets: e.target.value.split('\n').filter(Boolean),
                      };
                      setCms((prev) => ({
                        ...prev,
                        experiences_section: { ...prev.experiences_section, cards: next },
                      }));
                    }}
                    className={inputCls}
                  />
                </div>
              )}
              {card.tags && (
                <div>
                  <label className={labelCls}>Tags (Comma separated)</label>
                  <input
                    type="text"
                    value={card.tags.join(', ')}
                    onChange={(e) => {
                      const next = [...cms.experiences_section.cards];
                      next[cIdx] = {
                        ...next[cIdx],
                        tags: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      };
                      setCms((prev) => ({
                        ...prev,
                        experiences_section: { ...prev.experiences_section, cards: next },
                      }));
                    }}
                    className={inputCls}
                  />
                </div>
              )}
              {card.distance_items && (
                <div className="space-y-2">
                  <label className={labelCls}>Nearby Spots &amp; Distances</label>
                  {card.distance_items.map((dItem, dIdx) => (
                    <div key={dIdx} className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={dItem.label}
                        onChange={(e) => {
                          const next = [...cms.experiences_section.cards];
                          const nextDist = [...(next[cIdx].distance_items || [])];
                          nextDist[dIdx] = { ...nextDist[dIdx], label: e.target.value };
                          next[cIdx] = { ...next[cIdx], distance_items: nextDist };
                          setCms((prev) => ({
                            ...prev,
                            experiences_section: { ...prev.experiences_section, cards: next },
                          }));
                        }}
                        className={`${inputCls} col-span-2`}
                      />
                      <input
                        type="text"
                        value={dItem.distance}
                        onChange={(e) => {
                          const next = [...cms.experiences_section.cards];
                          const nextDist = [...(next[cIdx].distance_items || [])];
                          nextDist[dIdx] = { ...nextDist[dIdx], distance: e.target.value };
                          next[cIdx] = { ...next[cIdx], distance_items: nextDist };
                          setCms((prev) => ({
                            ...prev,
                            experiences_section: { ...prev.experiences_section, cards: next },
                          }));
                        }}
                        className={inputCls}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Upcoming Cultural Landmark */}
        <div className="border-t border-neutral-100 pt-4 dark:border-neutral-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
              Cultural Landmark / Promo Banner
            </h3>
            <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={cms.section_visibility.cultural_landmark}
                onChange={(e) =>
                  setCms((prev) => ({
                    ...prev,
                    section_visibility: {
                      ...prev.section_visibility,
                      cultural_landmark: e.target.checked,
                    },
                  }))
                }
                className="h-4 w-4 accent-emerald-600"
              />
              Show Banner
            </label>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Badge</label>
              <input
                type="text"
                value={cms.experiences_section.landmark_badge}
                onChange={(e) =>
                  setCms((prev) => ({
                    ...prev,
                    experiences_section: {
                      ...prev.experiences_section,
                      landmark_badge: e.target.value,
                    },
                  }))
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Title</label>
              <input
                type="text"
                value={cms.experiences_section.landmark_title}
                onChange={(e) =>
                  setCms((prev) => ({
                    ...prev,
                    experiences_section: {
                      ...prev.experiences_section,
                      landmark_title: e.target.value,
                    },
                  }))
                }
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Description</label>
              <textarea
                rows={2}
                value={cms.experiences_section.landmark_description}
                onChange={(e) =>
                  setCms((prev) => ({
                    ...prev,
                    experiences_section: {
                      ...prev.experiences_section,
                      landmark_description: e.target.value,
                    },
                  }))
                }
                className={inputCls}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Location & Connectivity */}
      <div className={cardCls}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-neutral-900 dark:text-white">
              Location &amp; Connectivity (Road &amp; Rail)
            </h2>
          </div>
          <label className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-50/50 px-3.5 py-2 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={cms.section_visibility.connectivity}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  section_visibility: {
                    ...prev.section_visibility,
                    connectivity: e.target.checked,
                  },
                }))
              }
              className="h-4 w-4 accent-emerald-600"
            />
            Show Connectivity Section
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Eyebrow</label>
            <input
              type="text"
              value={cms.connectivity_section.eyebrow}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  connectivity_section: { ...prev.connectivity_section, eyebrow: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Headline</label>
            <input
              type="text"
              value={cms.connectivity_section.headline}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  connectivity_section: { ...prev.connectivity_section, headline: e.target.value },
                }))
              }
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Description</label>
            <input
              type="text"
              value={cms.connectivity_section.description}
              onChange={(e) =>
                setCms((prev) => ({
                  ...prev,
                  connectivity_section: {
                    ...prev.connectivity_section,
                    description: e.target.value,
                  },
                }))
              }
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase text-neutral-700 dark:text-neutral-300">
                By Road Cards
              </h3>
              <button
                type="button"
                onClick={() =>
                  setCms((prev) => ({
                    ...prev,
                    connectivity_section: {
                      ...prev.connectivity_section,
                      road_items: [
                        ...prev.connectivity_section.road_items,
                        { title: 'From City', subtitle: 'Highway route', time_badge: '2 Hrs' },
                      ],
                    },
                  }))
                }
                className="text-xs font-bold text-emerald-600"
              >
                + Add
              </button>
            </div>
            {cms.connectivity_section.road_items.map((road, rIdx) => (
              <div key={rIdx} className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={road.title}
                  onChange={(e) => {
                    const next = [...cms.connectivity_section.road_items];
                    next[rIdx] = { ...next[rIdx], title: e.target.value };
                    setCms((prev) => ({
                      ...prev,
                      connectivity_section: { ...prev.connectivity_section, road_items: next },
                    }));
                  }}
                  className={inputCls}
                />
                <input
                  type="text"
                  value={road.subtitle}
                  onChange={(e) => {
                    const next = [...cms.connectivity_section.road_items];
                    next[rIdx] = { ...next[rIdx], subtitle: e.target.value };
                    setCms((prev) => ({
                      ...prev,
                      connectivity_section: { ...prev.connectivity_section, road_items: next },
                    }));
                  }}
                  className={inputCls}
                />
                <input
                  type="text"
                  value={road.time_badge}
                  onChange={(e) => {
                    const next = [...cms.connectivity_section.road_items];
                    next[rIdx] = { ...next[rIdx], time_badge: e.target.value };
                    setCms((prev) => ({
                      ...prev,
                      connectivity_section: { ...prev.connectivity_section, road_items: next },
                    }));
                  }}
                  className={inputCls}
                />
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-neutral-200 p-4 dark:border-neutral-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase text-neutral-700 dark:text-neutral-300">
                By Train Station Cards
              </h3>
              <button
                type="button"
                onClick={() =>
                  setCms((prev) => ({
                    ...prev,
                    connectivity_section: {
                      ...prev.connectivity_section,
                      rail_stations: [
                        ...prev.connectivity_section.rail_stations,
                        { distance: '10 km', station: 'Nearby Station', drive_time: '~15 mins' },
                      ],
                    },
                  }))
                }
                className="text-xs font-bold text-emerald-600"
              >
                + Add
              </button>
            </div>
            {cms.connectivity_section.rail_stations.map((st, sIdx) => (
              <div key={sIdx} className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={st.distance}
                  onChange={(e) => {
                    const next = [...cms.connectivity_section.rail_stations];
                    next[sIdx] = { ...next[sIdx], distance: e.target.value };
                    setCms((prev) => ({
                      ...prev,
                      connectivity_section: { ...prev.connectivity_section, rail_stations: next },
                    }));
                  }}
                  className={inputCls}
                />
                <input
                  type="text"
                  value={st.station}
                  onChange={(e) => {
                    const next = [...cms.connectivity_section.rail_stations];
                    next[sIdx] = { ...next[sIdx], station: e.target.value };
                    setCms((prev) => ({
                      ...prev,
                      connectivity_section: { ...prev.connectivity_section, rail_stations: next },
                    }));
                  }}
                  className={inputCls}
                />
                <input
                  type="text"
                  value={st.drive_time}
                  onChange={(e) => {
                    const next = [...cms.connectivity_section.rail_stations];
                    next[sIdx] = { ...next[sIdx], drive_time: e.target.value };
                    setCms((prev) => ({
                      ...prev,
                      connectivity_section: { ...prev.connectivity_section, rail_stations: next },
                    }));
                  }}
                  className={inputCls}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

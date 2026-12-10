'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { Tenant, ResortActivity, HomepageCmsConfig, Room, RoomCategory } from '@/types';
import { updateResortWebsiteSettings, uploadBrandLogo } from '@/app/actions/tenant';
import { upsertResortActivity, deleteResortActivity } from '@/app/actions/activities';
import { ToastContainer, ToastMessage } from './Toast';
import { formatAddress } from '@/lib/utils';
import {
  getRaigadTropicalDefaultCms,
  getNeutralDefaultCms,
  getZonedAgroDefaultCms,
  isRaigadTenant,
  resolveHomepageCmsConfig,
} from '@/lib/homepage-cms-defaults';
import {
  BrandHeroTrustEditor,
  StaysCmsEditor,
  EventsAndZonesEditor,
  DiningAdventuresConnectivityEditor,
  ImagePreviewField,
} from './HomepageCmsTabEditors';

interface ResortWebsiteCmsClientProps {
  tenant: Tenant;
  initialActivities?: ResortActivity[];
  initialCategories?: RoomCategory[];
  initialRooms?: Room[];
}

const PRESET_AMENITIES = [
  'Private Swimming Pool',
  'Outdoor Hydrotherapy Jacuzzi',
  'Party Lawn & Gazebo',
  'High-Speed Wi-Fi',
  '100% Generator Power Backup',
  'On-site Private Chef & Caretaker',
  'Outdoor Barbecue & Bonfire Pit',
  'Pet Friendly Estate',
  'Air Conditioned Bedrooms',
  'Bluetooth Sound System',
  'Smart TV with OTT Subscriptions',
  'Secured On-site Parking',
];

interface ResortWebsiteSettings {
  tagline?: string;
  about_description?: string;
  hero_image_url?: string;
  address?: unknown;
  google_maps_url?: string;
  whatsapp_number?: string;
  restaurant_phone?: string;
  check_in_time?: string;
  check_out_time?: string;
  amenities?: string[];
  gallery_images?: Array<{ id: string; url: string; caption: string; category?: string }>;
}

type CmsSectionTab = 'brand' | 'stays' | 'events' | 'dining' | 'inquiry_media';

export default function ResortWebsiteCmsClient({
  tenant,
  initialActivities = [],
  initialCategories = [],
  initialRooms = [],
}: ResortWebsiteCmsClientProps) {
  const settings = (tenant.settings as unknown as ResortWebsiteSettings) || {};

  const [activeCmsTab, setActiveCmsTab] = useState<CmsSectionTab>('brand');
  const [cms, setCms] = useState<HomepageCmsConfig>(() => resolveHomepageCmsConfig(tenant));

  // Custom amenity input state
  const [customAmenityInput, setCustomAmenityInput] = useState('');

  // Resort Experiences & Activities CRUD state
  const [activities, setActivities] = useState<ResortActivity[]>(initialActivities);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [actTitle, setActTitle] = useState('');
  const [actDescription, setActDescription] = useState('');
  const [actPrice, setActPrice] = useState('1500');
  const [actDuration, setActDuration] = useState('60');
  const [actTiming, setActTiming] = useState('On Request');
  const [actMaxParticipants, setActMaxParticipants] = useState('10');
  const [actIsActive, setActIsActive] = useState(true);
  const [isSavingActivity, setIsSavingActivity] = useState(false);

  // Contact & Legacy Showcase Fields
  const [address, setAddress] = useState(
    formatAddress(settings.address, 'Resort Address, City, State')
  );
  const [googleMapsUrl, setGoogleMapsUrl] = useState(
    settings.google_maps_url || 'https://maps.google.com'
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    settings.whatsapp_number || tenant.contact_phone || '+91 98000 00000'
  );
  const [contactPhone, setContactPhone] = useState(tenant.contact_phone || '+91 98000 00000');
  const [restaurantPhone, setRestaurantPhone] = useState(settings.restaurant_phone || '');
  const [logoUrl, setLogoUrl] = useState(tenant.logo_url || '');
  const [contactEmail, setContactEmail] = useState(
    tenant.contact_email || 'concierge@yourresort.com'
  );
  const [checkInTime, setCheckInTime] = useState(settings.check_in_time || '14:00');
  const [checkOutTime, setCheckOutTime] = useState(settings.check_out_time || '11:00');

  // Amenities checklist
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    Array.isArray(settings.amenities) && settings.amenities.length > 0
      ? settings.amenities
      : [
          'Private Swimming Pool',
          'Outdoor Hydrotherapy Jacuzzi',
          'Party Lawn & Gazebo',
          'High-Speed Wi-Fi',
          '100% Generator Power Backup',
          'On-site Private Chef & Caretaker',
          'Outdoor Barbecue & Bonfire Pit',
          'Pet Friendly Estate',
        ]
  );

  // Gallery items state
  const [galleryImages, setGalleryImages] = useState<
    Array<{ id: string; url: string; caption: string; category?: string }>
  >(
    Array.isArray(settings.gallery_images) && settings.gallery_images.length > 0
      ? settings.gallery_images
      : [
          {
            id: '1',
            url: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80',
            caption: 'Private Infinity Swimming Pool',
            category: 'Pool',
          },
          {
            id: '2',
            url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80',
            caption: 'Hydrotherapy Jacuzzi & Sun Deck',
            category: 'Wellness',
          },
          {
            id: '3',
            url: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
            caption: 'Luxury Master Suite',
            category: 'Rooms',
          },
        ]
  );

  // New photo input state
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newPhotoCategory, setNewPhotoCategory] = useState('Pool');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  // Form submission state
  const [isPending, startTransition] = useTransition();
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  function addToast(type: 'success' | 'error' | 'info', message: string) {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }

  async function uploadAssetFile(file: File, onUrl: (url: string) => void) {
    setIsUploadingPhoto(true);
    try {
      const uploadFormData = new FormData();
      uploadFormData.set('file', file);
      uploadFormData.set('subdomain', tenant.subdomain || 'resort');

      const res = await uploadBrandLogo(uploadFormData);
      if (res.success && res.url) {
        onUrl(res.url);
        addToast('success', 'Image uploaded successfully!');
      } else {
        throw new Error(res.error || 'Upload failed');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed';
      addToast('error', msg);
    } finally {
      setIsUploadingPhoto(false);
    }
  }

  function toggleAmenity(item: string) {
    if (selectedAmenities.includes(item)) {
      setSelectedAmenities(selectedAmenities.filter((a) => a !== item));
    } else {
      setSelectedAmenities([...selectedAmenities, item]);
    }
  }

  function handleAddCustomAmenity() {
    const trimmed = customAmenityInput.trim();
    if (!trimmed) return;
    if (!selectedAmenities.includes(trimmed)) {
      setSelectedAmenities([...selectedAmenities, trimmed]);
    }
    setCustomAmenityInput('');
  }

  function resetActivityForm() {
    setEditingActivityId(null);
    setActTitle('');
    setActDescription('');
    setActPrice('1500');
    setActDuration('60');
    setActTiming('On Request');
    setActMaxParticipants('10');
    setActIsActive(true);
  }

  function handleEditActivity(act: ResortActivity) {
    setEditingActivityId(act.id);
    setActTitle(act.title);
    setActDescription(act.description || '');
    setActPrice(String(act.price_inr ?? 0));
    setActDuration(String(act.duration_minutes ?? 60));
    setActTiming(act.timing || 'On Request');
    setActMaxParticipants(String(act.max_participants ?? 10));
    setActIsActive(act.is_active !== false);
  }

  async function handleSaveActivity() {
    if (!actTitle.trim()) {
      addToast('error', 'Please enter an experience title.');
      return;
    }
    setIsSavingActivity(true);
    try {
      const res = await upsertResortActivity(tenant.id, {
        id: editingActivityId || undefined,
        title: actTitle,
        description: actDescription,
        price_inr: Number(actPrice) || 0,
        duration_minutes: Number(actDuration) || 60,
        timing: actTiming,
        max_participants: Number(actMaxParticipants) || 10,
        is_active: actIsActive,
      });
      if (res.success && res.data) {
        if (editingActivityId) {
          setActivities((prev) => prev.map((a) => (a.id === editingActivityId ? res.data! : a)));
        } else {
          setActivities((prev) => [...prev, res.data!]);
        }
        addToast('success', res.message || 'Experience saved.');
        resetActivityForm();
      } else {
        addToast('error', res.error || 'Failed to save experience.');
      }
    } finally {
      setIsSavingActivity(false);
    }
  }

  async function handleToggleActivityVisibility(act: ResortActivity) {
    const nextActive = act.is_active === false;
    const res = await upsertResortActivity(tenant.id, {
      id: act.id,
      title: act.title,
      description: act.description || '',
      price_inr: act.price_inr,
      duration_minutes: act.duration_minutes || 60,
      timing: act.timing,
      max_participants: act.max_participants,
      is_active: nextActive,
    });
    if (res.success && res.data) {
      setActivities((prev) => prev.map((a) => (a.id === act.id ? res.data! : a)));
      addToast(
        'success',
        nextActive
          ? 'Experience is now visible on landing page.'
          : 'Experience hidden from landing page.'
      );
    } else {
      addToast('error', res.error || 'Failed to update visibility.');
    }
  }

  async function handleDeleteActivity(activityId: string) {
    const res = await deleteResortActivity(tenant.id, activityId);
    if (res.success) {
      setActivities((prev) => prev.filter((a) => a.id !== activityId));
      if (editingActivityId === activityId) resetActivityForm();
      addToast('success', 'Experience removed from landing page.');
    } else {
      addToast('error', res.error || 'Failed to remove experience.');
    }
  }

  function handleAddGalleryPhoto() {
    if (!newPhotoUrl.trim()) {
      addToast('error', 'Please enter an image URL or upload a photo.');
      return;
    }

    const newItem = {
      id: Date.now().toString(),
      url: newPhotoUrl.trim(),
      caption: newPhotoCaption.trim() || 'Resort Photo',
      category: newPhotoCategory,
    };

    setGalleryImages([newItem, ...galleryImages]);
    setNewPhotoUrl('');
    setNewPhotoCaption('');
    addToast('success', 'Photo added to gallery.');
  }

  function handleRemovePhoto(id: string) {
    setGalleryImages(galleryImages.filter((img) => img.id !== id));
  }

  function handleResetTemplateDefaults() {
    if (cms.template_id === 'tropical_agro_events') {
      setCms(
        isRaigadTenant(tenant)
          ? getRaigadTropicalDefaultCms(tenant.name)
          : getZonedAgroDefaultCms(tenant)
      );
    } else {
      setCms({
        ...getNeutralDefaultCms(tenant),
        template_id: cms.template_id,
      });
    }
    addToast('info', 'Reset to template defaults for your resort. Click "Save & Publish" to persist.');
  }

  function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const formData = new FormData();
      formData.set('tenantId', tenant.id);
      formData.set('tagline', cms.hero.headline);
      formData.set('aboutDescription', cms.hero.subheadline);
      formData.set('heroImageUrl', cms.hero.background_image_url);
      formData.set('address', address);
      formData.set('googleMapsUrl', googleMapsUrl);
      formData.set('whatsappNumber', whatsappNumber);
      formData.set('contactPhone', contactPhone);
      formData.set('restaurantPhone', restaurantPhone);
      formData.set('logoUrl', logoUrl);
      formData.set('contactEmail', contactEmail);
      formData.set('checkInTime', checkInTime);
      formData.set('checkOutTime', checkOutTime);
      formData.set('amenities', JSON.stringify(selectedAmenities));
      formData.set('galleryImages', JSON.stringify(galleryImages));
      formData.set('homepageCms', JSON.stringify(cms));

      const res = await updateResortWebsiteSettings(formData);
      if (res.success) {
        addToast('success', res.message || 'Website CMS settings saved & published!');
      } else {
        addToast('error', res.error || 'Failed to save settings.');
      }
    });
  }

  const liveResortUrl = `/${tenant.subdomain || tenant.id}`;

  return (
    <div className="space-y-8 max-w-6xl">
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((t) => t.filter((x) => x.id !== id))}
      />

      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-neutral-500">
            <Link href="/dashboard" className="hover:underline">
              Dashboard
            </Link>
            <span>/</span>
            <span className="font-semibold text-neutral-800 dark:text-neutral-200">Website CMS</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 sm:text-3xl">
            Resort Website &amp; Homepage CMS
          </h1>
          <p className="text-xs text-neutral-500">
            Manage every section of the <strong className="text-neutral-800 dark:text-neutral-200">{tenant.name}</strong> homepage, zoned stays, events hub, and WhatsApp enquiry builder.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetTemplateDefaults}
            className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-xs font-bold text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
          >
            ↺ Reset Template Defaults
          </button>
          <Link
            href={liveResortUrl}
            target="_blank"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-500 transition"
          >
            <span>View Live Homepage</span>
            <span className="text-sm">↗</span>
          </Link>
        </div>
      </div>

      {/* Settings Navigation Tabs */}
      <div className="border-b border-stone-200 dark:border-neutral-800 overflow-x-auto">
        <nav className="-mb-px flex space-x-6 whitespace-nowrap">
          <Link
            href="/settings/team"
            className="border-b-2 border-transparent pb-3 text-xs sm:text-sm font-semibold text-stone-500 hover:border-stone-300 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200 flex items-center gap-2"
          >
            <span>👥</span> Team &amp; Staff
          </Link>
          <Link
            href="/settings/website"
            className="border-b-2 border-emerald-600 pb-3 text-xs sm:text-sm font-bold text-emerald-600 dark:border-emerald-500 dark:text-emerald-400 flex items-center gap-2"
          >
            <span>🌐</span> Website CMS
          </Link>
          <Link
            href="/settings"
            className="border-b-2 border-transparent pb-3 text-xs sm:text-sm font-semibold text-stone-500 hover:border-stone-300 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200 flex items-center gap-2"
          >
            <span>🏨</span> Resort Defaults &amp; Payments
          </Link>
          <Link
            href="/settings/tax"
            className="border-b-2 border-transparent pb-3 text-xs sm:text-sm font-semibold text-stone-500 hover:border-stone-300 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200 flex items-center gap-2"
          >
            <span>📜</span> Taxes &amp; Meal Plans
          </Link>
          <Link
            href="/settings/subscription"
            className="border-b-2 border-transparent pb-3 text-xs sm:text-sm font-semibold text-stone-500 hover:border-stone-300 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200 flex items-center gap-2"
          >
            <span>💎</span> Subscription &amp; SaaS
          </Link>
        </nav>
      </div>

      {/* CMS Section Sub-Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-neutral-200 bg-neutral-50 p-2 dark:border-neutral-800 dark:bg-neutral-900/60">
        {(
          [
            ['brand', '1. Brand, Hero & Mode'],
            ['stays', '2. Zoned Stays & Matrix'],
            ['events', '3. Events & Spatial Zones'],
            ['dining', '4. Dining, Adventures & Access'],
            ['inquiry_media', '5. Inquiry, Contact, Gallery & Activities'],
          ] as Array<[CmsSectionTab, string]>
        ).map(([tabKey, label]) => (
          <button
            key={tabKey}
            type="button"
            onClick={() => setActiveCmsTab(tabKey)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeCmsTab === tabKey
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-neutral-600 hover:bg-white dark:text-neutral-300 dark:hover:bg-neutral-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-8">
        {activeCmsTab === 'brand' && (
          <BrandHeroTrustEditor
            cms={cms}
            setCms={setCms}
            onUploadImage={uploadAssetFile}
            isUploading={isUploadingPhoto}
            tenant={tenant}
            logoUrl={logoUrl}
            onLogoChange={setLogoUrl}
          />
        )}

        {activeCmsTab === 'stays' && (
          <StaysCmsEditor
            cms={cms}
            setCms={setCms}
            onUploadImage={uploadAssetFile}
            isUploading={isUploadingPhoto}
            categories={initialCategories}
            rooms={initialRooms}
          />
        )}

        {activeCmsTab === 'events' && (
          <EventsAndZonesEditor
            cms={cms}
            setCms={setCms}
            onUploadImage={uploadAssetFile}
            isUploading={isUploadingPhoto}
          />
        )}

        {activeCmsTab === 'dining' && (
          <DiningAdventuresConnectivityEditor
            cms={cms}
            setCms={setCms}
            onUploadImage={uploadAssetFile}
            isUploading={isUploadingPhoto}
          />
        )}

        {activeCmsTab === 'inquiry_media' && (
          <div className="space-y-8">
            {/* Inquiry Builder & Footer CMS */}
            <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 sm:p-8 space-y-5">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                8. WhatsApp Inquiry Builder &amp; Footer Copy
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-neutral-600 dark:text-neutral-400">
                    Inquiry Eyebrow
                  </label>
                  <input
                    type="text"
                    value={cms.inquiry_section.eyebrow}
                    onChange={(e) =>
                      setCms((prev) => ({
                        ...prev,
                        inquiry_section: { ...prev.inquiry_section, eyebrow: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-2 text-xs dark:border-neutral-700"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-neutral-600 dark:text-neutral-400">
                    Inquiry Headline
                  </label>
                  <input
                    type="text"
                    value={cms.inquiry_section.headline}
                    onChange={(e) =>
                      setCms((prev) => ({
                        ...prev,
                        inquiry_section: { ...prev.inquiry_section, headline: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-2 text-xs dark:border-neutral-700"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-neutral-600 dark:text-neutral-400">
                    Inquiry Description
                  </label>
                  <textarea
                    rows={2}
                    value={cms.inquiry_section.description}
                    onChange={(e) =>
                      setCms((prev) => ({
                        ...prev,
                        inquiry_section: { ...prev.inquiry_section, description: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-2 text-xs dark:border-neutral-700"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-neutral-600 dark:text-neutral-400">
                    Guest Slider Max
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={1000}
                    value={cms.inquiry_section.slider_max}
                    onChange={(e) =>
                      setCms((prev) => ({
                        ...prev,
                        inquiry_section: {
                          ...prev.inquiry_section,
                          slider_max: Number(e.target.value) || 250,
                        },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-2 text-xs dark:border-neutral-700"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-neutral-600 dark:text-neutral-400">
                    Timeline Meals &amp; Activities CTA Label
                  </label>
                  <input
                    type="text"
                    value={cms.inquiry_section.timeline_cta_label}
                    onChange={(e) =>
                      setCms((prev) => ({
                        ...prev,
                        inquiry_section: {
                          ...prev.inquiry_section,
                          timeline_cta_label: e.target.value,
                        },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-2 text-xs dark:border-neutral-700"
                  />
                </div>
                <div className="sm:col-span-2 space-y-2.5">
                  <label className="flex items-center gap-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    <input
                      type="checkbox"
                      checked={Boolean(cms.inquiry_section.show_meal_plans)}
                      onChange={(e) =>
                        setCms((prev) => ({
                          ...prev,
                          inquiry_section: {
                            ...prev.inquiry_section,
                            show_meal_plans: e.target.checked,
                          },
                        }))
                      }
                      className="h-4 w-4 accent-emerald-600"
                    />
                    Show Meal Plan Preference (EP / CP / MAP / AP) in Inquiry Builder
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    <input
                      type="checkbox"
                      checked={cms.inquiry_section.show_timeline_cta}
                      onChange={(e) =>
                        setCms((prev) => ({
                          ...prev,
                          inquiry_section: {
                            ...prev.inquiry_section,
                            show_timeline_cta: e.target.checked,
                          },
                        }))
                      }
                      className="h-4 w-4 accent-emerald-600"
                    />
                    Show &ldquo;Add Meals &amp; Activities (Step-by-Step)&rdquo; Timeline Builder Link
                  </label>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-neutral-600 dark:text-neutral-400">
                    WhatsApp Message Intro Line
                  </label>
                  <textarea
                    rows={2}
                    value={cms.inquiry_section.whatsapp_intro}
                    onChange={(e) =>
                      setCms((prev) => ({
                        ...prev,
                        inquiry_section: {
                          ...prev.inquiry_section,
                          whatsapp_intro: e.target.value,
                        },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-2 text-xs dark:border-neutral-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-neutral-100 pt-4 dark:border-neutral-800 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-neutral-600 dark:text-neutral-400">
                    Footer Brand Subtitle
                  </label>
                  <input
                    type="text"
                    value={cms.footer.brand_subtitle}
                    onChange={(e) =>
                      setCms((prev) => ({
                        ...prev,
                        footer: { ...prev.footer, brand_subtitle: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-2 text-xs dark:border-neutral-700"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-neutral-600 dark:text-neutral-400">
                    Footer Copyright Text
                  </label>
                  <input
                    type="text"
                    value={cms.footer.copyright_text}
                    onChange={(e) =>
                      setCms((prev) => ({
                        ...prev,
                        footer: { ...prev.footer, copyright_text: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-2 text-xs dark:border-neutral-700"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-neutral-600 dark:text-neutral-400">
                    Footer Guest Highlights (One per line)
                  </label>
                  <textarea
                    rows={3}
                    value={cms.footer.highlights.join('\n')}
                    onChange={(e) =>
                      setCms((prev) => ({
                        ...prev,
                        footer: {
                          ...prev.footer,
                          highlights: e.target.value.split('\n').filter(Boolean),
                        },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-2 text-xs dark:border-neutral-700"
                  />
                </div>
              </div>
            </div>

            {/* Contact & Location */}
            <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 sm:p-8">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                9. Guest Concierge, WhatsApp &amp; Location
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                All WhatsApp inquiry buttons and mobile Call Resort links route to these numbers.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase dark:text-neutral-300">
                    WhatsApp Business Number
                  </label>
                  <input
                    type="text"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="+919800000000"
                    className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-transparent px-3.5 py-2.5 text-xs text-neutral-900 focus:border-emerald-500 focus:outline-none dark:border-neutral-700 dark:text-neutral-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase dark:text-neutral-300">
                    Support / Front Desk Phone
                  </label>
                  <input
                    type="text"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-transparent px-3.5 py-2.5 text-xs text-neutral-900 focus:border-emerald-500 focus:outline-none dark:border-neutral-700 dark:text-neutral-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase dark:text-neutral-300">
                    Restaurant Direct Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={restaurantPhone}
                    onChange={(e) => setRestaurantPhone(e.target.value)}
                    placeholder="+91 98000 00001 (shown in Contact & Dining)"
                    className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-transparent px-3.5 py-2.5 text-xs text-neutral-900 focus:border-emerald-500 focus:outline-none dark:border-neutral-700 dark:text-neutral-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase dark:text-neutral-300">
                    Concierge Email
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="concierge@yourresort.com"
                    className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-transparent px-3.5 py-2.5 text-xs text-neutral-900 focus:border-emerald-500 focus:outline-none dark:border-neutral-700 dark:text-neutral-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase dark:text-neutral-300">
                    Google Maps Navigation Link
                  </label>
                  <input
                    type="url"
                    value={googleMapsUrl}
                    onChange={(e) => setGoogleMapsUrl(e.target.value)}
                    placeholder="https://maps.google.com/?q=..."
                    className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-transparent px-3.5 py-2.5 text-xs text-neutral-900 focus:border-emerald-500 focus:outline-none dark:border-neutral-700 dark:text-neutral-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-neutral-700 uppercase dark:text-neutral-300">
                    Google Maps Embed URL (Optional — auto-embeds from address if blank)
                  </label>
                  <input
                    type="url"
                    value={cms.contact_section?.map_embed_url || ''}
                    onChange={(e) =>
                      setCms((prev) => ({
                        ...prev,
                        contact_section: {
                          ...(prev.contact_section || {}),
                          map_embed_url: e.target.value,
                        },
                      }))
                    }
                    placeholder="https://www.google.com/maps/embed?pb=..."
                    className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-transparent px-3.5 py-2.5 text-xs text-neutral-900 focus:border-emerald-500 focus:outline-none dark:border-neutral-700 dark:text-neutral-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-neutral-700 uppercase dark:text-neutral-300">
                    Full Physical Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      setCms((prev) => ({
                        ...prev,
                        footer: { ...prev.footer, address_line: e.target.value },
                      }));
                    }}
                    className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-transparent px-3.5 py-2.5 text-xs text-neutral-900 focus:border-emerald-500 focus:outline-none dark:border-neutral-700 dark:text-neutral-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase dark:text-neutral-300">
                    Check-in Time
                  </label>
                  <input
                    type="text"
                    value={checkInTime}
                    onChange={(e) => setCheckInTime(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-transparent px-3.5 py-2.5 text-xs text-neutral-900 focus:border-emerald-500 focus:outline-none dark:border-neutral-700 dark:text-neutral-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-700 uppercase dark:text-neutral-300">
                    Check-out Time
                  </label>
                  <input
                    type="text"
                    value={checkOutTime}
                    onChange={(e) => setCheckOutTime(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-transparent px-3.5 py-2.5 text-xs text-neutral-900 focus:border-emerald-500 focus:outline-none dark:border-neutral-700 dark:text-neutral-100"
                  />
                </div>
              </div>
            </div>

            {/* Photo Gallery Manager */}
            <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                    Resort Photo Gallery (Frontend Showcase Section)
                  </h2>
                  <p className="mt-1 text-xs text-neutral-500">
                    Upload photos below and activate the Gallery section on your public website using the toggle here (or in Tab 1 → Section Visibility Toggles).
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-50/60 px-3 py-1.5 text-xs font-bold text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
                    <input
                      type="checkbox"
                      checked={Boolean(cms.section_visibility.gallery)}
                      onChange={(e) =>
                        setCms((prev) => ({
                          ...prev,
                          section_visibility: {
                            ...prev.section_visibility,
                            gallery: e.target.checked,
                          },
                        }))
                      }
                      className="h-4 w-4 accent-emerald-600"
                    />
                    <span>Show Gallery on Website</span>
                  </label>
                  <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-bold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                    {galleryImages.length} Photos
                  </span>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-850">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                  + Add Photo to Showcase
                </h3>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <ImagePreviewField
                      value={newPhotoUrl}
                      onChange={setNewPhotoUrl}
                      onUploadFile={(f) => uploadAssetFile(f, setNewPhotoUrl)}
                      isUploading={isUploadingPhoto}
                      placeholder="Paste Image URL (https://...) or upload a photo"
                      uploadLabel="📁 Upload File"
                      showClear
                    />
                  </div>

                  <div className="flex items-center">
                    <select
                      value={newPhotoCategory}
                      onChange={(e) => setNewPhotoCategory(e.target.value)}
                      className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-emerald-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                    >
                      <option value="Pool">Pool &amp; Water</option>
                      <option value="Wellness">Jacuzzi &amp; Wellness</option>
                      <option value="Rooms">Villas &amp; Rooms</option>
                      <option value="Outdoors">Gardens &amp; Lawn</option>
                      <option value="Dining">Dining &amp; Barbecue</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      placeholder="Caption (e.g. Hydrotherapy Jacuzzi & Sun Deck)"
                      value={newPhotoCaption}
                      onChange={(e) => setNewPhotoCaption(e.target.value)}
                      className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-emerald-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={handleAddGalleryPhoto}
                      className="w-full rounded-xl bg-neutral-900 px-4 py-2 text-xs font-bold text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900"
                    >
                      Add to Gallery
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {galleryImages.map((img) => (
                  <div
                    key={img.id}
                    className="group relative overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-800"
                  >
                    <div className="h-36 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.url}
                        alt={img.caption}
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                    </div>
                    <div className="p-2.5">
                      <span className="rounded bg-neutral-200 px-1.5 py-0.5 text-[9px] font-bold text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">
                        {img.category || 'Resort'}
                      </span>
                      <p className="mt-1 truncate text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                        {img.caption}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(img.id)}
                      className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white shadow-md hover:bg-rose-500"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Amenities Matrix */}
            <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 sm:p-8">
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Amenities Checklist
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {PRESET_AMENITIES.map((item) => {
                  const isSelected = selectedAmenities.includes(item);
                  return (
                    <button
                      type="button"
                      key={item}
                      onClick={() => toggleAmenity(item)}
                      className={`flex items-center gap-2 rounded-xl border p-3 text-left text-xs font-semibold transition ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/80 text-emerald-950 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-200'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-850 dark:text-neutral-400'
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-md border text-[10px] ${
                          isSelected
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-neutral-400 dark:border-neutral-600'
                        }`}
                      >
                        {isSelected && '✓'}
                      </span>
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={customAmenityInput}
                  onChange={(e) => setCustomAmenityInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomAmenity();
                    }
                  }}
                  placeholder="Add custom amenity..."
                  className="flex-1 rounded-xl border border-neutral-300 bg-transparent px-3.5 py-2 text-xs dark:border-neutral-700"
                />
                <button
                  type="button"
                  onClick={handleAddCustomAmenity}
                  className="rounded-xl bg-neutral-900 px-4 py-2 text-xs font-bold text-white dark:bg-white dark:text-neutral-900"
                >
                  + Add Amenity
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STICKY SAVE BAR */}
        <div className="sticky bottom-4 z-30 flex items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white/95 p-4 shadow-lg backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-900/95">
          <span className="text-xs font-medium text-neutral-500">
            Changes apply to all CMS tabs &amp; publish immediately to your live homepage.
          </span>
          <div className="flex items-center gap-3">
            <Link
              href={liveResortUrl}
              target="_blank"
              className="rounded-xl border border-neutral-300 px-4 py-2.5 text-xs font-bold text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              Preview ↗
            </Link>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow-md hover:bg-emerald-500 disabled:opacity-50 transition"
            >
              {isPending ? 'Publishing...' : 'Save & Publish Website Changes'}
            </button>
          </div>
        </div>
      </form>

      {/* ACTIVITIES CRUD (Available when on Inquiry & Media tab, or always accessible below) */}
      {activeCmsTab === 'inquiry_media' && (
        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-neutral-900 dark:text-white">
                Resort Experiences &amp; Activities Catalog (Used in Timeline Enquiry Flow)
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                Add, edit, or hide activities that guests can add during Step 3 of the Book Your Stay timeline flow.
              </p>
            </div>
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              {activities.filter((a) => a.is_active !== false).length} Active / {activities.length} Total
            </span>
          </div>

          <div className="mt-6 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 dark:border-neutral-800 dark:bg-neutral-850/40 sm:p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
              {editingActivityId ? 'Edit Experience' : 'Add New Experience'}
            </h3>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                  Title *
                </label>
                <input
                  type="text"
                  value={actTitle}
                  onChange={(e) => setActTitle(e.target.value)}
                  placeholder="e.g., Sunset Kayaking & Nature Walk"
                  className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs dark:border-neutral-700 dark:bg-neutral-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                  Price (INR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={actPrice}
                  onChange={(e) => setActPrice(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs dark:border-neutral-700 dark:bg-neutral-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                  Duration (Mins)
                </label>
                <input
                  type="number"
                  min={15}
                  step={15}
                  value={actDuration}
                  onChange={(e) => setActDuration(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs dark:border-neutral-700 dark:bg-neutral-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                  Description
                </label>
                <input
                  type="text"
                  value={actDescription}
                  onChange={(e) => setActDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs dark:border-neutral-700 dark:bg-neutral-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                  Timing
                </label>
                <input
                  type="text"
                  value={actTiming}
                  onChange={(e) => setActTiming(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs dark:border-neutral-700 dark:bg-neutral-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                  Max Guests
                </label>
                <input
                  type="number"
                  min={1}
                  value={actMaxParticipants}
                  onChange={(e) => setActMaxParticipants(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs dark:border-neutral-700 dark:bg-neutral-900"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                <input
                  type="checkbox"
                  checked={actIsActive}
                  onChange={(e) => setActIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 text-emerald-600"
                />
                Active for guest selection
              </label>

              <div className="flex items-center gap-2">
                {editingActivityId && (
                  <button
                    type="button"
                    onClick={resetActivityForm}
                    className="rounded-xl border border-neutral-300 px-3.5 py-2 text-xs font-bold text-neutral-700"
                  >
                    Cancel Edit
                  </button>
                )}
                <button
                  type="button"
                  disabled={isSavingActivity}
                  onClick={handleSaveActivity}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  {isSavingActivity
                    ? 'Saving...'
                    : editingActivityId
                    ? 'Update Experience'
                    : '+ Add Experience'}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activities.map((act) => (
              <div
                key={act.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                  act.is_active === false
                    ? 'border-neutral-200 bg-neutral-50/50 opacity-65 dark:border-neutral-800 dark:bg-neutral-900/40'
                    : 'border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-bold text-neutral-900 dark:text-white">{act.title}</h4>
                    <span className="shrink-0 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                      ₹{act.price_inr}
                    </span>
                  </div>
                  {act.description && (
                    <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2">
                      {act.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3 dark:border-neutral-800">
                  <button
                    type="button"
                    onClick={() => handleToggleActivityVisibility(act)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      act.is_active === false
                        ? 'bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300'
                        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                    }`}
                  >
                    {act.is_active === false ? 'Hidden' : 'Visible'}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditActivity(act)}
                      className="text-xs font-bold text-neutral-700 hover:text-emerald-600 dark:text-neutral-300"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteActivity(act.id)}
                      className="text-xs font-bold text-red-600 hover:text-red-500"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

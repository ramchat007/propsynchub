import {
  HomepageCmsConfig,
  HomepageTemplateId,
  CmsStayWing,
  Tenant,
  Room,
  RoomCategory,
} from '@/types';
import { formatAddress } from '@/lib/utils';

export const HOMEPAGE_TEMPLATES: Array<{
  id: HomepageTemplateId;
  name: string;
  badge: string;
  description: string;
}> = [
  {
    id: 'classic_boutique',
    name: 'Classic Boutique Resort',
    badge: 'Default for New Resorts',
    description:
      'Clean white-label resort showcase with quick date/inquiry bar, live room & villa cards, amenities, photo gallery, activities, and reviews.',
  },
  {
    id: 'tropical_agro_events',
    name: 'Zoned Agro & Events Resort',
    badge: 'Multi-Wing & Events Layout',
    description:
      'Editorial layout with Intent-Based Routing, Trust Strip, Zoned Stays & Capacity Matrix, Events Hub, Interactive Property Zoning Blueprint, Dining & Adventures, Connectivity & 3-Step WhatsApp Builder.',
  },
  {
    id: 'luxury_villa_retreat',
    name: 'Luxury Villa & Wellness Retreat',
    badge: 'Modern Minimal',
    description:
      'High-contrast editorial villa showcase focused on private stays, curated dining & wellness experiences, guest testimonials, and streamlined direct enquiry.',
  },
];

export function getNeutralDefaultCms(tenant: Tenant): HomepageCmsConfig {
  const raw = (tenant.settings || {}) as Record<string, unknown>;
  const resortName = tenant.name || 'Boutique Resort';
  const primaryColor = (raw.primary_color_hex as string) || '#059669';
  const tagline =
    (raw.tagline as string) || 'Luxury Boutique Stays, Curated Dining & Peaceful Retreats';
  const aboutText =
    (raw.about_description as string) ||
    `Welcome to ${resortName}. Escape into a tranquil sanctuary featuring private accommodations, fresh local cuisine, and personalized hospitality.`;
  const heroImage =
    (raw.hero_image_url as string) ||
    'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1920&q=80';
  const addressLine = formatAddress(raw.address, 'Scenic Retreat Estate, India');

  return {
    template_id: 'classic_boutique',
    booking_mode: 'whatsapp_enquiry',
    stays_source: 'inventory_sync',
    section_visibility: {
      intent_router: false,
      trust_strip: true,
      stays_matrix_view: false,
      events_hub: false,
      spatial_blueprint: false,
      dine_play_explore: false,
      cultural_landmark: false,
      connectivity: false,
      gallery: true,
      activities: true,
      reviews: true,
      inquiry_builder: true,
      contact_section: true,
    },
    category_enrichments: {},
    custom_sections: [],
    seo: {
      title: `${resortName} — Direct Resort Booking & Concierge`,
      description: `Book directly at ${resortName}. View accommodations, amenities, dining, and contact our resort desk.`,
      keywords: `${resortName}, resort booking, villa stay, weekend getaway`,
      og_image_url:
        'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1600&q=80',
    },
    contact_section: {
      eyebrow: 'Visit & Contact',
      headline: `Reach ${resortName} Directly`,
      description: 'Speak with our front desk or dining team for bookings, directions, and restaurant reservations.',
    },
    theme: {
      sahyadri_dark: '#111827',
      sahyadri: primaryColor,
      terracotta: primaryColor,
      sand: '#FAF8F5',
      lagoon: '#0D9488',
    },
    brand: {
      display_name: resortName,
      location_subtitle: 'Boutique Luxury Stay',
      show_guest_portal_btn: true,
      cta_label: 'Book / Inquire',
      nav_links: [
        { id: 'stays', label: 'Accommodations', href: '#stays' },
        { id: 'amenities', label: 'Amenities', href: '#amenities' },
        { id: 'gallery', label: 'Gallery', href: '#gallery' },
        { id: 'inquiry-builder', label: 'Inquire', href: '#inquiry-builder' },
      ],
    },
    hero: {
      location_pill: 'Direct Reservation & Concierge Portal',
      headline: tagline,
      subheadline: aboutText,
      background_image_url: heroImage,
      intent_eyebrow: 'Plan Your Visit',
      intent_heading: 'I am looking for...',
      intents: [
        {
          id: 'stay',
          label: 'Weekend Stay',
          icon: 'home',
          target_section: 'stays',
          purpose_value: 'Family / Leisure Stay',
          default_guests: 4,
          default_stay: 'Standard / Deluxe Room',
        },
        {
          id: 'wedding',
          label: 'Private Celebration',
          icon: 'heart',
          target_section: 'events',
          event_tab: 'wedding',
          purpose_value: 'Private Celebration / Event',
          default_guests: 40,
          default_stay: 'Full Property Buyout',
        },
        {
          id: 'corporate',
          label: 'Team Retreat',
          icon: 'briefcase',
          target_section: 'events',
          event_tab: 'corporate',
          purpose_value: 'Corporate Offsite',
          default_guests: 20,
          default_stay: 'Group Package',
        },
        {
          id: 'wellness',
          label: 'Wellness Getaway',
          icon: 'sun',
          target_section: 'events',
          event_tab: 'wellness',
          purpose_value: 'Wellness & Relaxation',
          default_guests: 6,
          default_stay: 'Private Villa',
        },
      ],
    },
    trust_strip: [
      {
        id: 'rate',
        icon: 'shield',
        title: 'Best Direct Rate',
        subtitle: 'Zero OTA commissions or hidden markups',
      },
      {
        id: 'breakfast',
        icon: 'smile',
        title: 'Fresh Dining & Perks',
        subtitle: 'Curated local cuisine & welcome hospitality',
      },
      {
        id: 'checkin',
        icon: 'clock',
        title: 'Flexible Assistance',
        subtitle: 'Priority check-in & personalized stay planning',
      },
      {
        id: 'concierge',
        icon: 'users',
        title: 'Direct Host Support',
        subtitle: 'Instant WhatsApp & phone desk response',
      },
    ],
    stays_section: {
      eyebrow: 'Accommodations',
      headline: `Curated Stays at ${resortName}`,
      description:
        'Explore our room categories, capacities, and amenities designed for families, couples, and private groups.',
      all_filter_label: 'All Stays',
      wings: [],
    },
    events_section: {
      eyebrow: 'Gatherings & Retreats',
      headline: `Host Memorable Gatherings at ${resortName}`,
      description: 'Flexible event spaces and private wings tailored for your group.',
      tabs: [
        {
          id: 'wedding',
          tab_label: 'Celebrations & Events',
          pill_text: 'Private Buyouts & Gatherings',
          headline: 'Bespoke Celebrations Surrounded by Nature',
          description:
            'Celebrate milestone birthdays, intimate weddings, and family reunions with dedicated lawn and dining spaces.',
          layout_type: 'bullets',
          features: [
            {
              id: 'ev1',
              title: 'Exclusive Property Access',
              description: 'Reserve multiple room categories together for complete guest privacy.',
            },
            {
              id: 'ev2',
              title: 'Custom Catering & Menus',
              description: 'Tailored multi-course dining and live counter setups from our kitchen.',
            },
          ],
          cta_label: 'Inquire for Event Dates',
          purpose_value: 'Private Celebration / Event',
          image_url:
            'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=80',
          image_overlay_title: 'Dedicated Hospitality',
          image_overlay_text: 'Custom setups coordinated directly with our resort desk.',
        },
        {
          id: 'corporate',
          tab_label: 'Corporate Offsites',
          pill_text: 'Team Retreats & Offsites',
          headline: 'Productive Strategy Sessions & Team Bonding',
          description:
            'Step away from the city for focused team workshops, dining, and outdoor recreation.',
          layout_type: 'bullets',
          features: [
            {
              id: 'co1',
              title: 'Comfortable Group Lodging',
              description: 'Room categories suited for leadership and team members.',
            },
            {
              id: 'co2',
              title: 'All-Inclusive Meal Plans',
              description: 'Breakfast, lunch, high tea, and dinner packages arranged on request.',
            },
          ],
          cta_label: 'Request Offsite Proposal',
          purpose_value: 'Corporate Offsite',
          image_url:
            'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1000&q=80',
          image_overlay_title: 'Team-Friendly Infrastructure',
          image_overlay_text: 'High-speed Wi-Fi, curated dining, and recreational amenities.',
        },
        {
          id: 'wellness',
          tab_label: 'Wellness Retreats',
          pill_text: 'Restorative Stays',
          headline: 'Slow Down and Reconnect in Peaceful Surroundings',
          description: 'Designed for mindfulness workshops, family rest, and nature escapes.',
          layout_type: 'bullets',
          features: [
            {
              id: 'we1',
              title: 'Calm Natural Setting',
              description: 'Quiet mornings surrounded by greenery and open spaces.',
            },
          ],
          cta_label: 'Inquire for Retreat',
          purpose_value: 'Wellness & Relaxation',
          image_url:
            'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=1000&q=80',
          image_overlay_title: 'Tailored Retreats',
          image_overlay_text: 'Custom meal preferences and quiet room blocks available.',
        },
      ],
      blueprint_eyebrow: 'Property Layout',
      blueprint_headline: 'Explore Property Zones',
      blueprint_helper: 'Tap any zone below to view details',
      zones: [
        {
          id: 'zone_1',
          zone_number: 'Zone 01',
          title: 'Main Accommodations',
          summary: 'Private rooms & suites',
          detail_title: 'Zone 01 — Accommodations',
          detail_description: 'Well-appointed rooms and suites with modern comforts.',
          is_highlighted: true,
        },
        {
          id: 'zone_2',
          zone_number: 'Zone 02',
          title: 'Dining & Kitchen',
          summary: 'Fresh local & multi-cuisine dining',
          detail_title: 'Zone 02 — Dining',
          detail_description: 'In-house dining serving freshly prepared meals and meal plans.',
        },
        {
          id: 'zone_3',
          zone_number: 'Zone 03',
          title: 'Leisure & Outdoors',
          summary: 'Pool, lawns & recreation',
          detail_title: 'Zone 03 — Leisure',
          detail_description: 'Outdoor spaces designed for relaxation and group activities.',
        },
      ],
    },
    experiences_section: {
      eyebrow: 'Dining & Experiences',
      headline: `Experiences at ${resortName}`,
      lakefront_badge: 'In-House Dining',
      lakefront_eyebrow: 'Culinary Hospitality',
      lakefront_headline: 'Freshly Prepared Meals & Curated Menus.',
      lakefront_description:
        'Enjoy home-style regional specialties and multi-cuisine favorites prepared fresh to order by our kitchen team.',
      lakefront_image_url:
        'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80',
      lakefront_highlights: [
        { title: 'Flexible Meal Plans', subtitle: 'EP, CP, MAP & AP options' },
        { title: 'Freshly Cooked', subtitle: 'Local & multi-cuisine specialties' },
      ],
      cards: [
        {
          id: 'exp1',
          icon: 'pool',
          title: 'Pool & Relaxation',
          description: 'Unwind by the poolside and enjoy serene outdoor lounging.',
          bullets: ['Outdoor Swimming Area', 'Relaxed Sun Loungers'],
        },
        {
          id: 'exp2',
          icon: 'sports',
          title: 'Games & Recreation',
          description: 'Fun indoor and outdoor activities for families and groups.',
          tags: ['Indoor Games', 'Lawn Activities', 'Music & Bonfire'],
        },
        {
          id: 'exp3',
          icon: 'adventure',
          title: 'Local Sightseeing',
          description: 'Convenient base to explore nearby attractions and nature trails.',
          distance_items: [{ label: 'Nearby Scenic Spots', distance: 'Short drive' }],
        },
      ],
      landmark_badge: 'Special Highlight',
      landmark_title: `${resortName} Signature Experience`,
      landmark_description: 'Curated hospitality experiences tailored for your stay.',
      landmark_tag: '✦ Direct Concierge',
      show_gallery_section: true,
      show_activities_section: true,
      show_reviews_section: true,
    },
    connectivity_section: {
      eyebrow: 'Plan Your Arrival',
      headline: `Visit ${resortName}`,
      description: addressLine,
      road_title: 'By Road',
      road_subtitle: 'Convenient highway access & on-site parking',
      road_items: [
        {
          title: 'Direct Drive Access',
          subtitle: 'Easy private vehicle arrival with parking',
          time_badge: 'On-Site Parking',
        },
      ],
      rail_title: 'By Rail / Transit',
      rail_subtitle: 'Local pickup coordination available on request',
      rail_stations: [
        { distance: 'Nearby', station: 'Main Transit Hub', drive_time: 'Transfer on request' },
      ],
      show_google_map: true,
    },
    inquiry_section: {
      eyebrow: 'Direct Resort Desk • Zero Aggregator Fees',
      headline: `Inquire or Plan Your Stay at ${resortName}`,
      description:
        'Select your dates, group size, and preferred room category to message our resort desk directly on WhatsApp or customize meals & activities.',
      purposes: [
        { label: '🌴 Family / Leisure Stay', value: 'Family / Leisure Stay' },
        { label: '🎉 Private Celebration', value: 'Private Celebration / Event' },
        { label: '💼 Corporate Offsite', value: 'Corporate Offsite' },
        { label: '🧘 Wellness Getaway', value: 'Wellness & Relaxation' },
      ],
      stay_options: [{ label: 'Best Available Room / Villa', value: 'Best Available Room / Villa' }],
      slider_min: 2,
      slider_max: 60,
      slider_default: 4,
      slider_labels: ['2 Pax', '10 Pax', '30 Pax', '60+ Pax'],
      pets_label: '🐾 Traveling with Pets (Request confirmation)',
      wheelchair_label: '♿ Accessibility Assistance Needed',
      whatsapp_intro: `Hello ${resortName} Team! 🌴\nI would like to check availability & packages:`,
      show_meal_plans: false,
      show_timeline_cta: false,
      timeline_cta_label: 'Add Meals & Activities (Step-by-Step) →',
    },
    footer: {
      brand_title: resortName,
      brand_subtitle: 'Boutique Hospitality',
      address_line: addressLine,
      quick_links_title: 'Quick Navigation',
      quick_links: [
        { label: 'Accommodations', href: '#stays' },
        { label: 'Amenities & Dining', href: '#amenities' },
        { label: 'Photo Gallery', href: '#gallery' },
        { label: 'WhatsApp Inquiry', href: '#inquiry-builder' },
      ],
      highlights_title: 'Guest Highlights',
      highlights: [
        'Best Direct Tariff Guarantee',
        'Custom Meal Plans & In-House Dining',
        'Direct WhatsApp Concierge Support',
      ],
      copyright_text: `© ${new Date().getFullYear()} ${resortName}. All rights reserved.`,
      tagline_right: 'Direct Resort Portal',
    },
  };
}

export function getZonedAgroDefaultCms(tenant: Tenant): HomepageCmsConfig {
  const neutral = getNeutralDefaultCms(tenant);
  return {
    ...neutral,
    template_id: 'tropical_agro_events',
    section_visibility: {
      intent_router: true,
      trust_strip: true,
      stays_matrix_view: true,
      events_hub: true,
      spatial_blueprint: true,
      dine_play_explore: true,
      cultural_landmark: true,
      connectivity: true,
      gallery: true,
      activities: true,
      reviews: true,
      inquiry_builder: true,
    },
    theme: {
      sahyadri_dark: '#1B4332',
      sahyadri: '#2D6A4F',
      terracotta: '#C85A32',
      sand: '#FAF8F5',
      lagoon: '#0D9488',
    },
  };
}

export function isRaigadTenant(tenant: Tenant): boolean {
  return (
    Boolean(tenant.subdomain?.toLowerCase().includes('raigad')) ||
    Boolean(tenant.name?.toLowerCase().includes('raigad tropical'))
  );
}

export function getRaigadTropicalDefaultCms(tenantName = 'Raigad Tropical'): HomepageCmsConfig {
  return {
    template_id: 'tropical_agro_events',
    booking_mode: 'whatsapp_enquiry',
    stays_source: 'inventory_sync',
    section_visibility: {
      intent_router: true,
      trust_strip: true,
      stays_matrix_view: true,
      events_hub: true,
      spatial_blueprint: true,
      dine_play_explore: true,
      cultural_landmark: true,
      connectivity: true,
      gallery: false,
      activities: false,
      reviews: false,
      inquiry_builder: true,
      contact_section: true,
    },
    category_enrichments: {},
    custom_sections: [],
    seo: {
      title: `${tenantName || 'Raigad Tropical'} — Agro Tourism Resort, Kolad`,
      description:
        'Private pool villas, interconnected family rooms, 250-guest destination weddings & corporate retreats in Kolad, Raigad.',
      keywords: 'Raigad Tropical, Kolad resort, Pali Wakan resort, private pool villa Kolad, destination wedding Raigad',
      og_image_url:
        'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1600&q=80',
    },
    contact_section: {
      eyebrow: 'Visit & Direct Desks',
      headline: `Contact ${tenantName || 'Raigad Tropical'}`,
      description: 'Reach our Front Desk, Restaurant & Dining team, or open directions on Google Maps.',
    },
    theme: {
      sahyadri_dark: '#1B4332',
      sahyadri: '#2D6A4F',
      terracotta: '#C85A32',
      sand: '#FAF8F5',
      lagoon: '#0D9488',
    },
    brand: {
      display_name: tenantName || 'Raigad Tropical',
      location_subtitle: 'Kolad • Sahyadris',
      show_guest_portal_btn: false,
      cta_label: 'Book / Inquire',
      nav_links: [
        { id: 'stays', label: 'Stays & Zoning', href: '#stays' },
        { id: 'events', label: 'Events & Weddings', href: '#events' },
        { id: 'experiences', label: 'Experiences & Dining', href: '#experiences' },
        { id: 'connectivity', label: 'Connectivity', href: '#connectivity' },
      ],
    },
    hero: {
      location_pill: 'Pali–Wakan, Kolad • Mumbai–Goa Highway (NH-66)',
      headline: 'Where the Sahyadris Meet Tropical Calm.',
      subheadline:
        'A private agro-retreat in Kolad for family staycations, corporate offsites, and 250-guest destination weddings—just 2.5 hours from South Mumbai via Atal Setu.',
      background_image_url:
        'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=2000&q=80',
      intent_eyebrow: 'Tailor Your Experience',
      intent_heading: 'I am planning a...',
      intents: [
        {
          id: 'stay',
          label: 'Weekend Stay',
          icon: 'home',
          target_section: 'stays',
          purpose_value: 'Family / Leisure Stay',
          default_guests: 12,
          default_stay: 'The Cozy House Villa (Up to 12 Pax)',
        },
        {
          id: 'wedding',
          label: 'Destination Wedding',
          icon: 'heart',
          target_section: 'events',
          event_tab: 'wedding',
          purpose_value: 'Destination Wedding (200-250 Guests)',
          default_guests: 200,
          default_stay: 'Full Resort Buyout (All Rooms + Event Lawn + Terrace)',
        },
        {
          id: 'corporate',
          label: 'Corporate Offsite',
          icon: 'briefcase',
          target_section: 'events',
          event_tab: 'corporate',
          purpose_value: 'Corporate Offsite & Conference',
          default_guests: 45,
          default_stay: 'Group Dormitory + Full Property Package',
        },
        {
          id: 'wellness',
          label: 'Yoga & Wellness',
          icon: 'sun',
          target_section: 'events',
          event_tab: 'wellness',
          purpose_value: 'Yoga & Wellness Retreat Week',
          default_guests: 24,
          default_stay: 'Standard Interconnected Rooms (6 Rooms - 4 Pax Each)',
        },
      ],
    },
    trust_strip: [
      {
        id: 'drive',
        icon: 'clock',
        title: '2.5 Hrs from South Mumbai',
        subtitle: 'Via Atal Setu • 1.5 Hrs from Panvel',
      },
      {
        id: 'wheelchair',
        icon: 'shield',
        title: '100% Wheelchair-Friendly',
        subtitle: 'Accessible paths & ample private parking',
      },
      {
        id: 'pets',
        icon: 'smile',
        title: 'Pet-Friendly Stays',
        subtitle: 'Furry friends welcome with prior confirmation',
      },
      {
        id: 'lawn',
        icon: 'users',
        title: 'Up to 250-Guest Lawn',
        subtitle: 'Plus Terrace Party Deck & Conference Hall',
      },
    ],
    stays_section: {
      eyebrow: 'Thoughtfully Zoned Accommodations',
      headline: 'Private Wings & Villas Built for Every Group Dynamic.',
      description:
        'Whether you are hosting an all-ladies weekend in interconnected rooms, separating Bride and Groom sides, or zoning executives from teams—our property is architecturally planned for comfort and privacy.',
      all_filter_label: 'All Stays (76+ Pax Total)',
      wings: [
        {
          id: 'cozy-house',
          filter_key: 'villa',
          filter_label: 'The Cozy House Villa (12 Pax)',
          title: 'The Cozy House',
          badge_primary: 'Signature Private Villa',
          badge_secondary: 'Up to 12 Pax',
          capacity_badge: '1 Exclusive Villa',
          subtitle: 'Your own private resort within the resort.',
          description:
            "Set in a secluded private compound, The Cozy House features its own private swimming pool, manicured garden, outdoor gazebo, and a luxury indoor jacuzzi. Ideal for the Bride/Groom's core family, C-Suite corporate leadership, or private group celebrations.",
          image_url:
            'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80',
          fallback_text: 'The Cozy House Private Villa',
          feature_tags: [
            '🏊 Private Pool',
            '🛁 Indoor Jacuzzi',
            '🌿 Private Garden & Gazebo',
            '♿ Wheelchair Friendly',
          ],
          cta_label: 'Inquire for The Cozy House',
          inquiry_value: 'The Cozy House Villa (Up to 12 Pax)',
          matrix_inventory: '1 Private Villa',
          matrix_capacity_per_unit: 'Up to 12 Pax',
          matrix_total_pax: '12 Pax',
          matrix_best_use:
            'Private Pool, Garden, Gazebo, Indoor Jacuzzi • VIPs, Bride/Groom Family, C-Suite',
          is_highlighted: true,
          is_visible: true,
        },
        {
          id: 'deluxe-rooms',
          filter_key: 'deluxe',
          filter_label: 'Deluxe Building (8 Rooms • 40 Pax)',
          title: 'Deluxe Rooms',
          badge_primary: 'Separate Building Wing',
          badge_secondary: '8 Rooms • 5 Pax Each',
          capacity_badge: '40 Pax Total',
          subtitle: 'Dedicated privacy in an independent accommodation block.',
          description:
            'Housed in a separate building away from the main activity zones, our 8 spacious Deluxe Rooms accommodate up to 5 guests each. Designed so wedding hosts can house one side of the family separately, or corporates can give managerial staff a quiet wing.',
          image_url:
            'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
          fallback_text: 'Deluxe Rooms Separate Wing',
          feature_tags: [
            '🏢 Separate Building',
            '👨‍👩‍👧‍👦 Up to 5 Pax / Room',
            '💒 Ideal for Wedding Side B',
          ],
          cta_label: 'Check Deluxe Building Availability',
          inquiry_value: 'Deluxe Rooms (8 Rooms - 5 Pax Each)',
          matrix_inventory: '8 Rooms (Separate Bldg)',
          matrix_capacity_per_unit: 'Up to 5 Pax',
          matrix_total_pax: '40 Pax',
          matrix_best_use:
            'Independent building wing • Wedding Side B, Managerial Staff, Extended Families',
          is_highlighted: false,
          is_visible: true,
        },
        {
          id: 'standard-rooms',
          filter_key: 'standard',
          filter_label: 'Interconnected Standard (6 Rooms • 24 Pax)',
          title: 'Standard Rooms',
          badge_primary: 'Interconnected Option',
          badge_secondary: '6 Rooms • 4 Pax Each',
          capacity_badge: '24 Pax Total',
          subtitle: 'Safe, connected, and steps away from the pool & tropical trees.',
          description:
            'Surrounded by lush tropical greenery, our 6 Standard Rooms host 4 guests each. Rooms can be interconnected from the inside—offering unmatched safety and togetherness for all-ladies getaways, parents with kids, and close family staycations.',
          image_url:
            'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
          fallback_text: 'Standard Interconnected Rooms',
          feature_tags: [
            '🚪 Interconnecting Doors',
            '👩 Safe for Ladies Trips',
            '🌴 Garden & Pool Proximity',
          ],
          cta_label: 'Check Standard Rooms Availability',
          inquiry_value: 'Standard Interconnected Rooms (6 Rooms - 4 Pax Each)',
          matrix_inventory: '6 Rooms',
          matrix_capacity_per_unit: 'Up to 4 Pax',
          matrix_total_pax: '24 Pax',
          matrix_best_use:
            'Interconnecting doors • Safe for all-ladies trips, nuclear families, near main pool',
          is_highlighted: false,
          is_visible: true,
        },
        {
          id: 'group-dormitory',
          filter_key: 'dorm',
          filter_label: 'Group Dormitory',
          title: 'Group Dormitory',
          badge_primary: 'Corporate & Group Lodging',
          badge_secondary: 'Flexible Group Capacity',
          capacity_badge: 'Offsites & Crews',
          subtitle: 'Built for camaraderie, large corporate teams & event crews.',
          description:
            'Keep your entire group on the same property without logistical headaches. Our spacious dormitory pairs seamlessly with our Conference Room and Sports Turf for large corporate outbounds, youth groups, or wedding support teams.',
          image_url:
            'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80',
          fallback_text: 'Group Dormitory Hall',
          feature_tags: [
            '💼 Corporate Team Offsites',
            '🏏 Direct Turf & Pool Access',
            '💰 High-Value Group Tariffs',
          ],
          cta_label: 'Request Group Dormitory Quote',
          inquiry_value: 'Group Dormitory + Full Property Package',
          matrix_inventory: 'Dedicated Hall',
          matrix_capacity_per_unit: 'Group Flexible',
          matrix_total_pax: 'Large Groups',
          matrix_best_use:
            'Corporate teams, youth groups, wedding logistics & support crew',
          is_highlighted: false,
          is_visible: true,
        },
      ],
    },
    events_section: {
      eyebrow: 'Celebrations, Retreats & Outbounds',
      headline: 'Designed for Seamless Multi-Day Gatherings.',
      description:
        'Distinct event zones, role-based room wings, and zero overlap—whether you are hosting 250 wedding guests, a corporate town hall, or a 7-day mountain yoga retreat.',
      tabs: [
        {
          id: 'wedding',
          tab_label: '💒 Destination Weddings (200–250 Pax)',
          pill_text: 'Full Resort Buyout Available • 200–250 Guests',
          headline: 'One Resort. Five Distinct Venues. Zero Overlap.',
          description:
            'Give every wedding ceremony its own fresh backdrop without moving guests across different properties. Host a sun-kissed Haldi beside the pool loungers, an intimate Mehndi in the tropical garden, a high-energy Sangeet & Cocktail Dance Night on the elevated terrace overlooking the lawn, and your grand Wedding & Reception on our sprawling 250-guest main lawn.',
          layout_type: 'grid',
          features: [
            {
              id: 'w1',
              eyebrow: 'Poolside & Garden',
              title: 'Haldi & Mehndi Ceremonies',
              description: 'Surrounded by tropical palms & pool deck loungers.',
            },
            {
              id: 'w2',
              eyebrow: 'Elevated Terrace Deck',
              title: 'Cocktail & Sangeet Dance Night',
              description: 'Panoramic views overlooking the lit pool & event lawn.',
            },
            {
              id: 'w3',
              eyebrow: 'Main Event Lawn',
              title: '200–250 Guest Mandap & Reception',
              description: 'Right next to the pool with Sahyadri mountain backdrops.',
            },
            {
              id: 'w4',
              eyebrow: 'Family Privacy Zoning',
              title: 'Separate Bride & Groom Wings',
              description:
                "House Bride's side in the 8-room Deluxe Building & Groom's family in The Cozy House + Standard Wing.",
              highlight: true,
            },
          ],
          cta_label: 'Request Wedding Dates & Buyout Quote',
          purpose_value: 'Destination Wedding (200-250 Guests)',
          image_url:
            'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=80',
          image_overlay_title: 'Bride & Groom Zoning Advantage',
          image_overlay_text:
            'Separate accommodation buildings ensure both families enjoy private dressing, prep, and relaxation spaces.',
        },
        {
          id: 'corporate',
          tab_label: '💼 Corporate Offsites & Conferences',
          pill_text: '2.5 Hrs from Mumbai • 1.5 Hrs from Panvel',
          headline: 'Strategy by Day. Turf & Terrace by Night.',
          description:
            'Eliminate travel fatigue and boost team alignment. Conduct productive town halls in our dedicated Conference Room, energize teams with floodlit matches on our Cricket Turf, and host evening awards on the Terrace Party Area.',
          layout_type: 'zoning_rows',
          zoning_heading: 'Role-Based Accommodation Zoning',
          features: [
            {
              id: 'c1',
              title: 'C-Suite & Executive Leadership',
              description: 'The Cozy House (Private Pool & Jacuzzi)',
              highlight: true,
            },
            {
              id: 'c2',
              title: 'Managers & Department Heads',
              description: 'Separate 8-Room Deluxe Building',
            },
            {
              id: 'c3',
              title: 'Associates & Large Project Teams',
              description: 'Standard Rooms & Group Dormitory',
            },
          ],
          cta_label: 'Request Corporate Offsite Proposal',
          purpose_value: 'Corporate Offsite & Conference',
          image_url:
            'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1000&q=80',
          image_overlay_title: 'Complete Offsite Infrastructure',
          image_overlay_text:
            'Conference Room + Cricket Turf + Volleyball + Terrace Party Deck + Lakefront Dining.',
        },
        {
          id: 'wellness',
          tab_label: '🧘 Yoga & Wellness Weeks',
          pill_text: '5 to 7-Day Holistic Retreats • Sahyadri Foothills',
          headline: 'Breathe Deep Amidst Quiet Mountains & Lakefront Greens.',
          description:
            'Framed by tranquil Sahyadri hills, lush tropical trees, and a serene private lake, Raigad Tropical is an ideal sanctuary for yoga instructors, wellness coaches, and mindfulness groups planning week-long retreats.',
          layout_type: 'bullets',
          features: [
            {
              id: 'y1',
              title: 'Sunrise Lawn & Terrace Sessions',
              description:
                'Open-air green lawn and elevated terrace for morning pranayama and sunset meditation.',
            },
            {
              id: 'y2',
              title: 'Lakefront Sattvic & Farm-Fresh Meals',
              description:
                'Custom vegetarian and organic produce menus from our lake-view restaurant.',
            },
            {
              id: 'y3',
              title: 'Safe, Interconnected Accommodation',
              description:
                'Interconnecting Standard Rooms ideal for solo female retreat participants.',
            },
          ],
          cta_label: 'Inquire for Retreat Hosting',
          purpose_value: 'Yoga & Wellness Retreat Week',
          image_url:
            'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=1000&q=80',
          image_overlay_title: 'Surrounded by Nature',
          image_overlay_text:
            'Peaceful mountain views, tropical canopy, and waterfall trails just 2 km away.',
        },
      ],
      blueprint_eyebrow: 'Interactive Spatial Blueprint',
      blueprint_headline: 'Explore How the Property Zones Guests & Events',
      blueprint_helper: 'Tap any zone below to see capacity & access details',
      zones: [
        {
          id: 'cozy',
          zone_number: 'Zone 01',
          title: 'The Cozy House',
          summary: '12 Pax • Private Pool & Jacuzzi',
          detail_title: 'Zone 01 — The Cozy House Villa',
          detail_description:
            'Completely walled-off private compound with its own swimming pool, garden, gazebo, and indoor jacuzzi. Ideal for VIPs, Bride/Groom core family, or C-Suite executives.',
          is_highlighted: true,
        },
        {
          id: 'deluxe',
          zone_number: 'Zone 02',
          title: 'Deluxe Building',
          summary: '8 Rooms (40 Pax) • Separate Wing',
          detail_title: 'Zone 02 — Deluxe Building Wing',
          detail_description:
            'Separate independent building housing 8 spacious rooms (up to 5 pax each, 40 pax total). Ideal for separating Wedding Side B or accommodating managerial teams.',
        },
        {
          id: 'standard',
          zone_number: 'Zone 03',
          title: 'Standard Wing',
          summary: '6 Interconnected Rooms (24 Pax)',
          detail_title: 'Zone 03 — Standard Interconnected Wing',
          detail_description:
            '6 tropical-facing rooms (up to 4 pax each, 24 pax total) with interconnecting doors—perfect for safe all-ladies trips and nuclear families.',
        },
        {
          id: 'poollawn',
          zone_number: 'Zone 04',
          title: 'Pool & Event Lawn',
          summary: 'Main Pool, Rain Dance & 250-Pax Lawn',
          detail_title: 'Zone 04 — Main Pool & 250-Guest Lawn',
          detail_description:
            "Massive main swimming pool, kids' splash pool, rain dance area, parallel loungers, and an adjacent event lawn built for 200–250 wedding or party guests.",
        },
        {
          id: 'terrace',
          zone_number: 'Zone 05',
          title: 'Terrace & Conference',
          summary: 'Cocktail Terrace + Meeting Hall',
          detail_title: 'Zone 05 — Terrace Party Deck & Conference Hall',
          detail_description:
            'Elevated terrace overlooking the pool & lawn for evening cocktail/Sangeet nights, paired with a dedicated indoor Conference Room for corporate offsites.',
        },
        {
          id: 'lake',
          zone_number: 'Zone 06',
          title: 'Lakefront Dining',
          summary: 'Restaurant, Farm Beds & Turf',
          detail_title: 'Zone 06 — Lakefront Restaurant & Sports Turf',
          detail_description:
            'In-house restaurant overlooking a private lake lined with upcoming vegetable plantations, plus floodlit Cricket Turf, Volleyball & Badminton courts.',
        },
      ],
    },
    experiences_section: {
      eyebrow: 'Dine, Play & Explore',
      headline: 'Lakefront Farm-to-Table Dining, Sports & Sahyadri Adventures.',
      lakefront_badge: 'In-House Lakefront Restaurant',
      lakefront_eyebrow: 'Farm-to-Table Vision',
      lakefront_headline: 'Dine Overlooking a Serene Lake & Organic Vegetable Plantations.',
      lakefront_description:
        'Guests can order fresh, home-style Konkani specialties and multi-cuisine favorites at our in-house restaurant. Positioned right beside a tranquil private lake lined with our upcoming organic vegetable plantations, every meal celebrates fresh local harvests.',
      lakefront_image_url:
        'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80',
      lakefront_highlights: [
        { title: 'Lakefront Seating', subtitle: 'Breezy water & plantation views' },
        { title: 'Home-Grown Produce', subtitle: 'Lined with upcoming vegetable beds' },
      ],
      cards: [
        {
          id: 'aquatic',
          icon: 'pool',
          title: 'Pool, Kids Splash & Rain Dance',
          description:
            "Dive into our huge main swimming pool featuring a safe, dedicated kids' pool area, an energetic rain dance arena, and parallel wooden loungers shaded by tropical trees.",
          bullets: [
            'Parallel Poolside Sun Loungers',
            "Dedicated Kids' Shallow Splash Pool",
            'High-Energy Rain Dance Arena',
          ],
        },
        {
          id: 'sports',
          icon: 'sports',
          title: 'Cricket Turf & Indoor Games',
          description:
            'Built for family tournaments and corporate team-building sessions with both outdoor sports courts and a shaded indoor games lounge.',
          tags: [
            '🏏 Cricket Turf',
            '🏐 Volleyball',
            '🏸 Badminton',
            '🏓 Table Tennis',
            '⚽ Foosball',
            '♟️ Chess & Carrom',
          ],
        },
        {
          id: 'adventures',
          icon: 'adventure',
          title: 'Waterfalls & River Rafting',
          description: "Use Raigad Tropical as your luxury basecamp for Kolad's top outdoor adventures:",
          distance_items: [
            { label: 'Monsoon Trekking & Waterfalls', distance: '2 km away' },
            { label: 'Kolad White-Water Rafting', distance: '15 km away' },
          ],
        },
      ],
      landmark_badge: 'Upcoming Cultural Landmark • Opening Soon',
      landmark_title: 'Chhatrapati Shivaji Maharaj Museum',
      landmark_description:
        'A dedicated on-property museum chronicling the inspiring life, Swarajya vision, and Raigad heritage of Chhatrapati Shivaji Maharaj is currently in the making and will soon open to resort guests and the public.',
      landmark_tag: '🏛️ Heritage In The Making',
      show_gallery_section: false,
      show_activities_section: false,
      show_reviews_section: false,
    },
    connectivity_section: {
      eyebrow: 'Effortless Highway & Rail Access',
      headline: 'Right Off the Mumbai–Goa Highway (NH-66).',
      description:
        'Located in the scenic Pali–Wakan area of Kolad, offering seamless connectivity via Atal Setu and three nearby railway stations.',
      road_title: 'By Road (Atal Setu & NH-66)',
      road_subtitle: 'Ample private on-site parking available',
      road_items: [
        {
          title: 'From South Mumbai',
          subtitle: 'Smooth signal-free drive via Atal Setu (MTHL)',
          time_badge: '2.5 Hrs',
        },
        {
          title: 'From Panvel / Navi Mumbai',
          subtitle: 'Direct highway connectivity via NH-66',
          time_badge: '1.5 Hrs',
        },
      ],
      rail_title: 'By Train (Three Nearby Stations)',
      rail_subtitle: 'Easy local cab/auto transfers to Pali-Wakan',
      rail_stations: [
        { distance: '6 km', station: 'Kolad Station', drive_time: '~10 mins drive' },
        { distance: '8 km', station: 'Roha Station', drive_time: '~15 mins drive' },
        { distance: '11 km', station: 'Nagothane Station', drive_time: '~20 mins drive' },
      ],
      show_google_map: false,
    },
    inquiry_section: {
      eyebrow: 'Direct Resort Desk • Zero Aggregator Fees',
      headline: 'Build Your Custom Stay or Event Inquiry.',
      description:
        'Configure your group size, preferred wing, and special requirements below to generate an instant WhatsApp booking summary or request a callback.',
      purposes: [
        { label: '🌴 Family / Leisure Stay', value: 'Family / Leisure Stay' },
        { label: '💒 Destination Wedding', value: 'Destination Wedding (200-250 Guests)' },
        { label: '💼 Corporate Offsite', value: 'Corporate Offsite & Conference' },
        { label: '🧘 Wellness / Day Picnic', value: 'Yoga & Wellness Retreat Week' },
      ],
      stay_options: [
        {
          label: 'The Cozy House Villa (Private Pool & Jacuzzi - 12 Pax)',
          value: 'The Cozy House Villa (Up to 12 Pax)',
        },
        {
          label: 'Deluxe Rooms Wing (8 Rooms - Up to 40 Pax)',
          value: 'Deluxe Rooms (8 Rooms - 5 Pax Each)',
        },
        {
          label: 'Standard Interconnected Rooms (6 Rooms - Up to 24 Pax)',
          value: 'Standard Interconnected Rooms (6 Rooms - 4 Pax Each)',
        },
        {
          label: 'Group Dormitory / Multi-Wing Combination',
          value: 'Group Dormitory + Full Property Package',
        },
        {
          label: 'Full Resort Buyout (All Stays + Event Lawn + Terrace)',
          value: 'Full Resort Buyout (All Rooms + Event Lawn + Terrace)',
        },
      ],
      slider_min: 2,
      slider_max: 250,
      slider_default: 12,
      slider_labels: [
        '2 Pax (Couple)',
        '12 Pax (Villa)',
        '75 Pax (All Rooms)',
        '250 Pax (Full Lawn Event)',
      ],
      pets_label: '🐾 Traveling with Pets (Request confirmation)',
      wheelchair_label: '♿ Wheelchair-Accessible Room Needed',
      whatsapp_intro: 'Hello Raigad Tropical Team! I would like to check availability & packages:',
      show_meal_plans: false,
      show_timeline_cta: false,
      timeline_cta_label: 'Add Meals & Activities (Step-by-Step) →',
    },
    footer: {
      brand_title: tenantName || 'Raigad Tropical',
      brand_subtitle: 'Agro Tourism Resort • Kolad',
      address_line:
        'Pali–Wakan Area, Right off Mumbai–Goa Highway (NH-66), Kolad, District Raigad, Maharashtra.',
      quick_links_title: 'Quick Navigation',
      quick_links: [
        { label: 'The Cozy House Villa & Zoned Stays', href: '#stays' },
        { label: '250-Guest Destination Weddings', href: '#events' },
        { label: 'Corporate Offsites & Conference Hall', href: '#events' },
        { label: 'Lakefront Restaurant & Sports Turf', href: '#experiences' },
      ],
      highlights_title: 'Guest Highlights',
      highlights: [
        '2.5 Hrs from South Mumbai via Atal Setu',
        '100% Wheelchair-Friendly & Private Parking',
        'Pet-Friendly (With Prior Confirmation)',
        'Chhatrapati Shivaji Maharaj Museum (Coming Soon)',
      ],
      copyright_text: `© ${new Date().getFullYear()} ${tenantName || 'Raigad Tropical'} Agro Tourism Resort, Kolad. All rights reserved.`,
      tagline_right: 'Direct Resort Hospitality Portal',
    },
  };
}

export function resolveHomepageCmsConfig(tenant: Tenant): HomepageCmsConfig {
  const rawSettings = (tenant.settings || {}) as Record<string, unknown>;
  const savedCms = (rawSettings.homepage_cms || {}) as Partial<HomepageCmsConfig>;

  const isRaigad = isRaigadTenant(tenant);

  const resolvedTemplate: HomepageTemplateId =
    savedCms.template_id || (isRaigad ? 'tropical_agro_events' : 'classic_boutique');

  const defaults =
    resolvedTemplate === 'tropical_agro_events'
      ? isRaigad
        ? getRaigadTropicalDefaultCms(tenant.name || 'Raigad Tropical')
        : getZonedAgroDefaultCms(tenant)
      : {
          ...getNeutralDefaultCms(tenant),
          template_id: resolvedTemplate,
        };

  const legacyAddress = rawSettings.address
    ? formatAddress(rawSettings.address, defaults.footer.address_line)
    : defaults.footer.address_line;

  return {
    template_id: resolvedTemplate,
    booking_mode: savedCms.booking_mode || defaults.booking_mode,
    stays_source: savedCms.stays_source || defaults.stays_source,
    section_visibility: {
      ...defaults.section_visibility,
      ...(savedCms.section_visibility || {}),
      contact_section: savedCms.section_visibility?.contact_section ?? true,
    },
    category_enrichments: savedCms.category_enrichments || defaults.category_enrichments,
    custom_sections: Array.isArray(savedCms.custom_sections)
      ? savedCms.custom_sections
      : defaults.custom_sections,
    seo: {
      ...defaults.seo,
      ...(savedCms.seo || {}),
    },
    contact_section: {
      ...defaults.contact_section,
      ...(savedCms.contact_section || {}),
    },
    theme: {
      ...defaults.theme,
      ...(savedCms.theme || {}),
    },
    brand: {
      ...defaults.brand,
      display_name: savedCms.brand?.display_name || tenant.name || defaults.brand.display_name,
      ...(savedCms.brand || {}),
      nav_links:
        Array.isArray(savedCms.brand?.nav_links) && savedCms.brand.nav_links.length > 0
          ? savedCms.brand.nav_links
          : defaults.brand.nav_links,
    },
    hero: {
      ...defaults.hero,
      ...(savedCms.hero || {}),
      intents:
        Array.isArray(savedCms.hero?.intents) && savedCms.hero.intents.length > 0
          ? savedCms.hero.intents
          : defaults.hero.intents,
    },
    trust_strip:
      Array.isArray(savedCms.trust_strip) && savedCms.trust_strip.length > 0
        ? savedCms.trust_strip
        : defaults.trust_strip,
    stays_section: {
      ...defaults.stays_section,
      ...(savedCms.stays_section || {}),
      wings:
        Array.isArray(savedCms.stays_section?.wings) && savedCms.stays_section.wings.length > 0
          ? savedCms.stays_section.wings
          : defaults.stays_section.wings,
    },
    events_section: {
      ...defaults.events_section,
      ...(savedCms.events_section || {}),
      tabs:
        Array.isArray(savedCms.events_section?.tabs) && savedCms.events_section.tabs.length > 0
          ? savedCms.events_section.tabs
          : defaults.events_section.tabs,
      zones:
        Array.isArray(savedCms.events_section?.zones) && savedCms.events_section.zones.length > 0
          ? savedCms.events_section.zones
          : defaults.events_section.zones,
    },
    experiences_section: {
      ...defaults.experiences_section,
      ...(savedCms.experiences_section || {}),
      lakefront_highlights:
        Array.isArray(savedCms.experiences_section?.lakefront_highlights) &&
        savedCms.experiences_section.lakefront_highlights.length > 0
          ? savedCms.experiences_section.lakefront_highlights
          : defaults.experiences_section.lakefront_highlights,
      cards:
        Array.isArray(savedCms.experiences_section?.cards) &&
        savedCms.experiences_section.cards.length > 0
          ? savedCms.experiences_section.cards
          : defaults.experiences_section.cards,
    },
    connectivity_section: {
      ...defaults.connectivity_section,
      ...(savedCms.connectivity_section || {}),
      road_items:
        Array.isArray(savedCms.connectivity_section?.road_items) &&
        savedCms.connectivity_section.road_items.length > 0
          ? savedCms.connectivity_section.road_items
          : defaults.connectivity_section.road_items,
      rail_stations:
        Array.isArray(savedCms.connectivity_section?.rail_stations) &&
        savedCms.connectivity_section.rail_stations.length > 0
          ? savedCms.connectivity_section.rail_stations
          : defaults.connectivity_section.rail_stations,
    },
    inquiry_section: {
      ...defaults.inquiry_section,
      ...(savedCms.inquiry_section || {}),
      show_meal_plans: savedCms.inquiry_section?.show_meal_plans ?? false,
      purposes:
        Array.isArray(savedCms.inquiry_section?.purposes) &&
        savedCms.inquiry_section.purposes.length > 0
          ? savedCms.inquiry_section.purposes
          : defaults.inquiry_section.purposes,
      stay_options:
        Array.isArray(savedCms.inquiry_section?.stay_options) &&
        savedCms.inquiry_section.stay_options.length > 0
          ? savedCms.inquiry_section.stay_options
          : defaults.inquiry_section.stay_options,
      slider_labels:
        Array.isArray(savedCms.inquiry_section?.slider_labels) &&
        savedCms.inquiry_section.slider_labels.length > 0
          ? savedCms.inquiry_section.slider_labels
          : defaults.inquiry_section.slider_labels,
    },
    footer: {
      ...defaults.footer,
      address_line: savedCms.footer?.address_line || legacyAddress,
      ...(savedCms.footer || {}),
      quick_links:
        Array.isArray(savedCms.footer?.quick_links) && savedCms.footer.quick_links.length > 0
          ? savedCms.footer.quick_links
          : defaults.footer.quick_links,
      highlights:
        Array.isArray(savedCms.footer?.highlights) && savedCms.footer.highlights.length > 0
          ? savedCms.footer.highlights
          : defaults.footer.highlights,
    },
  };
}

/**
 * Builds Stay Wings dynamically from /inventory room_categories & rooms (Single Source of Truth),
 * excluding maintenance/blocked rooms from active availability counts,
 * merged with optional CMS marketing enrichments (badges, zoning notes, photos).
 */
export function buildInventoryBackedStayWings(
  categories: RoomCategory[],
  rooms: Room[],
  cms: HomepageCmsConfig
): { wings: CmsStayWing[]; totalResortPax: number; totalUnits: number } {
  // Fallback to CMS preview wings only when /inventory has no categories or rooms yet
  if (categories.length === 0 && rooms.length === 0) {
    const fallbackWings = cms.stays_section.wings.filter((w) => w.is_visible !== false);
    return {
      wings: fallbackWings,
      totalResortPax: 0,
      totalUnits: fallbackWings.length,
    };
  }

  const wings: CmsStayWing[] = [];
  const usedRoomIds = new Set<string>();
  let totalResortPax = 0;
  let totalUnits = 0;

  categories.forEach((cat, idx) => {
    const catRooms = rooms.filter(
      (r) => r.category_id === cat.id || r.room_type?.toLowerCase() === cat.name.toLowerCase()
    );
    catRooms.forEach((r) => usedRoomIds.add(r.id));

    const activeRooms = catRooms.filter(
      (r) => r.status !== 'maintenance' && r.status !== 'blocked'
    );
    const totalRoomCount = catRooms.length;
    const activeRoomCount = activeRooms.length;
    const perUnitPax =
      cat.max_total_guests ||
      cat.max_adults + cat.max_children ||
      (catRooms[0] ? catRooms[0].capacity_adults + catRooms[0].capacity_children : 2);

    const categoryTotalPax =
      totalRoomCount > 0 ? activeRoomCount * perUnitPax : perUnitPax;

    totalResortPax += categoryTotalPax;
    totalUnits += totalRoomCount > 0 ? activeRoomCount : 1;

    const enrich = cms.category_enrichments?.[cat.id];
    if (enrich && enrich.is_visible === false) {
      return;
    }

    const firstRoomImage =
      activeRooms.find((r) => r.images && r.images.length > 0)?.images[0] ||
      catRooms.find((r) => r.images && r.images.length > 0)?.images[0];
    const fallbackImages = [
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80',
    ];

    const amenitiesTags =
      enrich?.feature_tags && enrich.feature_tags.length > 0
        ? enrich.feature_tags
        : cat.amenities && cat.amenities.length > 0
        ? cat.amenities.slice(0, 4).map((a) => `✓ ${a}`)
        : catRooms[0]?.amenities?.slice(0, 4).map((a) => `✓ ${a}`) || [
            `👥 Up to ${perUnitPax} Pax / Unit`,
          ];

    const unitLabel =
      totalRoomCount === 0
        ? 'Category'
        : activeRoomCount === totalRoomCount
        ? `${totalRoomCount} ${totalRoomCount === 1 ? 'Unit' : 'Units'}`
        : `${activeRoomCount} of ${totalRoomCount} Active`;

    const badgeSecondary =
      totalRoomCount > 0 && activeRoomCount === 0
        ? `Under Maintenance (${totalRoomCount} ${totalRoomCount === 1 ? 'Unit' : 'Units'})`
        : `${unitLabel} • ${perUnitPax} Pax${activeRoomCount > 1 ? ' Each' : ''}`;

    wings.push({
      id: cat.id,
      filter_key: cat.id,
      filter_label:
        enrich?.filter_label ||
        `${cat.name} (${totalRoomCount > 0 ? `${activeRoomCount} ${activeRoomCount === 1 ? 'Unit' : 'Units'} • ` : ''}${categoryTotalPax} Pax)`,
      title: cat.name,
      badge_primary: enrich?.badge_primary || (idx === 0 ? 'Featured Category' : 'Accommodation Wing'),
      badge_secondary: enrich?.badge_secondary || badgeSecondary,
      capacity_badge:
        totalRoomCount > 0 && activeRoomCount === 0
          ? 'Maintenance'
          : `${categoryTotalPax} Pax Total`,
      subtitle:
        enrich?.subtitle ||
        `Accommodates up to ${perUnitPax} guests per unit${cat.base_price_inr > 0 ? ` • Starting ₹${Number(cat.base_price_inr).toLocaleString('en-IN')}/night` : ''}.`,
      description:
        cat.description ||
        `Comfortable ${cat.name} units configured in your resort inventory for families and groups.`,
      image_url: enrich?.custom_image_url || firstRoomImage || fallbackImages[idx % fallbackImages.length],
      feature_tags: amenitiesTags,
      cta_label: enrich?.cta_label || `Inquire for ${cat.name}`,
      inquiry_value: `${cat.name} (${unitLabel} - Up to ${categoryTotalPax} Pax)`,
      matrix_inventory: unitLabel,
      matrix_capacity_per_unit: `Up to ${perUnitPax} Pax`,
      matrix_total_pax: `${categoryTotalPax} Pax`,
      matrix_best_use: enrich?.matrix_best_use || cat.description || `Ideal for up to ${categoryTotalPax} guests`,
      indicative_price_inr: Number(cat.base_price_inr) || catRooms[0]?.base_price_inr || undefined,
      is_highlighted: enrich?.is_highlighted ?? idx === 0,
      is_visible: true,
    });
  });

  // Also include any standalone active rooms not matched to a category
  const orphanRooms = rooms.filter(
    (r) => !usedRoomIds.has(r.id) && r.status !== 'maintenance' && r.status !== 'blocked'
  );
  orphanRooms.forEach((room, idx) => {
    const pax = room.capacity_adults + room.capacity_children;
    totalResortPax += pax;
    totalUnits += 1;
    wings.push({
      id: room.id,
      filter_key: room.id,
      filter_label: `${room.name} (${pax} Pax)`,
      title: room.name,
      badge_primary: room.room_type || 'Suite / Villa',
      badge_secondary: `Up to ${pax} Pax`,
      capacity_badge: `${pax} Pax Total`,
      subtitle: `Starting ₹${Number(room.base_price_inr).toLocaleString('en-IN')} / night`,
      description: `${room.room_type} unit accommodating up to ${room.capacity_adults} adults${
        room.capacity_children > 0 ? ` and ${room.capacity_children} children` : ''
      }.`,
      image_url:
        room.images?.[0] ||
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
      feature_tags:
        room.amenities?.slice(0, 4).map((a) => `✓ ${a}`) || ['✓ Private Comfort'],
      cta_label: `Inquire for ${room.name}`,
      inquiry_value: `${room.name} (Up to ${pax} Pax)`,
      matrix_inventory: '1 Unit',
      matrix_capacity_per_unit: `Up to ${pax} Pax`,
      matrix_total_pax: `${pax} Pax`,
      matrix_best_use: room.room_type || 'Private Stay',
      indicative_price_inr: Number(room.base_price_inr) || undefined,
      is_highlighted: idx === 0 && categories.length === 0,
      is_visible: true,
    });
  });

  return { wings, totalResortPax, totalUnits };
}

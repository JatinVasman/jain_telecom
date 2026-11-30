/**
 * STRUCTURAL DEMO DATA — PHASE 2
 * Clearly labeled mock definitions used solely to render information architecture.
 * NOT real production/customer data.
 */

export interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  itemCount: number;
  icon: string;
  descriptor?: string;
  image?: string;
  badge?: string;
  shortName?: string;
  subcategories?: string[];
  specificationKeys?: string[];
  supportsRent?: boolean;
  supportsBuy?: boolean;
}

export interface ProductItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  subcategory?: string;
  location?: string;
  dailyRate: number;
  weeklyRate: number;
  securityDeposit: number;
  availability: 'available' | 'booked' | 'unavailable';
  rating: number;
  ratingCount: number;
  description: string;
  specs: Record<string, string>;
  image?: string;
  galleryImages?: string[];
  badge?: string;
  highlights?: string[];
  brand?: string;
  brandId?: string;
  officialProductUrl?: string;
  brandWebsiteUrl?: string;
  originalDailyRate?: number;
  discountBadge?: string;
  transactionType?: 'rent' | 'buy' | 'both';
  purchasePrice?: number;
  enquiryOnly?: boolean;
  systemType?: 'ip' | 'analog' | 'hybrid';
  purificationType?: 'alkaline' | 'standard_ro';
  acType?: 'split' | 'window' | 'inverter' | 'commercial';
  tonnage?: string;
  energyRating?: string;
  rackHeight?: string;
  formFactor?: 'wall' | 'floor' | 'accessories';
  owner: {
    name: string;
    verified: boolean;
    rating: number;
  };
}

export interface LocationItem {
  city: string;
  state: string;
  hubCount: number;
  activeRentals: number;
}

export interface JobItem {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  experience: string;
  description: string;
  salaryRange?: string;
  tags?: string[];
  postedDate?: string;
  featured?: boolean;
}


export const HERO_CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-cctv',
    slug: 'cctv-surveillance',
    name: 'CCTV Cameras & Surveillance',
    shortName: 'CCTV',
    descriptor: '4K IP & PTZ Systems',
    description: 'Commercial dome & bullet cameras, NVR recording units & 24/7 AI-powered night vision optics',
    itemCount: 184,
    icon: '📹',
    image: '/hero/cctv-cameras.jpg',
    badge: 'Popular',
    subcategories: ['Dome Cameras', 'Bullet Cameras', 'PTZ Cameras', 'NVR Recording Kits'],
    supportsRent: true,
  },
  {
    id: 'cat-networking',
    slug: 'networking-equipment',
    name: 'Networking Equipment',
    shortName: 'Networking',
    descriptor: 'PoE+ Managed Switches',
    description: 'Enterprise rackmount gigabit switches, patch panels, optical SFP+ transceivers & hardware firewalls',
    itemCount: 240,
    icon: '🌐',
    image: '/hero/networking-equipment.jpg',
    badge: 'Enterprise',
    subcategories: ['PoE+ Managed Switches', 'SFP+ Transceivers', 'Hardware Firewalls', 'Patch Panels'],
    supportsRent: true,
  },
  {
    id: 'cat-routers',
    slug: 'routers-switches',
    name: 'Routers & Switches',
    shortName: 'Routers',
    descriptor: 'Wi-Fi 6 & L3 Core',
    description: 'High-throughput dual-band Wi-Fi 6 routers, mesh systems & enterprise edge routing gateways',
    itemCount: 165,
    icon: '📡',
    image: '/hero/routers-switches.jpg',
    badge: 'High Speed',
    subcategories: ['Wi-Fi 6 Routers', 'Layer 3 Switches', 'Mesh Systems', 'Edge Gateways'],
    supportsRent: true,
  },
  {
    id: 'cat-cables',
    slug: 'cables-connectors',
    name: 'Cables & Connectors',
    shortName: 'Cables',
    descriptor: 'Cat6A, Fiber & Patch',
    description: 'Shielded Cat6/Cat7 ethernet reels, single-mode fiber patch cables & gold-plated RJ45 connectors',
    itemCount: 320,
    icon: '🔌',
    image: '/hero/cables-connectors.jpg',
    badge: 'Certified',
    subcategories: ['Cat6 / Cat7 Ethernet', 'Fiber Optic Patch Cables', 'RJ45 Connectors', 'Cable Reels'],
    supportsRent: true,
  },
  {
    id: 'cat-storage',
    slug: 'storage-devices',
    name: 'Storage Devices',
    shortName: 'Storage',
    descriptor: 'NVMe SSDs & NAS RAID',
    description: 'Ultra-fast PCIe Gen4 NVMe drives, multi-bay enterprise NAS systems & redundant backup arrays',
    itemCount: 110,
    icon: '💾',
    image: '/hero/storage-devices.jpg',
    badge: 'Ultra Fast',
    subcategories: ['Enterprise NAS', 'NVMe SSDs', 'RAID Enclosures', 'High-Capacity HDDs'],
    supportsRent: true,
  },
  {
    id: 'cat-accessories',
    slug: 'computer-accessories',
    name: 'Computer Accessories',
    shortName: 'Accessories',
    descriptor: 'Docks, Hubs & Keyboards',
    description: 'Thunderbolt 4 USB-C multi-display docks, mechanical keyboards, precision mice & ergonomic mounts',
    itemCount: 280,
    icon: '🖥️',
    image: '/hero/computer-accessories.jpg',
    badge: 'Productivity',
    subcategories: ['Thunderbolt Docks', 'Mechanical Keyboards', 'Precision Mice', 'Ergonomic Mounts'],
    supportsRent: true,
  },
  {
    id: 'cat-power-supplies',
    slug: 'power-supplies',
    name: 'Power Supplies & Adapters',
    shortName: 'Power Supplies',
    descriptor: 'Online UPS & SMPS',
    description: 'Pure sine wave rackmount UPS systems, industrial surge suppressors & regulated power units',
    itemCount: 95,
    icon: '⚡',
    image: '/hero/power-supplies.jpg',
    badge: '24/7 Power',
    subcategories: ['Online UPS Systems', 'Industrial SMPS', 'Voltage Stabilizers', 'Power Adapters'],
    supportsRent: true,
  },

  // ── 1. Batteries & Power Storage ──────────────────────────────────────
  {
    id: 'cat-batteries',
    slug: 'batteries',
    name: 'Batteries & Power Storage',
    shortName: 'Batteries',
    descriptor: 'Lithium-ion & SMF / SFM',
    description: 'High-durability telecom backup batteries, Lithium-ion solar storage, and sealed maintenance-free (SMF / SFM) power banks.',
    itemCount: 145,
    icon: '🔋',
    image: '/hero/batteries.jpg',
    badge: 'Power Storage',
    subcategories: [
      'Lithium-ion Batteries',
      'SMF / SFM Batteries',
      'Backup and power-storage batteries',
    ],
    supportsRent: true,
    supportsBuy: true,
  },

  // ── 2. Solar Solutions ─────────────────────────────────────────────────
  {
    id: 'cat-solar',
    slug: 'solar-solutions',
    name: 'Solar Solutions',
    shortName: 'Solar Solutions',
    descriptor: 'Rent & Buy PV Systems',
    description: 'Commercial solar panels, grid-tie & hybrid inverters, solar batteries, and complete turnkey solar setups with flexible rental and purchase options.',
    itemCount: 160,
    icon: '☀️',
    image: '/hero/solar-solutions.jpg',
    badge: 'Rent & Buy',
    subcategories: [
      'Solar Panels',
      'Solar Inverters',
      'Solar Batteries',
      'Complete Solar Systems',
      'Solar System Rental',
      'Solar System Purchase',
    ],
    supportsRent: true,
    supportsBuy: true,
  },

  // ── 3. EPABX Exchange and Intercom Systems ────────────────────────────
  {
    id: 'cat-epabx',
    slug: 'epabx-intercom-systems',
    name: 'EPABX Exchange & Intercom Systems',
    shortName: 'EPABX & Intercom',
    descriptor: 'IP & Analog PBX',
    description: 'Scalable IP PBX servers, analog hybrid intercom exchanges, SIP desk phones, multi-apartment door entry systems, and expansion trunk modules.',
    itemCount: 125,
    icon: '📞',
    image: '/hero/epabx-intercom.jpg',
    badge: 'Telecom',
    subcategories: [
      'IP EPABX Systems',
      'Analog EPABX Systems',
      'IP Intercom Systems',
      'Analog Intercom Systems',
      'Compatible Landline & Office Telephone Systems',
      'EPABX Accessories & Expansion Modules',
    ],
    supportsRent: true,
    supportsBuy: true,
  },

  // ── 4. Televisions ────────────────────────────────────────────────────
  {
    id: 'cat-televisions',
    slug: 'televisions',
    name: 'Televisions & Commercial Displays',
    shortName: 'Televisions',
    descriptor: 'Smart TVs & 4K Signage',
    description: 'Ultra-HD 4K Smart TVs, commercial public signage displays, conference interactive presentation panels, and large-format video wall monitors.',
    itemCount: 110,
    icon: '📺',
    image: '/hero/televisions.jpg',
    badge: 'Commercial',
    subcategories: ['LED TVs', 'Smart TVs', 'Commercial Displays'],
    supportsRent: true,
    supportsBuy: true,
  },

  // ── 5. Air Conditioners (AC) ──────────────────────────────────────────
  {
    id: 'cat-ac',
    slug: 'air-conditioners',
    name: 'Air Conditioners (AC)',
    shortName: 'Air Conditioners',
    descriptor: 'Split, Inverter & Tower',
    description: 'High-efficiency inverter split ACs, heavy-duty window units, and high-capacity commercial cassette and ductable cooling systems.',
    itemCount: 135,
    icon: '❄️',
    image: '/hero/air-conditioners.jpg',
    badge: 'Cooling',
    subcategories: ['Split AC', 'Window AC', 'Inverter AC', 'Commercial AC'],
    supportsRent: true,
    supportsBuy: true,
  },

  // ── 6. Alkaline RO and Water Purification ─────────────────────────────
  {
    id: 'cat-ro',
    slug: 'alkaline-ro-water-purification',
    name: 'Alkaline RO & Water Purification',
    shortName: 'Alkaline RO',
    descriptor: 'pH 8.5+ & Commercial RO',
    description: 'Advanced alkaline reverse-osmosis purifiers, commercial multi-stage RO plants, genuine replacement membranes, sediment cartridges, and mineral boost filters.',
    itemCount: 115,
    icon: '💧',
    image: '/hero/alkaline-ro.jpg',
    badge: 'Pure Water',
    subcategories: [
      'Alkaline RO Water Purifiers',
      'RO Water Purifiers',
      'Water Purification Systems',
      'Replacement Filters & Membranes',
      'Purifier Accessories',
    ],
    supportsRent: true,
    supportsBuy: true,
  },

  // ── 7. Emergency Lights ───────────────────────────────────────────────
  {
    id: 'cat-emergency-lights',
    slug: 'emergency-lights',
    name: 'Emergency Lights & Safety Power',
    shortName: 'Emergency Lights',
    descriptor: 'Rechargeable & Exit Signs',
    description: 'High-lumen rechargeable LED emergency lamps, automatic power-failure backup lighting, commercial fire exit signage, and durable industrial safety fixtures.',
    itemCount: 90,
    icon: '🔦',
    image: '/hero/emergency-lights.jpg',
    badge: 'Safety Power',
    subcategories: [
      'Rechargeable Emergency Lights',
      'LED Emergency Lights',
      'Emergency Lighting Systems',
      'Commercial Emergency Lighting',
      'Relevant Batteries & Accessories',
    ],
    supportsRent: true,
    supportsBuy: true,
  },

  // ── 8. IT Racks and Server Racks ──────────────────────────────────────
  {
    id: 'cat-it-racks',
    slug: 'it-server-racks',
    name: 'IT Racks & Server Racks',
    shortName: 'IT & Server Racks',
    descriptor: '6U - 42U Data Center Cabinets',
    description: 'Standard 19-inch network racks, heavy-duty floor-standing server enclosures, wall-mount comms cabinets, intelligent PDUs, cable managers, and ventilation fans.',
    itemCount: 140,
    icon: '🗄️',
    image: '/hero/it-server-racks.jpg',
    badge: 'Infrastructure',
    subcategories: [
      'Network Racks',
      'Server Racks',
      'Wall-Mount Racks',
      'Floor-Standing Racks',
      'Rack Accessories & Cable Management',
      'Shelves, PDU Units & Cooling Accessories',
    ],
    supportsRent: true,
    supportsBuy: true,
  },
];

export const CATEGORIES: CategoryItem[] = [
  ...HERO_CATEGORIES,
  {
    id: 'cat-power',
    slug: 'power',
    name: 'Power & Energy',
    description: 'High-capacity inverters, backup batteries, silent generators & solar kits',
    itemCount: 142,
    icon: '⚡',
  },
  {
    id: 'cat-electronics',
    slug: 'electronics',
    name: 'Electronics & IT',
    description: 'Workstations, laptops, 4K monitors, projectors & conference setups',
    itemCount: 215,
    icon: '💻',
  },
  {
    id: 'cat-cameras',
    slug: 'cameras',
    name: 'Cameras & Audio',
    description: 'Cinema cameras, prime lenses, studio lighting & wireless microphones',
    itemCount: 98,
    icon: '📷',
  },
  {
    id: 'cat-vehicles',
    slug: 'vehicles',
    name: 'Vehicles & Fleet',
    description: 'Utility pickups, cargo vans, electric two-wheelers & transport trailers',
    itemCount: 76,
    icon: '🚚',
  },
  {
    id: 'cat-tools',
    slug: 'tools',
    name: 'Tools & Hardware',
    description: 'Rotary drills, welding units, high-pressure washers & tile cutters',
    itemCount: 310,
    icon: '🔧',
  },
  {
    id: 'cat-machinery',
    slug: 'machinery',
    name: 'Heavy Machinery',
    description: 'Scissor lifts, forklifts, earth excavators & concrete mixers',
    itemCount: 45,
    icon: '🚜',
  },
  {
    id: 'cat-events',
    slug: 'events',
    name: 'Event Equipment',
    description: 'Line-array speakers, stage trusses, marquee canopies & banquet lights',
    itemCount: 180,
    icon: '🎪',
  },
  {
    id: 'cat-furniture',
    slug: 'furniture',
    name: 'Furniture & Decor',
    description: 'Ergonomic office seating, executive desks, display booths & staging sets',
    itemCount: 165,
    icon: '🛋️',
  },
];

export const FEATURED_PRODUCTS: ProductItem[] = [];

export const LOCATIONS: LocationItem[] = [
  { city: 'New Delhi & NCR', state: 'Delhi NCR', hubCount: 14, activeRentals: 420 },
  { city: 'Mumbai', state: 'Maharashtra', hubCount: 18, activeRentals: 580 },
  { city: 'Bengaluru', state: 'Karnataka', hubCount: 16, activeRentals: 510 },
  { city: 'Hyderabad', state: 'Telangana', hubCount: 11, activeRentals: 340 },
  { city: 'Chennai', state: 'Tamil Nadu', hubCount: 9, activeRentals: 280 },
  { city: 'Pune', state: 'Maharashtra', hubCount: 8, activeRentals: 230 },
  { city: 'Ahmedabad', state: 'Gujarat', hubCount: 7, activeRentals: 190 },
  { city: 'Kolkata', state: 'West Bengal', hubCount: 6, activeRentals: 165 },
];

export const JOB_LISTINGS: JobItem[] = [
  {
    id: 'job-1',
    title: 'Hub Operations Manager',
    department: 'Logistics & Supply Chain',
    location: 'Bengaluru, Karnataka',
    type: 'Full-time',
    experience: '3-5 years',
    salaryRange: '₹14L - ₹18L CTC',
    tags: ['Hub Logistics', 'Team Lead', 'Fleet QA'],
    postedDate: '2 days ago',
    featured: true,
    description:
      'Lead day-to-day equipment intake, quality inspections, maintenance scheduling, and outbound dispatch operations at our central regional hub.',
  },
  {
    id: 'job-2',
    title: 'Senior Electronics / Equipment Technician',
    department: 'Technical Operations',
    location: 'New Delhi & NCR',
    type: 'Full-time',
    experience: '4+ years',
    salaryRange: '₹10L - ₹15L CTC',
    tags: ['Hardware QA', 'Power Systems', 'Calibration'],
    postedDate: '3 days ago',
    featured: true,
    description:
      'Diagnose, calibrate, and service rental inventory across power electronics, inverters, projection systems, and stage equipment.',
  },
  {
    id: 'job-3',
    title: 'Marketplace Partner Development Lead',
    department: 'Business Development',
    location: 'Mumbai, Maharashtra',
    type: 'Full-time',
    experience: '2-4 years',
    salaryRange: '₹12L - ₹16L CTC + Incentives',
    tags: ['B2B Sales', 'Partner Acquisition', 'Fleet Expansion'],
    postedDate: '5 days ago',
    description:
      'Onboard and build long-term relationships with regional equipment owners, fleet operators, and commercial rental houses.',
  },
  {
    id: 'job-4',
    title: 'Customer Experience & Booking Specialist',
    department: 'Operations',
    location: 'Remote (India)',
    type: 'Full-time',
    experience: '1-3 years',
    salaryRange: '₹6L - ₹9L CTC',
    tags: ['Customer Success', 'Escalations', 'Order Logistics'],
    postedDate: 'Just now',
    description:
      'Coordinate custom multi-category rental enquiries, schedule delivery windows, and assist customers with booking logistics.',
  },
  {
    id: 'job-5',
    title: 'Full Stack Platform Engineer',
    department: 'Engineering & Tech',
    location: 'Bengaluru / Hybrid',
    type: 'Full-time',
    experience: '2-5 years',
    salaryRange: '₹18L - ₹26L CTC + ESOPs',
    tags: ['Next.js', 'NestJS', 'TypeScript', 'PostgreSQL'],
    postedDate: '1 day ago',
    featured: true,
    description:
      'Build core multi-category rental architecture, real-time inventory reservation engines, and automated billing pipelines.',
  },
  {
    id: 'job-6',
    title: 'Regional Fleet & Field Logistics Associate',
    department: 'Logistics & Supply Chain',
    location: 'Pune, Maharashtra',
    type: 'Full-time',
    experience: '1-3 years',
    salaryRange: '₹5L - ₹8L CTC',
    tags: ['Field Dispatch', 'Hub Ops', 'Driver Coordination'],
    postedDate: '4 days ago',
    description:
      'Supervise on-ground fleet dispatches, rapid return inspections, and last-mile pickup execution across enterprise client sites.',
  },
];

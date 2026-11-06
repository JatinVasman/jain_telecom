/**
 * Jain Solutions — Structured Company & Manufacturer Database
 * Defines verified companies and equipment manufacturers across all categories,
 * direct official website links, verified product URLs, and category associations.
 */

export interface CompanyItem {
  id: string; // Unique slug identifier (e.g. 'hikvision', 'cisco')
  name: string; // Formatted brand / corporate display name
  slug: string; // URL-safe slug
  officialWebsiteUrl: string; // Verified corporate website URL
  productCategoryUrl: string | null; // Verified official product / category URL or null
  websiteUrl: string; // Convenience alias mapping to productCategoryUrl || officialWebsiteUrl
  logoUrl?: string; // Brand logo path or URL
  description: string; // Concise, accurate description of relevant commercial products
  equipmentCategories: string[]; // Category slugs where the company operates
  productTypes?: string[]; // Equipment types manufactured
  verificationStatus: 'verified' | 'unverified';
  lastVerifiedAt: string; // ISO date string 'YYYY-MM-DD'
}

// Backward-compatible alias for existing components
export type BrandItem = CompanyItem;

/**
 * MASTER COMPANY & MANUFACTURER DIRECTORY
 * Includes each company exactly once, associated with all relevant equipment categories.
 */
export const ALL_COMPANIES: CompanyItem[] = [
  // ── A. CCTV AND SURVEILLANCE ──────────────────────────────────────────
  {
    id: 'hikvision',
    name: 'Hikvision',
    slug: 'hikvision',
    officialWebsiteUrl: 'https://www.hikvision.com',
    productCategoryUrl: 'https://www.hikvision.com/en/products/',
    websiteUrl: 'https://www.hikvision.com/en/products/',
    description: 'World-leading IoT and video security provider specializing in network cameras, PTZ domes, AcuSense NVRs, and AI video analytics.',
    equipmentCategories: ['cctv-surveillance'],
    productTypes: ['IP Cameras', 'PTZ Domes', 'NVR Recording Systems', 'Thermal Cameras'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'dahua',
    name: 'Dahua Technology',
    slug: 'dahua',
    officialWebsiteUrl: 'https://www.dahuasecurity.com/in/',
    productCategoryUrl: 'https://www.dahuasecurity.com/in/products/all-products',
    websiteUrl: 'https://www.dahuasecurity.com/in/products/all-products',
    description: 'World-leading video-centric smart IoT solutions manufacturer offering WizSense network cameras, XVRs, and panoramic surveillance optics.',
    equipmentCategories: ['cctv-surveillance'],
    productTypes: ['WizSense IP Cameras', 'NightColor Bullets', 'NVR / XVR Systems', 'Panoramic Optics'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'cp-plus',
    name: 'CP PLUS',
    slug: 'cp-plus',
    officialWebsiteUrl: 'https://www.cpplusworld.com',
    productCategoryUrl: 'https://www.cpplusworld.com/products',
    websiteUrl: 'https://www.cpplusworld.com/products',
    description: 'India’s leading electronic surveillance and security brand manufacturing Guard+ network cameras, intelligent DVRs, and high-speed domes.',
    equipmentCategories: ['cctv-surveillance'],
    productTypes: ['Guard+ IP Cameras', 'High-Speed PTZ Domes', 'Network Video Recorders', 'Smart DVRs'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'ezviz',
    name: 'EZVIZ',
    slug: 'ezviz',
    officialWebsiteUrl: 'https://www.ezviz.com/in/',
    productCategoryUrl: 'https://www.ezviz.com/in/category/security-wifi-cameras',
    websiteUrl: 'https://www.ezviz.com/in/category/security-wifi-cameras',
    description: 'Smart home and business security innovator providing wireless Wi-Fi pan-tilt cameras, battery outdoor units, and smart monitoring.',
    equipmentCategories: ['cctv-surveillance'],
    productTypes: ['Wi-Fi Security Cameras', 'Pan & Tilt Domes', 'Wire-Free Battery Cameras', 'Smart Chimes'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'godrej-security',
    name: 'Godrej Security Solutions',
    slug: 'godrej-security',
    officialWebsiteUrl: 'https://www.godrej.com',
    productCategoryUrl: 'https://www.godrej.com/godrej-security-solutions/cctv-and-surveillance',
    websiteUrl: 'https://www.godrej.com/godrej-security-solutions/cctv-and-surveillance',
    description: 'Trusted Indian security conglomerate manufacturing enterprise CCTV systems, SeeThru video door phones, and physical security assets.',
    equipmentCategories: ['cctv-surveillance'],
    productTypes: ['CCTV Systems', 'Dome Cameras', 'Digital Video Recorders', 'Video Door Phones'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'honeywell',
    name: 'Honeywell',
    slug: 'honeywell',
    officialWebsiteUrl: 'https://buildings.honeywell.com',
    productCategoryUrl: 'https://buildings.honeywell.com/us/en/brands/our-brands/security',
    websiteUrl: 'https://buildings.honeywell.com/us/en/brands/our-brands/security',
    description: 'Multinational technology leader developing enterprise commercial video surveillance, building management, and video analytics systems.',
    equipmentCategories: ['cctv-surveillance'],
    productTypes: ['Commercial Video Surveillance', 'MAXPRO NVRs', 'Access Control Systems', 'Performance IP Cameras'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'bosch',
    name: 'Bosch',
    slug: 'bosch',
    officialWebsiteUrl: 'https://www.boschsecurity.com',
    productCategoryUrl: 'https://www.boschsecurity.com/xc/en/solutions/video-systems/',
    websiteUrl: 'https://www.boschsecurity.com/xc/en/solutions/video-systems/',
    description: 'Global engineering powerhouse delivering high-performance FLEXIDOME cameras, AUTODOME PTZ optics, and intelligent video analytics.',
    equipmentCategories: ['cctv-surveillance'],
    productTypes: ['FLEXIDOME Cameras', 'AUTODOME PTZ Units', 'DIVAR Hybrid Recorders', 'Video Analytics'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'axis-communications',
    name: 'Axis Communications',
    slug: 'axis-communications',
    officialWebsiteUrl: 'https://www.axis.com',
    productCategoryUrl: 'https://www.axis.com/products',
    websiteUrl: 'https://www.axis.com/products',
    description: 'Network camera pioneer delivering mission-critical IP surveillance cameras, network audio devices, and enterprise video management systems.',
    equipmentCategories: ['cctv-surveillance'],
    productTypes: ['Network Cameras', 'PTZ Surveillance Domes', 'Video Encoders', 'Network Audio'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'uniview',
    name: 'Uniview',
    slug: 'uniview',
    officialWebsiteUrl: 'https://www.uniview.com',
    productCategoryUrl: 'https://www.uniview.com/Products/',
    websiteUrl: 'https://www.uniview.com/Products/',
    description: 'Pioneer of IP video surveillance, manufacturing EasyStar low-light network cameras, enterprise NVR servers, and visual display walls.',
    equipmentCategories: ['cctv-surveillance'],
    productTypes: ['Prime IP Cameras', 'EasyStar Low-Light Units', 'NVR Storage Appliances', 'Video Walls'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'imou',
    name: 'Imou',
    slug: 'imou',
    officialWebsiteUrl: 'https://www.imoulife.com',
    productCategoryUrl: 'https://www.imoulife.com/product',
    websiteUrl: 'https://www.imoulife.com/product',
    description: 'Smart IoT security brand engineered for small businesses and commercial sites, offering wireless PTZ and smart spotlight security cameras.',
    equipmentCategories: ['cctv-surveillance'],
    productTypes: ['Wireless Security Cameras', 'Pan & Tilt Cams', 'Bullet Wi-Fi Cameras', 'Smart Alarms'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'prama',
    name: 'Prama India',
    slug: 'prama',
    officialWebsiteUrl: 'https://www.pramaindia.in',
    productCategoryUrl: 'https://www.pramaindia.in/product-category/network-camera/',
    websiteUrl: 'https://www.pramaindia.in/product-category/network-camera/',
    description: 'Indigenous security manufacturer producing Made in India video security hardware, IP cameras, motorized varifocal optics, and NVRs.',
    equipmentCategories: ['cctv-surveillance'],
    productTypes: ['Made in India IP Cameras', 'ColorPlus Bullet Cameras', 'NVRs', 'HD-TVI Recorders'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'sparsh',
    name: 'Sparsh',
    slug: 'sparsh',
    officialWebsiteUrl: 'https://www.sparshcctv.com',
    productCategoryUrl: 'https://www.sparshcctv.com/products/',
    websiteUrl: 'https://www.sparshcctv.com/products/',
    description: 'Pioneering Indian manufacturer of government-approved, STQC-tested CCTV cameras, ANPR systems, and defense-grade surveillance equipment.',
    equipmentCategories: ['cctv-surveillance'],
    productTypes: ['STQC Certified CCTV', 'ANPR Cameras', 'Defense Surveillance', 'Mobile NVRs'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'qubo',
    name: 'Qubo',
    slug: 'qubo',
    officialWebsiteUrl: 'https://www.quboworld.com',
    productCategoryUrl: 'https://www.quboworld.com/smart-cameras',
    websiteUrl: 'https://www.quboworld.com/smart-cameras',
    description: 'Connected smart devices brand from Hero Electronix designing AI-powered 360-degree security cameras and commercial monitoring units.',
    equipmentCategories: ['cctv-surveillance'],
    productTypes: ['Smart 360 Security Cameras', 'Outdoor Bullet Cameras', 'Dash Cams', 'Smart Door Locks'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },

  // ── B. BATTERIES AND BATTERY EQUIPMENT ────────────────────────────────
  {
    id: 'exide',
    name: 'Exide',
    slug: 'exide',
    officialWebsiteUrl: 'https://www.exideindustries.com',
    productCategoryUrl: 'https://www.exideindustries.com/products/industrial-batteries.aspx',
    websiteUrl: 'https://www.exideindustries.com/products/industrial-batteries.aspx',
    description: 'India’s premier lead-acid storage battery manufacturer, delivering Powersafe SMF/VRLA, tubular inverter, and industrial backup battery banks.',
    equipmentCategories: ['batteries', 'power-supplies'],
    productTypes: ['Powersafe SMF / SFM Batteries', 'Tall Tubular Batteries', 'Solar Storage Banks', 'UPS Battery Packs'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'amaron',
    name: 'Amaron',
    slug: 'amaron',
    officialWebsiteUrl: 'https://www.amaron.in',
    productCategoryUrl: 'https://www.amaron.in/inverter-batteries',
    websiteUrl: 'https://www.amaron.in/inverter-batteries',
    description: 'Flagship battery brand from Amara Raja featuring long-life Silven-X alloy tubular inverter and backup power batteries.',
    equipmentCategories: ['batteries'],
    productTypes: ['Tall Tubular Batteries', 'Short Tubular Inverter Batteries', 'Home UPS Cells'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'luminous',
    name: 'Luminous',
    slug: 'luminous',
    officialWebsiteUrl: 'https://www.luminousindia.com',
    productCategoryUrl: 'https://www.luminousindia.com/batteries',
    websiteUrl: 'https://www.luminousindia.com/batteries',
    description: 'Pioneering power backup brand manufacturing heavy-duty tubular inverter batteries, lithium-ion storage, and hybrid solar inverters.',
    equipmentCategories: ['batteries', 'power-supplies', 'solar-solutions'],
    productTypes: ['Tubular Batteries', 'Lithium-ion Solar Banks', 'Pure Sine Wave Inverters', 'Solar Hybrid Units'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'tata-green',
    name: 'Tata Green Batteries',
    slug: 'tata-green',
    officialWebsiteUrl: 'https://www.tatagreenbattery.com',
    productCategoryUrl: 'https://www.tatagreenbattery.com/inverter-batteries/',
    websiteUrl: 'https://www.tatagreenbattery.com/inverter-batteries/',
    description: 'Tata AutoComp GY Batteries joint venture manufacturing high-efficiency, low-maintenance inverter and solar energy storage batteries.',
    equipmentCategories: ['batteries'],
    productTypes: ['Inverter Batteries', 'Tubular Power Packs', 'Solar Storage Batteries'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'livguard',
    name: 'Livguard',
    slug: 'livguard',
    officialWebsiteUrl: 'https://www.livguard.com',
    productCategoryUrl: 'https://www.livguard.com/inverter-batteries/',
    websiteUrl: 'https://www.livguard.com/inverter-batteries/',
    description: 'Modern energy storage manufacturer delivering durable tubular batteries, smart solar inverters, and automotive energy systems.',
    equipmentCategories: ['batteries', 'power-supplies', 'solar-solutions'],
    productTypes: ['Super Tuff Tubular Batteries', 'Solar Storage Packs', 'High-Capacity Inverters'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'hbl-power',
    name: 'HBL Power Systems',
    slug: 'hbl-power',
    officialWebsiteUrl: 'https://www.hbl.in',
    productCategoryUrl: 'https://www.hblbatteries.com/',
    websiteUrl: 'https://www.hblbatteries.com/',
    description: 'Specialized industrial battery manufacturer for defense, railway, telecom, and industrial power storage installations.',
    equipmentCategories: ['batteries'],
    productTypes: ['VRLA Telecom Batteries', 'Nickel-Cadmium Pocket Plate', 'Substation Batteries'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'okaya',
    name: 'Okaya',
    slug: 'okaya',
    officialWebsiteUrl: 'https://www.okaya.in',
    productCategoryUrl: 'https://shop.okaya.in',
    websiteUrl: 'https://shop.okaya.in',
    description: 'Decades-trusted Indian power brand engineering XBD-technology tubular inverter batteries, UPS units, and solar storage.',
    equipmentCategories: ['batteries', 'power-supplies'],
    productTypes: ['XBD Tubular Inverter Batteries', 'Solar Tubular Power Banks', 'UPS Systems'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'amara-raja',
    name: 'Amara Raja',
    slug: 'amara-raja',
    officialWebsiteUrl: 'https://www.amararaja.com',
    productCategoryUrl: 'https://amararaja.com/amara-raja-energy-and-mobility-ltd/',
    websiteUrl: 'https://amararaja.com/amara-raja-energy-and-mobility-ltd/',
    description: 'Industrial energy conglomerate manufacturing Quanta industrial SMF/VRLA batteries and telecom backup infrastructure.',
    equipmentCategories: ['batteries', 'power-supplies'],
    productTypes: ['Quanta VRLA Batteries', 'Telecom Backup Banks', 'Lithium-ion Pack Assembly'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'eastman',
    name: 'Eastman',
    slug: 'eastman',
    officialWebsiteUrl: 'https://www.eaplworld.com',
    productCategoryUrl: 'https://eaplworld.com/our-businesses/continued-energy-solutions',
    websiteUrl: 'https://eaplworld.com/our-businesses/continued-energy-solutions',
    description: 'Global energy storage exporter engineering heavy-duty tubular batteries, solar gel batteries, and hybrid power inverters.',
    equipmentCategories: ['batteries', 'solar-solutions'],
    productTypes: ['Tubular Inverter Batteries', 'Solar Tubular & Gel Batteries', 'Off-Grid Power Inverters'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'su-kam',
    name: 'Su-Kam',
    slug: 'su-kam',
    officialWebsiteUrl: 'https://www.su-kam.com',
    productCategoryUrl: 'https://www.su-kam.com/batteries',
    websiteUrl: 'https://www.su-kam.com/batteries',
    description: 'Pioneering Indian inverter and battery solutions brand engineering tubular power banks and commercial solar equipment.',
    equipmentCategories: ['batteries', 'power-supplies', 'solar-solutions'],
    productTypes: ['Tubular Inverter Batteries', 'Solar Inverters', 'Home Power Backup'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },

  // ── C. INVERTERS, UPS AND POWER BACKUP ────────────────────────────────
  {
    id: 'microtek',
    name: 'Microtek',
    slug: 'microtek',
    officialWebsiteUrl: 'https://www.microtekdirect.com',
    productCategoryUrl: null,
    websiteUrl: 'https://www.microtekdirect.com',
    description: 'Household name in power backup products delivering pure sine wave home inverters, online UPS systems, and solar power packs.',
    equipmentCategories: ['power-supplies', 'solar-solutions'],
    productTypes: ['Pure Sine Wave UPS', 'Online High-Capacity UPS', 'Solar PCUs', 'Voltage Stabilizers'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'apc',
    name: 'APC by Schneider Electric',
    slug: 'apc',
    officialWebsiteUrl: 'https://www.apc.com',
    productCategoryUrl: 'https://www.apc.com/shop/us/en/categories/power/uninterruptible-power-supply-ups-/N-65',
    websiteUrl: 'https://www.apc.com/shop/us/en/categories/power/uninterruptible-power-supply-ups-/N-65',
    description: 'Global standard in critical power protection, Smart-UPS backup supplies, server rack power distribution units, and data center racks.',
    equipmentCategories: ['power-supplies', 'it-server-racks'],
    productTypes: ['Smart-UPS Online', 'Rackmount UPS', 'Power Distribution Units (PDUs)', 'NetShelter Enclosures'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'eaton',
    name: 'Eaton',
    slug: 'eaton',
    officialWebsiteUrl: 'https://www.eaton.com',
    productCategoryUrl: 'https://www.eaton.com/us/en-us/catalog/backup-power-ups-surge-it-power-distribution.html',
    websiteUrl: 'https://www.eaton.com/us/en-us/catalog/backup-power-ups-surge-it-power-distribution.html',
    description: 'Intelligent power management multinational producing enterprise 3-phase UPS units, network enclosures, and surge protection.',
    equipmentCategories: ['power-supplies', 'it-server-racks'],
    productTypes: ['Enterprise 3-Phase UPS', 'Rack Enclosures', 'Managed Rack PDUs', 'Surge Protectors'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'vertiv',
    name: 'Vertiv',
    slug: 'vertiv',
    officialWebsiteUrl: 'https://www.vertiv.com',
    productCategoryUrl: 'https://www.vertiv.com/en-asia/products-catalog/critical-power/uninterruptible-power-supplies-ups/',
    websiteUrl: 'https://www.vertiv.com/en-asia/products-catalog/critical-power/uninterruptible-power-supplies-ups/',
    description: 'Mission-critical infrastructure pioneer engineering Liebert UPS systems, enterprise server racks, thermal cooling, and power management.',
    equipmentCategories: ['power-supplies', 'it-server-racks'],
    productTypes: ['Liebert Online UPS', 'VR Server Racks', 'Precision Cooling Systems', 'Geist PDUs'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'numeric',
    name: 'Numeric',
    slug: 'numeric',
    officialWebsiteUrl: 'https://www.numericups.com',
    productCategoryUrl: 'https://www.numericups.com/products',
    websiteUrl: 'https://www.numericups.com/products',
    description: 'A Group Brand of Legrand and leading UPS manufacturer in India, engineering modular 3-phase UPS systems and line-interactive units.',
    equipmentCategories: ['power-supplies'],
    productTypes: ['Modular Online UPS', 'Line-Interactive UPS', 'Industrial Power Protection'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'delta-electronics',
    name: 'Delta Electronics',
    slug: 'delta-electronics',
    officialWebsiteUrl: 'https://www.deltapowersolutions.com',
    productCategoryUrl: 'https://www.deltaelectronicsindia.com',
    websiteUrl: 'https://www.deltapowersolutions.com',
    description: 'Global leader in power and thermal management solutions, manufacturing Ultron, Modulon, and Amplon series UPS hardware.',
    equipmentCategories: ['power-supplies'],
    productTypes: ['Modulon Modular UPS', 'Amplon Single-Phase UPS', 'Ultron Three-Phase UPS'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'socomec',
    name: 'Socomec',
    slug: 'socomec',
    officialWebsiteUrl: 'https://www.socomec.co.in',
    productCategoryUrl: 'https://www.socomec.co.in/en-in/products/critical-power/uninterruptible-power-supplies-ups',
    websiteUrl: 'https://www.socomec.co.in/en-in/products/critical-power/uninterruptible-power-supplies-ups',
    description: 'Independent specialist in low-voltage electrical networks, power switching, energy monitoring, and heavy-duty industrial UPS systems.',
    equipmentCategories: ['power-supplies'],
    productTypes: ['Industrial UPS', 'Static Transfer Switches', 'Energy Storage Systems'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'fuji-electric',
    name: 'Fuji Electric',
    slug: 'fuji-electric',
    officialWebsiteUrl: 'https://www.fujielectric.com',
    productCategoryUrl: 'https://www.fujielectric.co.in/products/ups',
    websiteUrl: 'https://www.fujielectric.co.in/products/ups',
    description: 'Japanese industrial power electronics innovator developing high-efficiency transformerless UPS systems and power semiconductors.',
    equipmentCategories: ['power-supplies'],
    productTypes: ['High-Efficiency Online UPS', 'Data Center Power', 'Harmonic Filters'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'utl-solar',
    name: 'UTL Solar',
    slug: 'utl-solar',
    officialWebsiteUrl: 'https://upsinverter.com',
    productCategoryUrl: 'https://upsinverter.com/batteries/',
    websiteUrl: 'https://upsinverter.com/batteries/',
    description: 'Prominent Indian solar technology manufacturer producing rMPPT solar inverters, tubular batteries, and solar backup systems.',
    equipmentCategories: ['power-supplies', 'solar-solutions'],
    productTypes: ['rMPPT Solar Inverters', 'Solar Batteries', 'Grid-Tie Solar Systems'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },

  // ── D. SOLAR PANELS AND SOLAR EQUIPMENT ───────────────────────────────
  {
    id: 'tata-power-solar',
    name: 'Tata Power Solar',
    slug: 'tata-power-solar',
    officialWebsiteUrl: 'https://www.tatapowersolar.com',
    productCategoryUrl: 'https://www.tatapowersolar.com/rooftops/',
    websiteUrl: 'https://www.tatapowersolar.com/rooftops/',
    description: 'India’s largest integrated solar company engineering high-efficiency monocrystalline solar modules, rooftop installations, and turnkey solar setups.',
    equipmentCategories: ['solar-solutions'],
    productTypes: ['Mono-PERC Solar Modules', 'Commercial Rooftop Arrays', 'Bifacial Solar Panels'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'waaree',
    name: 'Waaree Energies',
    slug: 'waaree',
    officialWebsiteUrl: 'https://www.waaree.com',
    productCategoryUrl: 'https://www.waaree.com/solar-modules',
    websiteUrl: 'https://www.waaree.com/solar-modules',
    description: 'India’s leading solar PV module manufacturer offering high-wattage TOPCon, bifacial, and monocrystalline solar modules.',
    equipmentCategories: ['solar-solutions'],
    productTypes: ['TOPCon Solar Panels', 'Bifacial Solar Modules', 'Turnkey Solar Plants', 'Solar Water Pumps'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'adani-solar',
    name: 'Adani Solar',
    slug: 'adani-solar',
    officialWebsiteUrl: 'https://www.adanisolar.com',
    productCategoryUrl: 'https://www.adanisolar.com/products',
    websiteUrl: 'https://www.adanisolar.com/products',
    description: 'Solar PV manufacturing arm of the Adani Group delivering tier-1 high-efficiency monocrystalline PERC and TOPCon solar panels.',
    equipmentCategories: ['solar-solutions'],
    productTypes: ['Elan Mono-PERC Modules', 'Shine Series Modules', 'Commercial Ground-Mount Panels'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'vikram-solar',
    name: 'Vikram Solar',
    slug: 'vikram-solar',
    officialWebsiteUrl: 'https://www.vikramsolar.com',
    productCategoryUrl: 'https://www.vikramsolar.com/pv-modules',
    websiteUrl: 'https://www.vikramsolar.com/pv-modules',
    description: 'Globally recognized Indian tier-1 solar module manufacturer producing Suryava, Hypersol, and Paradea high-efficiency PV modules.',
    equipmentCategories: ['solar-solutions'],
    productTypes: ['Suryava Bifacial Modules', 'Hypersol Half-Cut Modules', 'Industrial Rooftop Arrays'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'premier-energies',
    name: 'Premier Energies',
    slug: 'premier-energies',
    officialWebsiteUrl: 'https://premierenergies.com',
    productCategoryUrl: 'https://premierenergies.com/solar-modules/',
    websiteUrl: 'https://premierenergies.com/solar-modules/',
    description: 'Pioneering Indian solar PV cells and modules manufacturer manufacturing advanced mono-PERC and bifacial solar panels.',
    equipmentCategories: ['solar-solutions'],
    productTypes: ['Bifacial Solar Modules', 'Mono-PERC Panels', 'Solar EPC Hardware'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'renewsys',
    name: 'RenewSys',
    slug: 'renewsys',
    officialWebsiteUrl: 'https://www.renewsysworld.com',
    productCategoryUrl: null,
    websiteUrl: 'https://www.renewsysworld.com',
    description: 'First integrated manufacturer of solar PV modules and key components (encapsulants, backsheets, and PV cells) in India.',
    equipmentCategories: ['solar-solutions'],
    productTypes: ['DESERV Solar PV Modules', 'Solar Encapsulants (EVA)', 'Solar Backsheets'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'loom-solar',
    name: 'Loom Solar',
    slug: 'loom-solar',
    officialWebsiteUrl: 'https://www.loomsolar.com',
    productCategoryUrl: 'https://www.loomsolar.com/collections/solar-panels',
    websiteUrl: 'https://www.loomsolar.com/collections/solar-panels',
    description: 'Fast-growing Indian manufacturer specializing in high-efficiency mono-PERC, bifacial solar panels, and lithium battery kits.',
    equipmentCategories: ['solar-solutions'],
    productTypes: ['Shark Bifacial Panels', 'Mono-PERC Solar Modules', 'Lithium Solar Storage'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },

  // ── E. SOLAR INVERTERS AND ENERGY STORAGE ─────────────────────────────
  {
    id: 'sungrow',
    name: 'Sungrow',
    slug: 'sungrow',
    officialWebsiteUrl: 'https://www.sungrowpower.com',
    productCategoryUrl: 'https://www.sungrowpower.com/in/en/products',
    websiteUrl: 'https://www.sungrowpower.com/in/en/products',
    description: 'World’s most bankable inverter brand with over 605 GW deployed globally, developing utility and commercial solar string inverters.',
    equipmentCategories: ['solar-solutions', 'power-supplies'],
    productTypes: ['Commercial String Inverters', 'Central Inverters', 'Energy Storage Systems (ESS)'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'growatt',
    name: 'Growatt',
    slug: 'growatt',
    officialWebsiteUrl: 'https://en.growatt.com',
    productCategoryUrl: 'https://en.growatt.com/products',
    websiteUrl: 'https://en.growatt.com/products',
    description: 'Global leader in distributed energy solutions, providing residential and commercial on-grid, off-grid, and hybrid solar inverters.',
    equipmentCategories: ['solar-solutions', 'power-supplies'],
    productTypes: ['Hybrid Solar Inverters', 'On-Grid String Inverters', 'Lithium Storage Batteries'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'solis',
    name: 'Solis',
    slug: 'solis',
    officialWebsiteUrl: 'https://www.solisinverters.com',
    productCategoryUrl: 'https://www.solisinverters.com/in/inverter.html',
    websiteUrl: 'https://www.solisinverters.com/in/inverter.html',
    description: 'Ginlong Technologies’ solar brand manufacturing string inverters for residential, commercial, and utility-scale solar projects.',
    equipmentCategories: ['solar-solutions'],
    productTypes: ['Commercial Grid-Tied Inverters', 'Energy Storage Inverters', 'Three-Phase Hybrid Units'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'goodwe',
    name: 'GoodWe',
    slug: 'goodwe',
    officialWebsiteUrl: 'https://en.goodwe.com',
    productCategoryUrl: 'https://en.goodwe.com/products',
    websiteUrl: 'https://en.goodwe.com/products',
    description: 'World-leading solar inverter and energy storage manufacturer developing residential, commercial, and utility-scale PV inverters.',
    equipmentCategories: ['solar-solutions'],
    productTypes: ['Commercial On-Grid Inverters', 'Hybrid Energy Storage Inverters', 'Smart Energy Management'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'deye',
    name: 'Deye',
    slug: 'deye',
    officialWebsiteUrl: 'https://www.deyeinverter.com',
    productCategoryUrl: 'https://www.deyeinverter.com/product/',
    websiteUrl: 'https://www.deyeinverter.com/product/',
    description: 'Global manufacturer specializing in hybrid solar inverters, grid-tied micro-inverters, and commercial energy storage units.',
    equipmentCategories: ['solar-solutions'],
    productTypes: ['Low-Voltage Hybrid Inverters', 'Microinverters', 'Commercial Solar Inverters'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'solaredge',
    name: 'SolarEdge',
    slug: 'solaredge',
    officialWebsiteUrl: 'https://www.solaredge.com',
    productCategoryUrl: 'https://www.solaredge.com/en/products',
    websiteUrl: 'https://www.solaredge.com/en/products',
    description: 'Global leader in smart energy technology, revolutionizing solar harvesting with DC optimized inverter systems.',
    equipmentCategories: ['solar-solutions'],
    productTypes: ['DC Optimized Inverters', 'Power Optimizers', 'Commercial Energy Storage'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },

  // ── F. EPABX, IP-PBX AND TELEPHONY ────────────────────────────────────
  {
    id: 'panasonic',
    name: 'Panasonic',
    slug: 'panasonic',
    officialWebsiteUrl: 'https://www.panasonic.com/in/',
    productCategoryUrl: 'https://panasonic.net/cns/pcc/support/pbx/',
    websiteUrl: 'https://panasonic.net/cns/pcc/support/pbx/',
    description: 'World-renowned communications brand manufacturing hybrid analog and digital PBX systems (KX-TES824, KX-TDA, KX-NS series).',
    equipmentCategories: ['epabx-intercom-systems'],
    productTypes: ['Hybrid Analog PBX', 'IP PBX Servers', 'SIP Desk Phones', 'Intercom Door Stations'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'matrix-comsec',
    name: 'Matrix Comsec',
    slug: 'matrix-comsec',
    officialWebsiteUrl: 'https://www.matrixcomsec.com',
    productCategoryUrl: 'https://www.matrixcomsec.com/telecom/',
    websiteUrl: 'https://www.matrixcomsec.com/telecom/',
    description: 'Leading Indian enterprise telecom hardware manufacturer producing ETERNITY GENX IP-PBX servers, VoIP gateways, and intercoms.',
    equipmentCategories: ['epabx-intercom-systems'],
    productTypes: ['Unified IP-PBX Servers', 'VoIP Media Gateways', 'Digital Key Telephones', 'Intercom Systems'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'grandstream',
    name: 'Grandstream',
    slug: 'grandstream',
    officialWebsiteUrl: 'https://www.grandstream.com',
    productCategoryUrl: 'https://www.grandstream.com/products/ip-voice-telephony',
    websiteUrl: 'https://www.grandstream.com/products/ip-voice-telephony',
    description: 'Global communications equipment leader manufacturing open-source Asterisk IP-PBX appliances, SIP phones, and video intercoms.',
    equipmentCategories: ['epabx-intercom-systems', 'networking-equipment'],
    productTypes: ['UCM IP-PBX Appliances', 'GXP & GRP SIP Phones', 'IP Video Intercoms', 'Paging Systems'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'nec',
    name: 'NEC',
    slug: 'nec',
    officialWebsiteUrl: 'https://www.nec.com',
    productCategoryUrl: 'https://in.nec.com/en_IN/products/index.html',
    websiteUrl: 'https://in.nec.com/en_IN/products/index.html',
    description: 'Japanese IT & telecommunications leader developing SL2100 and UNIVERGE enterprise hybrid communication servers.',
    equipmentCategories: ['epabx-intercom-systems'],
    productTypes: ['SL2100 Smart Communications Server', 'UNIVERGE IP Telephony', 'Digital Extensions'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'alcatel-lucent',
    name: 'Alcatel-Lucent Enterprise',
    slug: 'alcatel-lucent',
    officialWebsiteUrl: 'https://www.al-enterprise.com',
    productCategoryUrl: 'https://www.al-enterprise.com/en/products',
    websiteUrl: 'https://www.al-enterprise.com/en/products',
    description: 'Global telecommunications equipment pioneer delivering OmniPCX Enterprise communication servers and digital telephony.',
    equipmentCategories: ['epabx-intercom-systems', 'networking-equipment'],
    productTypes: ['OmniPCX Enterprise Communication', 'SIP Desk Phones', 'OmniSwitch LAN Infrastructure'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'avaya',
    name: 'Avaya',
    slug: 'avaya',
    officialWebsiteUrl: 'https://www.avaya.com',
    productCategoryUrl: 'https://www.avaya.com/en/products/',
    websiteUrl: 'https://www.avaya.com/en/products/',
    description: 'Enterprise communications leader manufacturing IP Office hybrid telephone systems, contact center solutions, and digital phones.',
    equipmentCategories: ['epabx-intercom-systems'],
    productTypes: ['Avaya IP Office Systems', 'VoIP Communication Gateways', 'Executive Desk Terminals'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'cisco',
    name: 'Cisco',
    slug: 'cisco',
    officialWebsiteUrl: 'https://www.cisco.com',
    productCategoryUrl: 'https://www.cisco.com/c/en/us/products/index.html',
    websiteUrl: 'https://www.cisco.com/c/en/us/products/index.html',
    description: 'Worldwide leader in networking, enterprise switches, core routers, Unified Communications Manager (CUCM), and IP phones.',
    equipmentCategories: ['networking-equipment', 'routers-switches', 'epabx-intercom-systems'],
    productTypes: ['Catalyst Managed Switches', 'Enterprise Core Routers', 'Cisco IP Phone 8800 Series', 'Unified Communications'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'yeastar',
    name: 'Yeastar',
    slug: 'yeastar',
    officialWebsiteUrl: 'https://www.yeastar.com',
    productCategoryUrl: 'https://www.yeastar.com/products/',
    websiteUrl: 'https://www.yeastar.com/products/',
    description: 'Digital communication equipment innovator designing P-Series and S-Series IP-PBX systems, VoIP gateways, and cloud PBX.',
    equipmentCategories: ['epabx-intercom-systems'],
    productTypes: ['P-Series IP-PBX Appliances', 'S-Series VoIP Systems', 'VoIP Media Gateways'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'coral-telecom',
    name: 'Coral Telecom',
    slug: 'coral-telecom',
    officialWebsiteUrl: 'https://www.coraltele.com',
    productCategoryUrl: null,
    websiteUrl: 'https://www.coraltele.com',
    description: 'Pioneering Indian telecom R&D manufacturer engineering enterprise IRIS IP-PBX exchanges, defense switches, and intercoms.',
    equipmentCategories: ['epabx-intercom-systems'],
    productTypes: ['IRIS Hybrid IP-PBX Systems', 'Defense Telephony Switches', 'Multi-Apartment Intercoms'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'mitel',
    name: 'Mitel',
    slug: 'mitel',
    officialWebsiteUrl: 'https://www.mitel.com',
    productCategoryUrl: 'https://www.mitel.com/products',
    websiteUrl: 'https://www.mitel.com/products',
    description: 'Global leader in business communications providing MiVoice enterprise PBX platforms, SIP phones, and unified communications.',
    equipmentCategories: ['epabx-intercom-systems'],
    productTypes: ['MiVoice Business Platforms', 'Mitel SIP Desk Phones', 'Unified Communications Controllers'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'ericsson-lg',
    name: 'Ericsson-LG Enterprise',
    slug: 'ericsson-lg',
    officialWebsiteUrl: 'https://ipecs.com',
    productCategoryUrl: null,
    websiteUrl: 'https://ipecs.com',
    description: 'Joint venture communications manufacturer engineering iPECS unified communications platforms, PBX servers, and digital keyphones.',
    equipmentCategories: ['epabx-intercom-systems'],
    productTypes: ['iPECS UCP Call Platforms', 'iPECS Cloud PBX', 'LIP Series IP Terminals'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'beetel',
    name: 'Beetel',
    slug: 'beetel',
    officialWebsiteUrl: 'https://beetel.in',
    productCategoryUrl: 'https://www.beetel.in/consumer-products',
    websiteUrl: 'https://www.beetel.in/consumer-products',
    description: 'Decades-trusted Indian communications hardware brand providing caller-ID fixed landlines, basic office phones, and PBX accessories.',
    equipmentCategories: ['epabx-intercom-systems'],
    productTypes: ['Caller ID Landline Phones', 'Executive Office Telephones', 'Cordless Intercoms'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },

  // ── G. IT RACKS, SERVER RACKS AND CABINETS ────────────────────────────
  {
    id: 'netrack',
    name: 'Netrack',
    slug: 'netrack',
    officialWebsiteUrl: 'https://www.netrackindia.com',
    productCategoryUrl: null,
    websiteUrl: 'https://www.netrackindia.com',
    description: 'Pioneering Indian manufacturer of standard 19-inch data center server racks, floor enclosures, wall mounts, and acoustic cabinets.',
    equipmentCategories: ['it-server-racks'],
    productTypes: ['42U Server Cabinets', '24U Floor Telecom Racks', 'Wall-Mount Enclosures', 'Cable Managers'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'valrack',
    name: 'Valrack',
    slug: 'valrack',
    officialWebsiteUrl: 'https://valrack.com',
    productCategoryUrl: null,
    websiteUrl: 'https://valrack.com',
    description: 'Specialized manufacturer of 19-inch network communication racks, server enclosures, and rackmount intelligent PDU strips.',
    equipmentCategories: ['it-server-racks'],
    productTypes: ['Network Racks', 'Server Cabinets', '1U / 2U Rackmount PDUs', 'Cooling Fan Trays'],
    verificationStatus: 'unverified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'rittal',
    name: 'Rittal',
    slug: 'rittal',
    officialWebsiteUrl: 'https://www.rittal.com/in-en/',
    productCategoryUrl: null,
    websiteUrl: 'https://www.rittal.com/in-en/',
    description: 'World-leading German enclosure manufacturer delivering industrial IT server cabinets (VX IT), micro data centers, and power distribution.',
    equipmentCategories: ['it-server-racks'],
    productTypes: ['VX IT Server Enclosures', 'Network Wall Boxes', 'Modular IT Racks', 'Power Distribution Units'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'legrand',
    name: 'Legrand',
    slug: 'legrand',
    officialWebsiteUrl: 'https://www.legrand.co.in',
    productCategoryUrl: 'https://www.legrand.co.in/products/data-communications',
    websiteUrl: 'https://www.legrand.co.in/products/data-communications',
    description: 'Global specialist in electrical and digital building infrastructures, manufacturing LCS3 server racks, cabling, and intelligent PDUs.',
    equipmentCategories: ['it-server-racks', 'cables-connectors'],
    productTypes: ['LCS3 Server Cabinets', 'Structured Cabling Systems', 'Intelligent PDU Strips', 'Patch Panels'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'apw-president',
    name: 'APW President Systems',
    slug: 'apw-president',
    officialWebsiteUrl: 'https://www.schneiderelectricpresident.com',
    productCategoryUrl: null,
    websiteUrl: 'https://www.schneiderelectricpresident.com',
    description: 'Pioneering Indian enclosure manufacturer (Schneider Electric President) producing Cyberack, Smart Rack, and Flexibox server enclosures.',
    equipmentCategories: ['it-server-racks'],
    productTypes: ['Cyberack Server Enclosures', 'Smart Rack Systems', 'Flexibox Wall Racks', 'Uniserv DLX Cabinets'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'chatsworth',
    name: 'Chatsworth Products',
    slug: 'chatsworth',
    officialWebsiteUrl: 'https://www.chatsworth.com/en-us/',
    productCategoryUrl: 'https://www.chatsworth.com/en-us/products/cabinets-and-enclosures/servers-and-network-cabinets/',
    websiteUrl: 'https://www.chatsworth.com/en-us/products/cabinets-and-enclosures/servers-and-network-cabinets/',
    description: 'Global manufacturer delivering ZetaFrame server cabinets, open two-post/four-post racks, cable pathway systems, and airflow management.',
    equipmentCategories: ['it-server-racks'],
    productTypes: ['ZetaFrame Server Cabinets', 'Open Network Racks', 'Cable Runway Systems', 'Airflow Baffles'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },

  // ── H. NETWORKING EQUIPMENT ───────────────────────────────────────────
  {
    id: 'hpe-aruba',
    name: 'HPE Aruba Networking',
    slug: 'hpe-aruba',
    officialWebsiteUrl: 'https://www.arubanetworks.com',
    productCategoryUrl: 'https://www.arubanetworks.com/products/',
    websiteUrl: 'https://www.arubanetworks.com/products/',
    description: 'Enterprise networking division of HPE engineering intelligent CX switches, high-density Wi-Fi 6E/7 access points, and SD-WAN gateways.',
    equipmentCategories: ['networking-equipment', 'routers-switches'],
    productTypes: ['Aruba CX Managed Switches', 'Enterprise Wi-Fi Access Points', 'SD-WAN Gateways', 'ClearPass Security'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'tp-link',
    name: 'TP-Link',
    slug: 'tp-link',
    officialWebsiteUrl: 'https://www.tp-link.com',
    productCategoryUrl: 'https://www.tp-link.com/en/business-networking/',
    websiteUrl: 'https://www.tp-link.com/en/business-networking/',
    description: 'Global provider of reliable networking devices, Omada cloud SDN solutions, multi-gigabit PoE+ switches, and enterprise routers.',
    equipmentCategories: ['networking-equipment', 'routers-switches'],
    productTypes: ['Omada Smart Managed Switches', 'Wi-Fi 6 Multi-Gigabit Routers', 'Ceiling Mount Access Points', 'Media Converters'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'ubiquiti',
    name: 'Ubiquiti',
    slug: 'ubiquiti',
    officialWebsiteUrl: 'https://ui.com',
    productCategoryUrl: 'https://ui.com/products',
    websiteUrl: 'https://ui.com/products',
    description: 'Technology innovator simplifying enterprise IT with UniFi OS, managed PoE switches, high-capacity Wi-Fi access points, and security gateways.',
    equipmentCategories: ['networking-equipment', 'routers-switches'],
    productTypes: ['UniFi PoE+ Managed Switches', 'Dream Machine Pro Gateways', 'UniFi 6 Long-Range APs', 'EdgeMAX Routers'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'juniper',
    name: 'Juniper Networks',
    slug: 'juniper',
    officialWebsiteUrl: 'https://www.juniper.net',
    productCategoryUrl: 'https://www.juniper.net/us/en/products.html',
    websiteUrl: 'https://www.juniper.net/us/en/products.html',
    description: 'High-performance network infrastructure multinational engineering Junos-powered EX switches, MX core routers, and AI-driven networking.',
    equipmentCategories: ['networking-equipment', 'routers-switches'],
    productTypes: ['EX Series Ethernet Switches', 'MX Universal Routing Platforms', 'SRX Security Gateways', 'Mist AI Systems'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'd-link',
    name: 'D-Link',
    slug: 'd-link',
    officialWebsiteUrl: 'https://www.dlink.com',
    productCategoryUrl: 'https://www.dlink.com/en/products',
    websiteUrl: 'https://www.dlink.com/en/products',
    description: 'Global networking pioneer producing DGS smart managed switches, Cat6 structured cabling, Wi-Fi 6 routers, and wall communication enclosures.',
    equipmentCategories: ['networking-equipment', 'routers-switches', 'it-server-racks', 'cables-connectors'],
    productTypes: ['Gigabit MaxPoE Switches', 'Wi-Fi 6 Mesh Routers', '9U Wall Enclosures', 'Cat6 Solid Copper Cable Boxes'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'netgear',
    name: 'NETGEAR',
    slug: 'netgear',
    officialWebsiteUrl: 'https://www.netgear.com',
    productCategoryUrl: 'https://www.netgear.com/business/products/',
    websiteUrl: 'https://www.netgear.com/business/products/',
    description: 'Enterprise and commercial networking hardware leader delivering ProSAFE smart managed switches, AV-over-IP networking, and business routers.',
    equipmentCategories: ['networking-equipment', 'routers-switches'],
    productTypes: ['ProSAFE Gigabit Switches', 'AV Line Managed Switches', 'Insight Cloud Routers', 'Wireless Access Points'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'ruijie',
    name: 'Ruijie Networks',
    slug: 'ruijie',
    officialWebsiteUrl: 'https://www.ruijienetworks.com',
    productCategoryUrl: 'https://www.ruijienetworks.com/products',
    websiteUrl: 'https://www.ruijienetworks.com/products',
    description: 'Leading ICT infrastructure manufacturer providing Reyee cloud-managed switches, enterprise access points, and multi-service security gateways.',
    equipmentCategories: ['networking-equipment', 'routers-switches'],
    productTypes: ['Reyee Cloud Managed Switches', 'Enterprise Core Switches', 'Cloud Mesh Routers', 'High-Density APs'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'mikrotik',
    name: 'MikroTik',
    slug: 'mikrotik',
    officialWebsiteUrl: 'https://mikrotik.com',
    productCategoryUrl: 'https://mikrotik.com/products',
    websiteUrl: 'https://mikrotik.com/products',
    description: 'European networking equipment manufacturer developing RouterBOARD hardware, high-throughput Cloud Core Routers (CCR), and RouterOS switches.',
    equipmentCategories: ['networking-equipment', 'routers-switches'],
    productTypes: ['Cloud Core Routers (CCR)', 'CRS Managed Cloud Switches', 'RouterBOARD Units', 'Wireless Wire Kits'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'fortinet',
    name: 'Fortinet',
    slug: 'fortinet',
    officialWebsiteUrl: 'https://www.fortinet.com',
    productCategoryUrl: 'https://www.fortinet.com/products',
    websiteUrl: 'https://www.fortinet.com/products',
    description: 'Global cybersecurity and secure networking titan manufacturing FortiGate enterprise firewalls, FortiSwitch hardware, and FortiAP access points.',
    equipmentCategories: ['networking-equipment'],
    productTypes: ['FortiGate Next-Gen Firewalls', 'FortiSwitch Secure Access', 'FortiAP Wireless', 'Security Fabric Gateways'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },

  // ── I. STORAGE SYSTEMS AND DATA STORAGE ───────────────────────────────
  {
    id: 'dell',
    name: 'Dell Technologies',
    slug: 'dell',
    officialWebsiteUrl: 'https://www.dell.com',
    productCategoryUrl: 'https://www.dell.com/en-us/shop/storage-servers/sc/servers-storage',
    websiteUrl: 'https://www.dell.com/en-us/shop/storage-servers/sc/servers-storage',
    description: 'Enterprise computing powerhouse delivering PowerStore SAN storage, PowerEdge servers, PowerVault arrays, and Thunderbolt workstations.',
    equipmentCategories: ['storage-devices', 'computer-accessories'],
    productTypes: ['PowerStore All-Flash Arrays', 'PowerVault Entry SAN', 'PowerEdge Rack Servers', 'Thunderbolt Docks'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'hpe',
    name: 'HPE',
    slug: 'hpe',
    officialWebsiteUrl: 'https://www.hpe.com',
    productCategoryUrl: 'https://www.hpe.com/us/en/storage.html',
    websiteUrl: 'https://www.hpe.com/us/en/storage.html',
    description: 'Hewlett Packard Enterprise manufacturing Alletra storage servers, MSA storage arrays, StoreOnce backup, and ProLiant server hardware.',
    equipmentCategories: ['storage-devices', 'networking-equipment'],
    productTypes: ['HPE Alletra Storage Servers', 'HPE MSA SAN Arrays', 'StoreOnce Backup Systems', 'ProLiant Rack Servers'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'synology',
    name: 'Synology',
    slug: 'synology',
    officialWebsiteUrl: 'https://www.synology.com',
    productCategoryUrl: 'https://www.synology.com/en-global/products',
    websiteUrl: 'https://www.synology.com/en-global/products',
    description: 'Network Attached Storage market leader engineering DiskStation multi-bay desktop NAS, RackStation 8-bay cloud arrays, and surveillance stations.',
    equipmentCategories: ['storage-devices'],
    productTypes: ['DiskStation Multi-Bay Desktop NAS', 'RackStation Enterprise Arrays', 'Synology Enterprise HDDs', 'Surveillance NAS'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'qnap',
    name: 'QNAP',
    slug: 'qnap',
    officialWebsiteUrl: 'https://www.qnap.com',
    productCategoryUrl: 'https://www.qnap.com/en/product',
    websiteUrl: 'https://www.qnap.com/en/product',
    description: 'Taiwanese data storage and networking manufacturer engineering high-performance Turbo NAS appliances, NVMe all-flash storage, and 10GbE switches.',
    equipmentCategories: ['storage-devices'],
    productTypes: ['Enterprise Turbo NAS', 'All-Flash NVMe Storage Arrays', '10GbE Multi-Gigabit Switches', 'PCIe Expansion Cards'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'netapp',
    name: 'NetApp',
    slug: 'netapp',
    officialWebsiteUrl: 'https://www.netapp.com',
    productCategoryUrl: 'https://www.netapp.com/data-storage/',
    websiteUrl: 'https://www.netapp.com/data-storage/',
    description: 'Cloud-led data-centric software company manufacturing ONTAP unified storage arrays, AFF all-flash systems, and FAS hybrid enterprise storage.',
    equipmentCategories: ['storage-devices'],
    productTypes: ['AFF All-Flash Arrays', 'FAS Hybrid Flash Storage', 'StorageGRID Object Storage', 'ONTAP Storage OS'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'western-digital',
    name: 'Western Digital',
    slug: 'western-digital',
    officialWebsiteUrl: 'https://www.westerndigital.com',
    productCategoryUrl: 'https://www.westerndigital.com/products',
    websiteUrl: 'https://www.westerndigital.com/products',
    description: 'Global storage technology manufacturer developing WD Red Pro NAS drives, Ultrastar enterprise data center hard drives, and SanDisk SSD storage.',
    equipmentCategories: ['storage-devices'],
    productTypes: ['WD Red Pro NAS Hard Drives', 'Ultrastar Enterprise HDDs', 'SanDisk Professional RAID', 'PCIe NVMe SSDs'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'seagate',
    name: 'Seagate',
    slug: 'seagate',
    officialWebsiteUrl: 'https://www.seagate.com',
    productCategoryUrl: 'https://www.seagate.com/in/en/products/enterprise-drives/',
    websiteUrl: 'https://www.seagate.com/in/en/products/enterprise-drives/',
    description: 'Global mass-data storage infrastructure leader engineering IronWolf Pro NAS drives, Exos enterprise hard drives, and Lyve Cloud storage.',
    equipmentCategories: ['storage-devices'],
    productTypes: ['Exos Enterprise Hard Drives', 'IronWolf Pro NAS Drives', 'SkyHawk Surveillance Drives', 'FireCuda NVMe SSDs'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'ibm',
    name: 'IBM',
    slug: 'ibm',
    officialWebsiteUrl: 'https://www.ibm.com/in-en',
    productCategoryUrl: 'https://www.ibm.com/in-en/storage',
    websiteUrl: 'https://www.ibm.com/in-en/storage',
    description: 'Global technology pioneer delivering FlashSystem high-performance all-flash storage arrays, tape automation, and Storage Defender security.',
    equipmentCategories: ['storage-devices'],
    productTypes: ['IBM FlashSystem Arrays', 'Enterprise Tape Storage Libraries', 'SAN Volume Controllers', 'Storage Protect Software'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'lenovo',
    name: 'Lenovo',
    slug: 'lenovo',
    officialWebsiteUrl: 'https://www.lenovo.com',
    productCategoryUrl: 'https://www.lenovo.com/us/en/c/servers-storage/storage/',
    websiteUrl: 'https://www.lenovo.com/us/en/c/servers-storage/storage/',
    description: 'Fortune 500 tech company engineering ThinkSystem DE and DM series SAN storage arrays, ThinkServer rack servers, and enterprise workstations.',
    equipmentCategories: ['storage-devices', 'computer-accessories'],
    productTypes: ['ThinkSystem SAN Storage Arrays', 'ThinkServer Rackmount Hardware', 'Direct-Attached Storage (DAS)', 'Workstation Docks'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'huawei',
    name: 'Huawei',
    slug: 'huawei',
    officialWebsiteUrl: 'https://e.huawei.com',
    productCategoryUrl: 'https://e.huawei.com/en/products/storage',
    websiteUrl: 'https://e.huawei.com/en/products/storage',
    description: 'Global ICT leader manufacturing OceanStor all-flash SAN/NAS storage arrays, Dorado enterprise storage, and CloudEngine data center switches.',
    equipmentCategories: ['storage-devices', 'networking-equipment'],
    productTypes: ['OceanStor Dorado All-Flash', 'OceanStor Hybrid Storage', 'CloudEngine Data Center Switches', 'FusionServer Hardware'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'fujitsu',
    name: 'Fujitsu',
    slug: 'fujitsu',
    officialWebsiteUrl: 'https://www.fujitsu.com',
    productCategoryUrl: 'https://www.fujitsu.com/global/products/computing/storage/',
    websiteUrl: 'https://www.fujitsu.com/global/products/computing/storage/',
    description: 'Japanese information and communication technology company manufacturing ETERNUS DX and AF enterprise storage systems.',
    equipmentCategories: ['storage-devices'],
    productTypes: ['ETERNUS AF All-Flash Arrays', 'ETERNUS DX Hybrid Storage', 'PRIMERGY Rack Servers', 'Storage Management Software'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },

  // ── J. STRUCTURED CABLING AND NETWORK ACCESSORIES ─────────────────────
  {
    id: 'commscope',
    name: 'CommScope',
    slug: 'commscope',
    officialWebsiteUrl: 'https://www.commscope.com',
    productCategoryUrl: 'https://www.commscope.com/product-type/cables/',
    websiteUrl: 'https://www.commscope.com/product-type/cables/',
    description: 'Global network infrastructure leader engineering SYSTIMAX and NETCONNECT structured Cat6/6A copper reels, fiber optic patch, and cable tools.',
    equipmentCategories: ['cables-connectors'],
    productTypes: ['SYSTIMAX Cat6A Copper Reels', 'Single-Mode Fiber Patch Leads', 'High-Density Patch Panels', 'RJ45 Jack Connectors'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'belden',
    name: 'Belden',
    slug: 'belden',
    officialWebsiteUrl: 'https://www.belden.com',
    productCategoryUrl: 'https://www.belden.com/products/cable',
    websiteUrl: 'https://www.belden.com/products/cable',
    description: 'Specialized signal transmission innovator delivering mission-critical copper ethernet cabling, fiber optic assemblies, and industrial cables.',
    equipmentCategories: ['cables-connectors'],
    productTypes: ['Industrial Ethernet Cables', 'Category 6A DataTuff Cables', 'Optical Fiber Assemblies', 'Coaxial Broadcast Cables'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'molex',
    name: 'Molex',
    slug: 'molex',
    officialWebsiteUrl: 'https://www.molex.com',
    productCategoryUrl: 'https://www.molexces.com',
    websiteUrl: 'https://www.molexces.com',
    description: 'Global connectivity manufacturer delivering Molex Connected Enterprise Solutions structured copper cabling, fiber systems, and patch cords.',
    equipmentCategories: ['cables-connectors'],
    productTypes: ['PowerCat Cat6 / 6A Copper', 'ModLink Optical Fiber Systems', 'Pre-Terminated Trunk Cables', 'Modular Keystone Jacks'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'corning',
    name: 'Corning',
    slug: 'corning',
    officialWebsiteUrl: 'https://www.corning.com',
    productCategoryUrl: 'https://www.corning.com/optical-communications/worldwide/en/home/products.html',
    websiteUrl: 'https://www.corning.com/optical-communications/worldwide/en/home/products.html',
    description: 'Global materials science pioneer and optical fiber inventor manufacturing loose-tube fiber cables, optical patch cords, and fiber splice enclosures.',
    equipmentCategories: ['cables-connectors'],
    productTypes: ['Single-Mode Optical Fiber Reels', 'ALTOS Loose-Tube Cables', 'UniCam Connectors', 'Fiber Distribution Enclosures'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'hfcl',
    name: 'HFCL',
    slug: 'hfcl',
    officialWebsiteUrl: 'https://www.hfcl.com',
    productCategoryUrl: 'https://www.hfcl.com/optical-fiber-cables',
    websiteUrl: 'https://www.hfcl.com/optical-fiber-cables',
    description: 'Premier Indian telecom infrastructure manufacturer engineering high-count optical fiber cables, microduct cables, and optical accessories.',
    equipmentCategories: ['cables-connectors'],
    productTypes: ['Armored Optical Fiber Cables', 'Microduct Blown Fiber', 'FTTH Drop Cables', 'Aerial Self-Supporting Cables'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'stl',
    name: 'Sterlite Technologies',
    slug: 'stl',
    officialWebsiteUrl: 'https://www.stl.tech',
    productCategoryUrl: 'https://www.stl.tech/optical-interconnect-products/',
    websiteUrl: 'https://www.stl.tech/optical-interconnect-products/',
    description: 'Leading digital network integrator developing 5G optical fiber, ribbon cables, interconnect kits, and specialty optical assemblies.',
    equipmentCategories: ['cables-connectors'],
    productTypes: ['Stellar Optical Fiber Cables', 'Optical Interconnect Kits', 'Armored Trunk Assemblies', 'Pre-Terminated Patch Cords'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'panduit',
    name: 'Panduit',
    slug: 'panduit',
    officialWebsiteUrl: 'https://www.panduit.com',
    productCategoryUrl: 'https://www.panduit.com/en/products.html',
    websiteUrl: 'https://www.panduit.com/en/products.html',
    description: 'World-class physical infrastructure and connectivity provider manufacturing TX6A cabling, wire routing, cable ties, and data center racks.',
    equipmentCategories: ['cables-connectors', 'it-server-racks'],
    productTypes: ['TX6A Cat 6A Copper Cabling', 'Opti-Core Fiber Patch Cords', 'Wire Routing & Cable Management', 'PanZone Server Cabinets'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },

  // ── ADDITIONAL EXISTING CATALOG BRANDS ────────────────────────────────
  {
    id: 'samsung',
    name: 'Samsung',
    slug: 'samsung',
    officialWebsiteUrl: 'https://www.samsung.com/in/',
    productCategoryUrl: 'https://www.samsung.com/in/business/smart-signage/all-smart-signage/',
    websiteUrl: 'https://www.samsung.com/in/business/smart-signage/all-smart-signage/',
    description: 'Global electronics brand providing Crystal 4K UHD smart commercial displays and boardroom video presentation signage.',
    equipmentCategories: ['televisions'],
    productTypes: ['Smart Commercial Signage', 'Crystal 4K UHD Displays', 'The Wall MicroLED'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'lg',
    name: 'LG Electronics',
    slug: 'lg',
    officialWebsiteUrl: 'https://www.lg.com/in/',
    productCategoryUrl: 'https://www.lg.com/in/business/commercial-displays',
    websiteUrl: 'https://www.lg.com/in/business/commercial-displays',
    description: 'Global display pioneer manufacturing 24/7 commercial Ultra-HD digital signage monitors and video wall panels.',
    equipmentCategories: ['televisions'],
    productTypes: ['24/7 Commercial Signage', 'OLED Video Walls', 'Interactive Digital Boards'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'sony',
    name: 'Sony',
    slug: 'sony',
    officialWebsiteUrl: 'https://pro.sony/en_IN/',
    productCategoryUrl: 'https://pro.sony/en_IN/products/professional-displays',
    websiteUrl: 'https://pro.sony/en_IN/products/professional-displays',
    description: 'Professional visual display manufacturer engineering high-brightness BRAVIA 4K HDR displays and commercial presentation systems.',
    equipmentCategories: ['televisions'],
    productTypes: ['BRAVIA Professional 4K Displays', 'Crystal LED Video Walls', 'Conference Monitors'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'tcl',
    name: 'TCL',
    slug: 'tcl',
    officialWebsiteUrl: 'https://www.tcl.com/in/en',
    productCategoryUrl: 'https://www.tcl.com/in/en/tvs',
    websiteUrl: 'https://www.tcl.com/in/en/tvs',
    description: 'Fast-growing consumer electronics brand providing bezel-less Google Smart 4K UHD LED panels and commercial television units.',
    equipmentCategories: ['televisions'],
    productTypes: ['Bezel-Less 4K Smart TVs', 'Google TV Commercial Units', 'QLED Presentation Panels'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'voltas',
    name: 'Voltas',
    slug: 'voltas',
    officialWebsiteUrl: 'https://www.myvoltas.com',
    productCategoryUrl: 'https://www.myvoltas.com/air-conditioners',
    websiteUrl: 'https://www.myvoltas.com/air-conditioners',
    description: 'Tata Group cooling leader providing high-ambient adjustable inverter split ACs, heavy-duty window units, and commercial tower air conditioners.',
    equipmentCategories: ['air-conditioners'],
    productTypes: ['Inverter Split ACs', 'Window Air Conditioners', 'Commercial Cassette Units'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'daikin',
    name: 'Daikin',
    slug: 'daikin',
    officialWebsiteUrl: 'https://www.daikinindia.com',
    productCategoryUrl: 'https://www.daikinindia.com/products-services/air-conditioners',
    websiteUrl: 'https://www.daikinindia.com/products-services/air-conditioners',
    description: 'Japanese air conditioning innovator delivering high-SEER inverter split air conditioners, VRV systems, and commercial ducted cooling.',
    equipmentCategories: ['air-conditioners'],
    productTypes: ['Inverter Split ACs', 'VRV Commercial Systems', 'Cassette Ceiling Units'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'blue-star',
    name: 'Blue Star',
    slug: 'blue-star',
    officialWebsiteUrl: 'https://www.bluestarindia.com',
    productCategoryUrl: 'https://www.bluestarindia.com/air-conditioners',
    websiteUrl: 'https://www.bluestarindia.com/air-conditioners',
    description: 'India’s leading commercial refrigeration and air conditioning manufacturer developing precision inverter split ACs and cassette units.',
    equipmentCategories: ['air-conditioners'],
    productTypes: ['Inverter Split ACs', 'Ceiling Cassette Units', 'Ductable AC Systems', 'Precision Cooling'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'carrier',
    name: 'Carrier',
    slug: 'carrier',
    officialWebsiteUrl: 'https://carrierappliances.com',
    productCategoryUrl: 'https://carrierappliances.com/air-conditioners.html',
    websiteUrl: 'https://carrierappliances.com/air-conditioners.html',
    description: 'World-renowned climate solutions pioneer engineering heavy-duty window ACs, inverter split cooling units, and high-capacity chillers.',
    equipmentCategories: ['air-conditioners'],
    productTypes: ['Heavy-Duty Window ACs', 'Inverter Split ACs', 'Commercial Packaged Units'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'kent-ro',
    name: 'Kent RO',
    slug: 'kent-ro',
    officialWebsiteUrl: 'https://www.kent.co.in',
    productCategoryUrl: 'https://www.kent.co.in/water-purifiers/ro/',
    websiteUrl: 'https://www.kent.co.in/water-purifiers/ro/',
    description: 'Pioneer of mineral RO purification technology in India, engineering alkaline water purifiers, UV systems, and replacement membranes.',
    equipmentCategories: ['alkaline-ro-water-purification'],
    productTypes: ['Alkaline RO Water Purifiers', 'Mineralizer Systems', '75 GPD RO Membranes', 'Commercial RO Units'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'aquaguard',
    name: 'Aquaguard',
    slug: 'aquaguard',
    officialWebsiteUrl: 'https://www.eurekaforbes.com',
    productCategoryUrl: 'https://www.eurekaforbes.com/water-purifiers',
    websiteUrl: 'https://www.eurekaforbes.com/water-purifiers',
    description: 'Flagship water purification brand from Eureka Forbes delivering stainless steel alkaline RO+UV purifiers and active copper filters.',
    equipmentCategories: ['alkaline-ro-water-purification'],
    productTypes: ['Active Copper RO Purifiers', 'Stainless Steel Storage Purifiers', 'Commercial Purifiers'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'ao-smith',
    name: 'AO Smith',
    slug: 'ao-smith',
    officialWebsiteUrl: 'https://www.aosmithindia.com',
    productCategoryUrl: 'https://www.aosmithindia.com/water-purifiers/',
    websiteUrl: 'https://www.aosmithindia.com/water-purifiers/',
    description: 'American water technology company manufacturing commercial 50 LPH RO plants, hot-and-cold alkaline purifiers, and SCMT filtration.',
    equipmentCategories: ['alkaline-ro-water-purification'],
    productTypes: ['50 LPH Commercial RO Plants', 'Alkaline RO Water Purifiers', 'SCMT Secondary Filters'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'havells',
    name: 'Havells',
    slug: 'havells',
    officialWebsiteUrl: 'https://www.havells.com',
    productCategoryUrl: 'https://www.havells.com/en/consumer/appliances/water-purifiers.html',
    websiteUrl: 'https://www.havells.com/en/consumer/appliances/water-purifiers.html',
    description: 'Indian fast-moving electrical goods giant manufacturing alkaline water purifiers, commercial LED exit signs, and safety fixtures.',
    equipmentCategories: ['alkaline-ro-water-purification', 'emergency-lights'],
    productTypes: ['Alkaline RO Purifiers', 'Commercial Emergency Exit Signs', 'Rechargeable LED Lamps'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'philips',
    name: 'Philips',
    slug: 'philips',
    officialWebsiteUrl: 'https://www.lighting.philips.co.in',
    productCategoryUrl: null,
    websiteUrl: 'https://www.lighting.philips.co.in',
    description: 'Global lighting leader engineering high-lumen commercial twin-spot emergency lights, automatic battery backups, and industrial lighting.',
    equipmentCategories: ['emergency-lights'],
    productTypes: ['Commercial Twin-Spot Lights', 'Automatic Emergency Lamps', 'Industrial Exit Illumination'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'wipro',
    name: 'Wipro',
    slug: 'wipro',
    officialWebsiteUrl: 'https://wiprolighting.com',
    productCategoryUrl: null,
    websiteUrl: 'https://wiprolighting.com',
    description: 'Leading Indian commercial lighting manufacturer producing multi-LED rechargeable emergency lanterns and safety power packs.',
    equipmentCategories: ['emergency-lights'],
    productTypes: ['Rechargeable LED Lanterns', 'Emergency Backup Luminaires', 'Commercial Safety Lamps'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'syska',
    name: 'Syska',
    slug: 'syska',
    officialWebsiteUrl: 'https://syska.co.in',
    productCategoryUrl: null,
    websiteUrl: 'https://syska.co.in',
    description: 'Prominent Indian lighting and smart devices manufacturer producing inverter rechargeable emergency LED bulbs and portable lights.',
    equipmentCategories: ['emergency-lights'],
    productTypes: ['Inverter Emergency LED Bulbs', 'Portable Emergency Lights', 'Rechargeable Lanterns'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'logitech',
    name: 'Logitech',
    slug: 'logitech',
    officialWebsiteUrl: 'https://www.logitech.com/en-in',
    productCategoryUrl: 'https://www.logitech.com/en-in/products.html',
    websiteUrl: 'https://www.logitech.com/en-in/products.html',
    description: 'World leader in personal peripherals and conference hardware, developing MX Master mice, mechanical keyboards, and 4K conference cams.',
    equipmentCategories: ['computer-accessories'],
    productTypes: ['MX Master Precision Mice', 'Mechanical Wireless Keyboards', 'Conference Webcams', 'Ergonomic Desk Accessories'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'hp',
    name: 'HP',
    slug: 'hp',
    officialWebsiteUrl: 'https://www.hp.com/in-en/',
    productCategoryUrl: 'https://www.hp.com/in-en/shop/accessories.html',
    websiteUrl: 'https://www.hp.com/in-en/shop/accessories.html',
    description: 'Global IT multinational producing enterprise USB-C multiport docks, workstation monitors, and ergonomic peripheral suites.',
    equipmentCategories: ['computer-accessories'],
    productTypes: ['USB-C Multi-Port Docks', 'Workstation Keyboards', 'Enterprise Input Peripherals'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'asus',
    name: 'Asus',
    slug: 'asus',
    officialWebsiteUrl: 'https://www.asus.com/in/',
    productCategoryUrl: 'https://www.asus.com/in/displays-desktops/accessories/all-series/',
    websiteUrl: 'https://www.asus.com/in/displays-desktops/accessories/all-series/',
    description: 'Technology hardware leader producing commercial display accessories, Wi-Fi 6 routers, and business docking stations.',
    equipmentCategories: ['computer-accessories', 'routers-switches'],
    productTypes: ['Docking Stations', 'High-Speed Wi-Fi Routers', 'Display Adapters'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'belkin',
    name: 'Belkin',
    slug: 'belkin',
    officialWebsiteUrl: 'https://www.belkin.com/in/',
    productCategoryUrl: 'https://www.belkin.com/in/products/',
    websiteUrl: 'https://www.belkin.com/in/products/',
    description: 'Market leader in connectivity accessories manufacturing Thunderbolt 4 docks, USB-C multiport hubs, and surge protectors.',
    equipmentCategories: ['computer-accessories', 'cables-connectors'],
    productTypes: ['Thunderbolt 4 Docks', 'USB-C Multi-Port Hubs', 'Surge Suppressors', 'Ultra-High-Speed HDMI Cables'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
  {
    id: 'ugreen',
    name: 'Ugreen',
    slug: 'ugreen',
    officialWebsiteUrl: 'https://www.ugreen.com',
    productCategoryUrl: 'https://www.ugreen.com/collections/all-products',
    websiteUrl: 'https://www.ugreen.com/collections/all-products',
    description: 'Innovative digital accessories brand specializing in GaN fast chargers, USB-C docking hubs, and audio/video adapters.',
    equipmentCategories: ['computer-accessories'],
    productTypes: ['GaN Chargers', 'USB-C Hubs & Docks', 'Video Cables & Adapters', 'Network Accessories'],
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-10-22',
  },
];

// Alias mapping for backwards compatibility with previous BrandItem code
export const ALL_BRANDS: BrandItem[] = ALL_COMPANIES;

/**
 * Route / Slug Aliases mapping common category variations to the canonical slug
 */
export const CATEGORY_ALIASES: Record<string, string> = {
  // Existing Aliases
  'cctv-cameras': 'cctv-surveillance',
  'cctv': 'cctv-surveillance',
  'surveillance': 'cctv-surveillance',
  'cctv-surveillance': 'cctv-surveillance',
  'networking': 'networking-equipment',
  'networking-equipment': 'networking-equipment',
  'routers': 'routers-switches',
  'switches': 'routers-switches',
  'routers-switches': 'routers-switches',
  'storage': 'storage-devices',
  'storage-devices': 'storage-devices',
  'nas': 'storage-devices',
  'cables': 'cables-connectors',
  'connectors': 'cables-connectors',
  'cables-connectors': 'cables-connectors',
  'power': 'power-supplies',
  'power-supplies': 'power-supplies',
  'ups': 'power-supplies',
  'inverters': 'power-supplies',
  'accessories': 'computer-accessories',
  'computer-accessories': 'computer-accessories',

  // 1. Batteries Aliases
  'batteries': 'batteries',
  'battery': 'batteries',
  'power-storage': 'batteries',
  'battery-storage': 'batteries',
  'lithium-ion-batteries': 'batteries',
  'sfm-batteries': 'batteries',
  'smf-batteries': 'batteries',

  // 2. Solar Solutions Aliases
  'solar': 'solar-solutions',
  'solar-solutions': 'solar-solutions',
  'solar-panels': 'solar-solutions',
  'solar-systems': 'solar-solutions',
  'solar-energy': 'solar-solutions',
  'solar-inverters': 'solar-solutions',

  // 3. EPABX Exchange and Intercom Systems Aliases
  'epabx': 'epabx-intercom-systems',
  'intercom': 'epabx-intercom-systems',
  'epabx-intercom': 'epabx-intercom-systems',
  'epabx-intercom-systems': 'epabx-intercom-systems',
  'epabx-exchange': 'epabx-intercom-systems',
  'epabx-exchange-intercom': 'epabx-intercom-systems',
  'intercom-systems': 'epabx-intercom-systems',
  'ip-epabx': 'epabx-intercom-systems',
  'telephony': 'epabx-intercom-systems',

  // 4. Televisions Aliases
  'tv': 'televisions',
  'tvs': 'televisions',
  'television': 'televisions',
  'televisions': 'televisions',
  'smart-tv': 'televisions',
  'commercial-displays': 'televisions',
  'displays': 'televisions',

  // 5. Air Conditioners (AC) Aliases
  'ac': 'air-conditioners',
  'air-conditioners': 'air-conditioners',
  'air-conditioner': 'air-conditioners',
  'air-conditioning': 'air-conditioners',
  'split-ac': 'air-conditioners',
  'inverter-ac': 'air-conditioners',

  // 6. Alkaline RO and Water Purification Aliases
  'ro': 'alkaline-ro-water-purification',
  'alkaline-ro': 'alkaline-ro-water-purification',
  'water-purifier': 'alkaline-ro-water-purification',
  'water-purifiers': 'alkaline-ro-water-purification',
  'alkaline-ro-water-purification': 'alkaline-ro-water-purification',
  'water-purification': 'alkaline-ro-water-purification',
  'ro-purifiers': 'alkaline-ro-water-purification',

  // 7. Emergency Lights Aliases
  'emergency-lights': 'emergency-lights',
  'emergency-light': 'emergency-lights',
  'safety-lights': 'emergency-lights',
  'emergency-lighting': 'emergency-lights',
  'rechargeable-lights': 'emergency-lights',

  // 8. IT Racks and Server Racks Aliases
  'it-server-racks': 'it-server-racks',
  'server-racks': 'it-server-racks',
  'it-racks': 'it-server-racks',
  'network-racks': 'it-server-racks',
  'racks': 'it-server-racks',
  'server-enclosures': 'it-server-racks',
  'cabinets': 'it-server-racks',
};

/**
 * Mapping of Categories to Brand IDs
 * Dynamically populated from ALL_COMPANIES based on `equipmentCategories`
 */
export const CATEGORY_BRAND_MAP: Record<string, string[]> = (() => {
  const map: Record<string, string[]> = {};
  ALL_COMPANIES.forEach((company) => {
    company.equipmentCategories.forEach((catSlug) => {
      const canonical = CATEGORY_ALIASES[catSlug] || catSlug;
      if (!map[canonical]) {
        map[canonical] = [];
      }
      if (!map[canonical].includes(company.id)) {
        map[canonical].push(company.id);
      }
    });
  });
  return map;
})();

/**
 * Brand name / string normalization to Company ID
 */
export function normalizeBrandId(rawBrand?: string | null): string {
  if (!rawBrand) return '';
  const lower = rawBrand.trim().toLowerCase();

  // Known direct overrides
  if (lower === 'schneider electric' || lower === 'apc by schneider electric' || lower === 'apc') {
    return 'apc';
  }
  if (lower === 'dell technologies' || lower === 'dell') {
    return 'dell';
  }
  if (lower === 'cp plus' || lower === 'cpplus' || lower === 'cp-plus') {
    return 'cp-plus';
  }
  if (lower === 'axis' || lower === 'axis communications') {
    return 'axis-communications';
  }
  if (lower === 'tp-link' || lower === 'tplink') {
    return 'tp-link';
  }
  if (lower === 'd-link' || lower === 'dlink') {
    return 'd-link';
  }
  if (lower === 'hpe aruba' || lower === 'hpe aruba networking' || lower === 'aruba') {
    return 'hpe-aruba';
  }
  if (lower === 'ruijie' || lower === 'ruijie networks') {
    return 'ruijie';
  }
  if (lower === 'western digital' || lower === 'wd') {
    return 'western-digital';
  }
  if (lower === 'tata power' || lower === 'tata solar' || lower === 'tata power solar') {
    return 'tata-power-solar';
  }
  if (lower === 'tata green' || lower === 'tata green batteries') {
    return 'tata-green';
  }
  if (lower === 'amara raja' || lower === 'amaron quanta') {
    return 'amara-raja';
  }
  if (lower === 'amaron') {
    return 'amaron';
  }
  if (lower === 'exide industries' || lower === 'exide') {
    return 'exide';
  }
  if (lower === 'matrix' || lower === 'matrix comsec') {
    return 'matrix-comsec';
  }
  if (lower === 'kent' || lower === 'kent ro') {
    return 'kent-ro';
  }
  if (lower === 'eureka forbes' || lower === 'aquaguard') {
    return 'aquaguard';
  }
  if (lower === 'ao smith' || lower === 'a.o. smith') {
    return 'ao-smith';
  }
  if (lower === 'blue star' || lower === 'bluestar') {
    return 'blue-star';
  }
  if (lower === 'loom solar' || lower === 'loom') {
    return 'loom-solar';
  }
  if (lower === 'su-kam' || lower === 'sukam') {
    return 'su-kam';
  }
  if (lower === 'hbl' || lower === 'hbl power' || lower === 'hbl power systems') {
    return 'hbl-power';
  }
  if (lower === 'apw president' || lower === 'president systems' || lower === 'apw president systems') {
    return 'apw-president';
  }
  if (lower === 'chatsworth' || lower === 'chatsworth products' || lower === 'cpi') {
    return 'chatsworth';
  }
  if (lower === 'sterlite' || lower === 'sterlite technologies' || lower === 'stl') {
    return 'stl';
  }
  if (lower === 'alcatel' || lower === 'alcatel-lucent' || lower === 'alcatel-lucent enterprise' || lower === 'ale') {
    return 'alcatel-lucent';
  }
  if (lower === 'ericsson-lg' || lower === 'ericsson lg' || lower === 'ipecs') {
    return 'ericsson-lg';
  }
  if (lower === 'delta' || lower === 'delta electronics') {
    return 'delta-electronics';
  }
  if (lower === 'utl' || lower === 'utl solar') {
    return 'utl-solar';
  }
  if (lower === 'waaree' || lower === 'waaree energies') {
    return 'waaree';
  }
  if (lower === 'adani' || lower === 'adani solar') {
    return 'adani-solar';
  }
  if (lower === 'vikram' || lower === 'vikram solar') {
    return 'vikram-solar';
  }

  // Check matching in ALL_COMPANIES
  const exact = ALL_COMPANIES.find(
    (b) => b.id === lower || b.name.toLowerCase() === lower || b.slug === lower
  );
  if (exact) return exact.id;

  // Generic fallback: slugify
  return lower.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/**
 * Retrieves configured companies/brands for a given category slug
 */
export function getBrandsForCategory(categorySlug: string): CompanyItem[] {
  const canonical = CATEGORY_ALIASES[categorySlug] || categorySlug;
  const brandIds = CATEGORY_BRAND_MAP[canonical];

  if (!brandIds) {
    return ALL_COMPANIES;
  }

  return brandIds
    .map((id) => ALL_COMPANIES.find((b) => b.id === id))
    .filter((b): b is CompanyItem => Boolean(b));
}

/**
 * Look up company details by ID or Name
 */
export function getBrandById(idOrName?: string | null): CompanyItem | undefined {
  if (!idOrName) return undefined;
  const norm = normalizeBrandId(idOrName);
  return ALL_COMPANIES.find((b) => b.id === norm || b.name.toLowerCase() === idOrName.toLowerCase());
}

/**
 * Convenience alias for getBrandById
 */
export const getCompanyById = getBrandById;

/**
 * Look up human-friendly display name for a brand/company identifier
 */
export function getBrandDisplayName(idOrName?: string | null): string {
  if (!idOrName) return '';
  const brand = getBrandById(idOrName);
  return brand ? brand.name : idOrName;
}

/**
 * Return all registered companies sorted alphabetically
 */
export function getAllBrands(): CompanyItem[] {
  return [...ALL_COMPANIES].sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Convenience alias for getAllBrands
 */
export const getAllCompanies = getAllBrands;

/**
 * Human-friendly category label helper
 */
export function getCategoryDisplayName(slug: string): string {
  const canonical = CATEGORY_ALIASES[slug] || slug;
  const labels: Record<string, string> = {
    'cctv-surveillance': 'CCTV & Surveillance',
    'batteries': 'Batteries & Power Storage',
    'power-supplies': 'Inverters & UPS',
    'solar-solutions': 'Solar Solutions',
    'epabx-intercom-systems': 'EPABX & Telephony',
    'it-server-racks': 'IT Racks & Server Cabinets',
    'networking-equipment': 'Networking Gear',
    'routers-switches': 'Routers & Switches',
    'storage-devices': 'Storage Systems',
    'cables-connectors': 'Structured Cabling',
    'televisions': 'Televisions & Displays',
    'air-conditioners': 'Air Conditioners',
    'alkaline-ro-water-purification': 'Alkaline RO Systems',
    'emergency-lights': 'Emergency Lights',
    'computer-accessories': 'Computer Accessories',
  };
  return labels[canonical] || slug.replace(/-/g, ' ');
}

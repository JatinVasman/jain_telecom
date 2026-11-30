import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface GridProduct {
  id: string;
  name: string;
  image: string;
  href: string;
}

/*
  15 Category Showcase Cards in the Hero Area:
  Row 1 (8 tiles): Top row cards
  Row 2 (7 tiles): Bottom row cards, centered in between the top row cards
*/
const GRID_PRODUCTS: GridProduct[] = [
  /* ── Row 1 (8 Categories) ── */
  {
    id: 'gp-cctv',
    name: 'CCTV & Security',
    image: '/products/cctv-bullet-camera.jpg',
    href: '/categories?category=cctv-surveillance',
  },
  {
    id: 'gp-networking',
    name: 'Networking Gear',
    image: '/products/gigabit-network-switch.jpg',
    href: '/categories?category=networking-equipment',
  },
  {
    id: 'gp-routers',
    name: 'Wi-Fi 6 Routers',
    image: '/products/enterprise-wifi-router.jpg',
    href: '/categories?category=routers-switches',
  },
  {
    id: 'gp-storage',
    name: 'NAS & Storage',
    image: '/products/nas-storage.jpg',
    href: '/categories?category=storage-devices',
  },
  {
    id: 'gp-cables',
    name: 'Cables & Optical',
    image: '/products/cat6a-ethernet-cable.jpg',
    href: '/categories?category=cables-connectors',
  },
  {
    id: 'gp-power',
    name: 'Power & UPS',
    image: '/products/ups-system.jpg',
    href: '/categories?category=power-supplies',
  },
  {
    id: 'gp-accessories',
    name: 'PC Accessories',
    image: '/products/computer-accessories.jpg',
    href: '/categories?category=computer-accessories',
  },
  {
    id: 'gp-batteries',
    name: 'Backup Batteries',
    image: '/products/telecom-batteries.jpg',
    href: '/categories?category=batteries',
  },

  /* ── Row 2 (7 Categories — Centered) ── */
  {
    id: 'gp-solar',
    name: 'Solar Solutions',
    image: '/products/solar-system.jpg',
    href: '/categories?category=solar-solutions',
  },
  {
    id: 'gp-epabx',
    name: 'EPABX & Intercom',
    image: '/products/epabx-system.jpg',
    href: '/categories?category=epabx-intercom-systems',
  },
  {
    id: 'gp-tvs',
    name: 'Smart Displays',
    image: '/products/smart-television.jpg',
    href: '/categories?category=televisions',
  },
  {
    id: 'gp-ac',
    name: 'Air Conditioners',
    image: '/products/split-air-conditioner.jpg',
    href: '/categories?category=air-conditioners',
  },
  {
    id: 'gp-ro',
    name: 'Alkaline RO',
    image: '/products/alkaline-ro-purifier.jpg',
    href: '/categories?category=alkaline-ro-water-purification',
  },
  {
    id: 'gp-lights',
    name: 'Emergency Lights',
    image: '/products/emergency-lighting.jpg',
    href: '/categories?category=emergency-lights',
  },
  {
    id: 'gp-racks',
    name: 'IT & Server Racks',
    image: '/products/server-rack-cabinet.jpg',
    href: '/categories?category=it-server-racks',
  },
];

const ROW_1_PRODUCTS = GRID_PRODUCTS.slice(0, 8);
const ROW_2_PRODUCTS = GRID_PRODUCTS.slice(8);

export const ProductGrid: React.FC = () => {
  return (
    <section id="categories" className="pg-section" aria-label="Equipment Catalogue Categories">
      <div className="pg-container">
        <div className="pg-staggered-wrap">
          {/* Top Row — 8 Cards */}
          <div className="pg-row pg-row-top">
            {ROW_1_PRODUCTS.map((p) => (
              <Link
                key={p.id}
                href={p.href}
                className="pg-tile"
                title={`Browse ${p.name}`}
              >
                <div className="pg-tile-img-wrap">
                  <Image
                    src={p.image}
                    alt=""
                    className="pg-tile-img"
                    width={220}
                    height={220}
                    sizes="(max-width: 640px) 45vw, (max-width: 1024px) 20vw, 160px"
                  />
                </div>
                <p className="pg-tile-name">{p.name}</p>
              </Link>
            ))}
          </div>

          {/* Bottom Row — 7 Cards, Centered Between Top Row Cards */}
          <div className="pg-row pg-row-bottom">
            {ROW_2_PRODUCTS.map((p) => (
              <Link
                key={p.id}
                href={p.href}
                className="pg-tile"
                title={`Browse ${p.name}`}
              >
                <div className="pg-tile-img-wrap">
                  <Image
                    src={p.image}
                    alt=""
                    className="pg-tile-img"
                    width={220}
                    height={220}
                    sizes="(max-width: 640px) 45vw, (max-width: 1024px) 20vw, 160px"
                  />
                </div>
                <p className="pg-tile-name">{p.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

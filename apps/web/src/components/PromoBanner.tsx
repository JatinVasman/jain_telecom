'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';

type HeroSlideType =
  | {
    type: 'one-stop';
    id: string;
    image: string;
    headline: string;
    ariaLabel: string;
  }
  | {
    type: 'original';
    id: string;
    image: string;
    eyebrow: string;
    headline: string;
    sub: string;
    cta: string;
    ctaHref: string;
    accentBg: string;
    accentColor: string;
    ariaLabel: string;
  }
  | {
    type: 'contact';
    id: string;
    image: string;
    headline: string;
    cta: string;
    ctaHref: string;
    ariaLabel: string;
  };

const HERO_SLIDES: HeroSlideType[] = [
  /* 1. FIRST SLIDE: "One stop for all your needs" */
  {
    type: 'one-stop',
    id: 'slide-one-stop',
    image: '/hero/hero-one-stop.jpg',
    headline: 'One stop for all your needs',
    ariaLabel: 'Slide 1 of 6: One stop for all your needs',
  },
  /* 2. Original Slide 1: CCTV Solutions */
  {
    type: 'original',
    id: 'slide-cctv',
    image: '/hero/cctv-cameras.jpg',
    eyebrow: 'Surveillance Solutions',
    headline: 'High-Definition Security & 4K CCTV Solutions',
    sub: 'Commercial AI-powered cameras, NVR recording units & 24/7 remote monitoring for business protection.',
    cta: 'Explore Surveillance',
    ctaHref: '/categories/cctv-surveillance',
    accentBg: 'rgba(239, 68, 68, 0.18)',
    accentColor: '#fca5a5',
    ariaLabel: 'Slide 2 of 6: High-Definition Security & 4K CCTV Solutions',
  },
  /* 3. Original Slide 2: Enterprise Networking */
  {
    type: 'original',
    id: 'slide-networking',
    image: '/hero/networking-equipment.jpg',
    eyebrow: 'Enterprise Networking',
    headline: 'High-Performance Switches & Core Infrastructure',
    sub: 'Managed PoE+ rackmount switches, fiber optic transceivers & commercial firewalls engineered for zero downtime.',
    cta: 'Explore Networking',
    ctaHref: '/categories/networking-equipment',
    accentBg: 'rgba(14, 165, 233, 0.18)',
    accentColor: '#7dd3fc',
    ariaLabel: 'Slide 3 of 6: High-Performance Switches & Core Infrastructure',
  },
  /* 4. Original Slide 3: Wi-Fi 6 & Routing */
  {
    type: 'original',
    id: 'slide-routers',
    image: '/hero/routers-switches.jpg',
    eyebrow: 'Wi-Fi 6 & Routing',
    headline: 'Next-Gen Wireless Gateways & Mesh Routing',
    sub: 'High-throughput dual-band Wi-Fi 6 routers and enterprise edge gateways delivering seamless facility coverage.',
    cta: 'Explore Routers',
    ctaHref: '/categories/routers-switches',
    accentBg: 'rgba(139, 92, 246, 0.18)',
    accentColor: '#c4b5fd',
    ariaLabel: 'Slide 4 of 6: Next-Gen Wireless Gateways & Mesh Routing',
  },
  /* 5. Original Slide 4: Storage & Backup */
  {
    type: 'original',
    id: 'slide-storage',
    image: '/hero/storage-devices.jpg',
    eyebrow: 'Storage & Backup',
    headline: 'Enterprise NAS Units & Ultra-Fast NVMe Arrays',
    sub: 'Multi-bay redundant network-attached storage and high-speed NVMe solutions for mission-critical business data.',
    cta: 'Explore Storage',
    ctaHref: '/categories/storage-devices',
    accentBg: 'rgba(16, 185, 129, 0.18)',
    accentColor: '#6ee7b7',
    ariaLabel: 'Slide 5 of 9: Enterprise NAS Units & Ultra-Fast NVMe Arrays',
  },
  /* 6. NEW Slide: Solar Solutions */
  {
    type: 'original',
    id: 'slide-solar',
    image: '/hero/solar-solutions.jpg',
    eyebrow: 'Solar Energy & Rentals',
    headline: 'High-Efficiency Solar PV Arrays, Inverters & Storage',
    sub: 'Tier-1 monocrystalline panels, hybrid solar inverters, and turnkey rooftop power setups available for purchase or rental.',
    cta: 'Explore Solar Solutions',
    ctaHref: '/categories?category=solar-solutions',
    accentBg: 'rgba(245, 158, 11, 0.18)',
    accentColor: '#fde68a',
    ariaLabel: 'Slide 6 of 9: High-Efficiency Solar PV Arrays, Inverters & Storage',
  },
  /* 7. NEW Slide: EPABX & Intercom */
  {
    type: 'original',
    id: 'slide-epabx',
    image: '/hero/epabx-intercom.jpg',
    eyebrow: 'Unified Communications',
    headline: 'Enterprise IP-PBX Communication Servers & Intercom',
    sub: 'SIP-enabled VoIP communication gateways, digital office extensions, and multi-line intercoms for seamless operations.',
    cta: 'Explore EPABX & Intercom',
    ctaHref: '/categories?category=epabx-intercom-systems',
    accentBg: 'rgba(59, 130, 246, 0.18)',
    accentColor: '#93c5fd',
    ariaLabel: 'Slide 7 of 9: Enterprise IP-PBX Communication Servers & Intercom',
  },
  /* 8. NEW Slide: Air Conditioners */
  {
    type: 'original',
    id: 'slide-ac',
    image: '/hero/air-conditioners.jpg',
    eyebrow: 'HVAC & Climate Control',
    headline: '5-Star Inverter Split & Commercial Cooling Fleet',
    sub: 'High-ambient energy-efficient inverter split ACs and commercial cassette units ready for fast deployment.',
    cta: 'Explore Air Conditioners',
    ctaHref: '/categories?category=air-conditioners',
    accentBg: 'rgba(6, 182, 212, 0.18)',
    accentColor: '#a5f3fc',
    ariaLabel: 'Slide 8 of 9: 5-Star Inverter Split & Commercial Cooling Fleet',
  },
  /* 9. Customer Search & Contact */
  {
    type: 'contact',
    id: 'slide-contact',
    image: '/hero/jain-hero-product-search.webp',
    headline: "Couldn't find what you're looking for?",
    cta: 'Contact Us →',
    ctaHref: '/contact',
    ariaLabel: "Slide 9 of 9: Couldn't find what you're looking for?",
  },
];

export const PromoBanner: React.FC = () => {
  const [active, setActive] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const touchStartX = useRef<number | null>(null);

  const totalSlides = HERO_SLIDES.length;

  // Slide images load only once they are current or next, instead of all nine up front
  const [loadedSlides, setLoadedSlides] = useState<ReadonlySet<number>>(() => new Set([0]));
  useEffect(() => {
    setLoadedSlides((prev) => new Set(prev).add(active).add((active + 1) % totalSlides));
  }, [active, totalSlides]);

  const prev = useCallback(() => {
    setActive((curr) => (curr - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const next = useCallback(() => {
    setActive((curr) => (curr + 1) % totalSlides);
  }, [totalSlides]);

  const goTo = useCallback((idx: number) => {
    setActive(idx);
  }, []);

  // Keyboard navigation (ArrowLeft & ArrowRight)
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        prev();
      } else if (e.key === 'ArrowRight') {
        next();
      }
    },
    [prev, next]
  );

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartX.current;
    touchStartX.current = null;
    const end = e.changedTouches[0]?.clientX;
    if (start === null || end === undefined || Math.abs(end - start) < 45) return;
    if (end < start) next();
    else prev();
  };

  // Autoplay (5.5s) with pause on hover, keyboard focus and reduced motion
  useEffect(() => {
    if (isPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = setTimeout(() => {
      setActive((curr) => (curr + 1) % totalSlides);
    }, 5500);

    return () => clearTimeout(timer);
  }, [active, isPaused, totalSlides]);

  return (
    <section className="promo-section" aria-label="Hero Showcase Carousel">
      <div className="promo-container">
        <div
          className="promo-banner"
          role="region"
          aria-roledescription="carousel"
          aria-label="Jain Solutions Featured Services & Equipment"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={handleTouchEnd}
        >
          {/* Smooth horizontal track holding all six slides */}
          <div
            className="hero-carousel-track"
            style={{
              transform: `translate3d(-${active * 100}%, 0, 0)`,
            }}
          >
            {HERO_SLIDES.map((slide, idx) => {
              const isCurrent = active === idx;

              /* ── TYPE 1: One Stop for All Your Needs ── */
              if (slide.type === 'one-stop') {
                return (
                  <div
                    key={slide.id}
                    className={`hero-slide hero-slide-1 ${isCurrent ? 'is-active' : ''}`}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={slide.ariaLabel}
                    aria-hidden={!isCurrent}
                  >
                    <Image
                      src={slide.image}
                      alt="Jain Solutions enterprise telecom, CCTV cameras, switches, and networking equipment"
                      className="hero-slide-bg"
                      width={1400}
                      height={500}
                      sizes="(max-width: 1440px) 100vw, 1400px"
                      priority
                    />
                    <div className="hero-slide-1-overlay" aria-hidden="true" />
                    <div className="hero-slide-1-content">
                      <h2 className="hero-slide-1-headline">{slide.headline}</h2>
                    </div>
                  </div>
                );
              }

              /* ── TYPE 2: Original Equipment Showcase Slide ── */
              if (slide.type === 'original') {
                return (
                  <div
                    key={slide.id}
                    className={`hero-slide hero-slide-original ${isCurrent ? 'is-active' : ''}`}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={slide.ariaLabel}
                    aria-hidden={!isCurrent}
                  >
                    <div className="promo-slide">
                      {/* Left Zone: Copy & CTA */}
                      <div className="promo-copy">
                        <div
                          className="promo-eyebrow"
                          style={{
                            backgroundColor: slide.accentBg,
                            color: slide.accentColor,
                            border: `1px solid ${slide.accentColor}40`,
                          }}
                        >
                          <span
                            className="promo-eyebrow-dot"
                            style={{ backgroundColor: slide.accentColor }}
                            aria-hidden="true"
                          />
                          {slide.eyebrow}
                        </div>

                        <h2 className="promo-headline">{slide.headline}</h2>

                        <p className="promo-sub">{slide.sub}</p>

                        <div className="promo-actions">
                          <Link
                            href={slide.ctaHref}
                            className="promo-cta"
                            tabIndex={isCurrent ? 0 : -1}
                          >
                            <span>{slide.cta}</span>
                            <svg
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <line x1="5" y1="12" x2="19" y2="12" />
                              <polyline points="12 5 19 12 12 19" />
                            </svg>
                          </Link>
                        </div>
                      </div>

                      {/* Right Zone: Equipment Visual Showcase */}
                      <div className="promo-visual">
                        {loadedSlides.has(idx) && (
                          <Image
                            src={slide.image}
                            alt=""
                            className="promo-visual-img"
                            width={800}
                            height={500}
                            sizes="(max-width: 1024px) 50vw, 640px"
                          />
                        )}
                        <div className="promo-visual-fade" aria-hidden="true" />
                      </div>
                    </div>
                  </div>
                );
              }

              /* ── TYPE 3: Customer Search & Contact ── */
              return (
                <div
                  key={slide.id}
                  className={`hero-slide hero-slide-2 ${isCurrent ? 'is-active' : ''}`}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={slide.ariaLabel}
                  aria-hidden={!isCurrent}
                >
                  {loadedSlides.has(idx) && (
                    <Image
                      src={slide.image}
                      alt=""
                      className="hero-slide-bg hero-slide-2-bg"
                      width={1400}
                      height={500}
                      sizes="(max-width: 1440px) 100vw, 1400px"
                    />
                  )}
                  <div className="hero-slide-2-overlay" aria-hidden="true" />
                  <div className="hero-slide-2-content">
                    <h2 className="hero-slide-2-headline">{slide.headline}</h2>
                    <div className="hero-slide-2-actions">
                      <Link
                        href={slide.ctaHref}
                        className="hero-contact-cta"
                        tabIndex={isCurrent ? 0 : -1}
                      >
                        {slide.cta}
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Previous Slide Arrow */}
          <button
            type="button"
            className="promo-arrow promo-arrow-prev"
            onClick={prev}
            aria-label="Previous slide"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          {/* Next Slide Arrow */}
          <button
            type="button"
            className="promo-arrow promo-arrow-next"
            onClick={next}
            aria-label="Next slide"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          {/* Pagination Indicators (6 dots) */}
          <div className="promo-dots" role="tablist" aria-label="Slide selectors">
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={active === idx}
                aria-label={`Go to slide ${idx + 1}`}
                className={`promo-dot ${active === idx ? 'promo-dot-active' : ''}`}
                onClick={() => goTo(idx)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

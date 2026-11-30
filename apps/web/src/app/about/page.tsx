import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Breadcrumb } from '../../components/Breadcrumb';
import { AboutMotionObserver } from '../../components/AboutMotionObserver';

export const metadata: Metadata = {
  title: 'About Us — Jain Telecom',
  description:
    'Learn about Jain Telecom, established around 1998 — a multi-category product and technical solutions company focused on practical options and long-term relationships.',
};

const JOURNEY_STEPS = [
  {
    phase: 'Around 1998',
    title: 'Foundation',
    summary:
      'Jain Telecom began its journey around 1998, focusing on dependable products and attentive service for everyday customer requirements.',
  },
  {
    phase: 'Growth Phases',
    title: 'Challenges & Opportunities',
    summary:
      'Over the years, the business navigated different market challenges and growth phases, gaining practical experience across changing customer needs.',
  },
  {
    phase: 'Continuous Adaptation',
    title: 'Evolving with the Market',
    summary:
      'As technology and business demands shifted, Jain Telecom continued adapting its operations and capabilities to stay relevant and responsive.',
  },
  {
    phase: 'Multi-Category Reach',
    title: 'Expanding Solutions',
    summary:
      'Expanded its product and solution offerings over time across power, security, networking, communication, and electronics.',
  },
  {
    phase: 'Ongoing Commitment',
    title: 'Long-Term Relationships',
    summary:
      'Remains focused on building steady, reliable relationships with customers and business partners through one accessible platform.',
  },
];

const SOLUTION_AREAS = [
  {
    title: 'Power and Energy Solutions',
    description:
      'Practical backup power, batteries, inverters, and energy systems tailored to operational continuity.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
  },
  {
    title: 'CCTV and Security Solutions',
    description:
      'Surveillance cameras, recording systems, and site monitoring options suited to commercial and residential needs.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    title: 'Networking and IT Solutions',
    description:
      'Switches, routers, structured cabling, storage, and IT rack infrastructure for dependable connectivity.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
        <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
        <line x1="6" y1="6" x2="6.01" y2="6" />
        <line x1="6" y1="18" x2="6.01" y2="18" />
      </svg>
    ),
  },
  {
    title: 'Communication Solutions',
    description:
      'EPABX exchange systems, intercom setups, and office telephony options for clear internal and external communication.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    ),
  },
  {
    title: 'Electronics and Appliances',
    description:
      'Commercial displays, climate control, water purification, and utility appliances for workplaces and projects.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
  },
  {
    title: 'Other Technical and Hardware Solutions',
    description:
      'Supporting hardware, safety lighting, accessories, and specialized technical requirements sourced to fit your use case.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    ),
  },
];

const APPROACH_PRINCIPLES = [
  {
    title: 'Understanding Actual Requirements',
    detail:
      'We start by listening carefully to what your site, team, or project truly needs before suggesting any equipment.',
  },
  {
    title: 'Offering Relevant Options',
    detail:
      'Instead of overwhelming you, we present focused product and solution choices matched to your use case.',
  },
  {
    title: 'Helping Identify Suitable Solutions',
    detail:
      'Our team helps compare options clearly so you can select the solution that fits your operational goals.',
  },
  {
    title: 'Practical & Cost-Effective Focus',
    detail:
      'We prioritize sensible, reliable options that balance performance, usability, and overall cost.',
  },
  {
    title: 'Reliable Long-Term Relationships',
    detail:
      'Every enquiry is approached with consistency and transparency aimed at building lasting trust.',
  },
];

const MISSION_POINTS = [
  'Making multiple product and technical solutions accessible through one platform.',
  'Understanding customer needs thoroughly before recommending solutions.',
  'Providing suitable purchase and rental options wherever available.',
  'Building customer trust through attentive service and dependable business relationships.',
];

export default function AboutPage() {
  return (
    <div className="about-page">
      <AboutMotionObserver />
      {/* ── HERO & COMPANY INTRODUCTION ─────────────────────────────────── */}
      <section className="about-hero-section">
        <div className="page-container">
          <Breadcrumb items={[{ label: 'About Us' }]} />

          <div className="about-hero-card">
            <div className="about-hero-copy">
              <h1 className="about-hero-title">
                About Jain Telecom
              </h1>
              <p className="about-hero-lead">
                A multi-category product and technical solutions company established around{' '}
                <strong>1998</strong>, bringing diverse hardware, technologies, and practical
                solutions together on one accessible platform.
              </p>
              <p className="about-hero-body">
                Across different business challenges and growth phases, Jain Telecom has continued
                to adapt, evolve, and expand its capabilities—helping customers explore requirements
                and find dependable solutions without navigating fragmented vendors.
              </p>
              <div className="about-hero-actions">
                <Link href="/categories" className="btn btn-primary">
                  Explore Solution Areas
                </Link>
                <Link href="/contact" className="btn btn-outline">
                  Share Your Requirement
                </Link>
              </div>
            </div>

            <div className="about-hero-media">
              <Image
                priority
                width={960}
                height={720}
                sizes="(max-width: 900px) 100vw, 600px"
                src="/about/about-hero-consult.jpg"
                alt="Jain Telecom technical specialists consulting over deployment plans with networking and security equipment"
                className="about-hero-img"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── COMPANY INTRODUCTION DETAIL ─────────────────────────────────── */}
      <section className="about-section about-surface-alt" aria-labelledby="intro-heading">
        <div className="page-container">
          <div className="about-split-grid">
            <div className="about-media-frame" data-reveal="">
              <Image
                width={960}
                height={720}
                sizes="(max-width: 900px) 100vw, 600px"
                src="/about/about-solutions-gallery.jpg"
                alt="Multi-category power backup, CCTV surveillance, networking rack, and office communication solutions arranged side by side"
                className="about-feature-img"
                loading="lazy"
              />
            </div>

            <div className="about-intro-content" data-reveal="" style={{ '--stagger': 1 } as React.CSSProperties}>
              <h2 id="intro-heading" className="about-section-heading">
                Multiple Products &amp; Technical Solutions Under One Roof
              </h2>
              <p className="about-prose">
                Founded around 1998, Jain Telecom has grown through decades of real-world market
                shifts by staying close to customer requirements. Rather than remaining limited to a
                single product line, the company steadily widened its scope as business and
                infrastructure needs evolved.
              </p>
              <p className="about-prose">
                Today, Jain Telecom serves as a multi-category solutions platform where customers
                can explore relevant technologies, discuss project or workplace needs, and receive
                straightforward guidance on suitable options—whether for purchase or rental where
                available.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── OUR JOURNEY ─────────────────────────────────────────────────── */}
      <section className="about-section" aria-labelledby="journey-heading">
        <div className="page-container">
          <div className="about-section-intro" data-reveal="">
            <h2 id="journey-heading" className="about-section-heading">
              Our Journey
            </h2>
            <p className="about-section-sub">
              Steady evolution since around 1998—shaped by adaptability, practical experience, and
              lasting relationships.
            </p>
          </div>

          <ol className="about-timeline">
            {JOURNEY_STEPS.map((item, idx) => (
              <li
                key={item.title}
                className="about-timeline-item"
                data-reveal=""
                style={{ '--stagger': idx } as React.CSSProperties}
              >
                <div className="about-timeline-marker" aria-hidden="true">
                  <span>{idx + 1}</span>
                </div>
                <div className="about-timeline-card">
                  <div className="about-timeline-phase">{item.phase}</div>
                  <h3 className="about-timeline-title">{item.title}</h3>
                  <p className="about-timeline-desc">{item.summary}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── WHAT WE DO ──────────────────────────────────────────────────── */}
      <section className="about-section about-surface-alt" aria-labelledby="what-we-do-heading">
        <div className="page-container">
          <div className="about-section-intro" data-reveal="">
            <h2 id="what-we-do-heading" className="about-section-heading">
              What We Do
            </h2>
            <p className="about-section-sub">
              Jain Telecom follows a multi-category solutions approach. Customers can approach us
              with their requirements, and our team helps identify suitable products and technical
              options across six core domains.
            </p>
          </div>

          <div className="about-solutions-grid">
            {SOLUTION_AREAS.map((area, idx) => (
              <div
                key={area.title}
                className="about-solution-card"
                data-reveal=""
                style={{ '--stagger': idx } as React.CSSProperties}
              >
                <div className="about-solution-icon">{area.icon}</div>
                <h3 className="about-solution-title">{area.title}</h3>
                <p className="about-solution-desc">{area.description}</p>
              </div>
            ))}
          </div>

          <div className="about-inline-note" data-reveal="" style={{ '--stagger': 2 } as React.CSSProperties}>
            <p>
              Have a specific operational or technical requirement? Our team reviews your needs and
              helps identify the right category and solution path.
            </p>
            <Link href="/categories" className="btn btn-primary btn-sm">
              Browse Categories &amp; Enquire
            </Link>
          </div>
        </div>
      </section>

      {/* ── OUR APPROACH ────────────────────────────────────────────────── */}
      <section className="about-section" aria-labelledby="approach-heading">
        <div className="page-container">
          <div className="about-approach-layout">
            <div className="about-approach-left" data-reveal="">
              <h2 id="approach-heading" className="about-section-heading">
                Our Approach
              </h2>
              <p className="about-prose">
                Choosing the right technical equipment starts with clarity. We focus on
                understanding how a product will be used before recommending options, ensuring
                every suggestion is practical, reliable, and cost-effective.
              </p>

              <div className="about-media-frame" style={{ marginTop: '1.5rem' }}>
                <Image
                  width={960}
                  height={720}
                  sizes="(max-width: 900px) 100vw, 600px"
                  src="/how-it-works/step-02-choose-duration.jpg"
                  alt="Planning customer equipment requirements and practical deployment schedules"
                  className="about-feature-img"
                  loading="lazy"
                />
              </div>
            </div>

            <div className="about-principles-list">
              {APPROACH_PRINCIPLES.map((principle, idx) => (
                <div
                  key={principle.title}
                  className="about-principle-row"
                  data-reveal=""
                  style={{ '--stagger': idx } as React.CSSProperties}
                >
                  <div className="about-principle-index" aria-hidden="true">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div>
                    <h3 className="about-principle-title">{principle.title}</h3>
                    <p className="about-principle-desc">{principle.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── OUR VISION & OUR MISSION ────────────────────────────────────── */}
      <section className="about-section about-surface-alt" aria-labelledby="vision-mission-heading">
        <div className="page-container">
          <h2 id="vision-mission-heading" className="sr-only">
            Our Vision and Our Mission
          </h2>

          <div className="about-vm-grid">
            <article className="about-vm-card" data-reveal="" style={{ '--stagger': 0 } as React.CSSProperties}>
              <div className="about-vm-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </div>
              <h2 className="about-vm-title">Our Vision</h2>
              <p className="about-prose">
                To grow Jain Telecom into a trusted, multi-category solutions destination—continuing
                to expand our reach, strengthen our product and technical solution offerings, and
                build a reliable network of business and channel partners.
              </p>
            </article>

            <article className="about-vm-card" data-reveal="" style={{ '--stagger': 1 } as React.CSSProperties}>
              <div className="about-vm-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <circle cx="12" cy="12" r="6" />
                  <circle cx="12" cy="12" r="2" />
                </svg>
              </div>
              <h2 className="about-vm-title">Our Mission</h2>
              <ul className="about-mission-list">
                {MISSION_POINTS.map((point) => (
                  <li key={point}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* ── CLOSING CALL TO ACTION ──────────────────────────────────────── */}
      <section className="about-section">
        <div className="page-container">
          <div className="about-cta-band" data-reveal="">
            <div className="about-cta-text">
              <h2 className="about-cta-title">Looking for the Right Technical Solution?</h2>
              <p className="about-cta-desc">
                Explore our solution categories or connect with the Jain Telecom team to discuss
                your requirements and available purchase or rental options.
              </p>
            </div>
            <div className="about-cta-actions">
              <Link href="/contact" className="btn btn-primary">
                Contact Jain Telecom
              </Link>
              <Link href="/companies" className="btn btn-outline">
                View Partner Brands
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

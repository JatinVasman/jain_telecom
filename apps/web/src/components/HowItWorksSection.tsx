'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';

interface StepData {
  num: string;
  shortLabel: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
}

const STEPS: StepData[] = [
  {
    num: '01',
    shortLabel: 'Select',
    title: 'Select Equipment',
    description: 'Browse verified networking, telecom, and surveillance gear with transparent specs.',
    imageSrc: '/how-it-works/step-01-select-equipment.jpg',
    imageAlt: 'Enterprise Ethernet switches, rack-mounted hardware, and precision blue and yellow cabling',
  },
  {
    num: '02',
    shortLabel: 'Duration',
    title: 'Choose Duration',
    description: 'Flexible daily, weekly, or monthly tenure with zero lock-in contracts.',
    imageSrc: '/how-it-works/step-02-choose-duration.jpg',
    imageAlt: 'Flexible equipment rental tenure planning on modern executive desk with schedule and calendar',
  },
  {
    num: '03',
    shortLabel: 'Dispatch',
    title: 'Fast Dispatch',
    description: 'Bench-tested hardware delivered directly to your site, ready for immediate deployment.',
    imageSrc: '/how-it-works/step-03-fast-dispatch.jpg',
    imageAlt: 'Tested networking hardware packed securely in rugged protective flight case ready for dispatch',
  },
  {
    num: '04',
    shortLabel: 'Return',
    title: 'Return & Refund',
    description: 'Hassle-free reverse pickup with prompt security deposit release.',
    imageSrc: '/how-it-works/step-04-return-refund.jpg',
    imageAlt: 'Hardware inspection, testing, and return verification by certified technician',
  },
];

export const HowItWorksSection: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setIsReducedMotion(e.matches);
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, []);

  useEffect(() => {
    if (isPaused) return;

    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % STEPS.length);
    }, 4000);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const goToStep = useCallback((stepIndex: number) => {
    setActiveStep(stepIndex);
  }, []);

  const prevStep = useCallback(() => {
    setActiveStep((prev) => (prev - 1 + STEPS.length) % STEPS.length);
  }, []);

  const nextStep = useCallback(() => {
    setActiveStep((prev) => (prev + 1) % STEPS.length);
  }, []);

  return (
    <section
      id="how-it-works"
      className={`how-renting-works-section ${isReducedMotion ? 'reduced-motion' : ''}`}
      aria-label="How Renting Works"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="how-renting-works-sticky">
        {/* Section Header & Subtitle */}
        <div className="how-renting-works-header">
          <h2 className="section-title">How Renting Works</h2>
          <p className="section-desc">
            Four straightforward steps from selection to on-site delivery and return.
          </p>

          {/* Progress Step Selector: 01 — 02 — 03 — 04 */}
          <nav
            className="how-renting-works-nav"
            aria-label="Rental process navigation"
          >
            {STEPS.map((step, idx) => (
              <React.Fragment key={step.num}>
                <button
                  type="button"
                  onClick={() => goToStep(idx)}
                  className={`progress-step-btn ${activeStep === idx ? 'active' : ''}`}
                  aria-label={`Step ${step.num}: ${step.title}`}
                  aria-current={activeStep === idx ? 'step' : undefined}
                >
                  <span className="progress-step-num">{step.num}</span>
                  <span className="progress-step-label">{step.shortLabel}</span>
                </button>
                {idx < STEPS.length - 1 && (
                  <span className="progress-step-divider" aria-hidden="true">
                    —
                  </span>
                )}
              </React.Fragment>
            ))}
          </nav>
        </div>

        {/* Cards Stage */}
        <div className="how-renting-works-stage" role="region" aria-live="polite">
          {STEPS.map((step, idx) => {
            const isActive = activeStep === idx;
            return (
              <article
                key={step.num}
                className={`scroll-card step-${idx} ${isActive ? 'is-active-card' : ''}`}
                style={{
                  zIndex: isActive ? 2 : 1,
                  opacity: isActive ? 1 : 0,
                  transform: isActive
                    ? 'translate3d(0, 0, 0) scale(1)'
                    : 'translate3d(0, 14px, 0) scale(0.985)',
                  pointerEvents: isActive ? 'auto' : 'none',
                  transition:
                    'opacity 0.45s ease, transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.35s ease',
                }}
                aria-hidden={!isActive}
                aria-label={`Step ${step.num}: ${step.title}`}
              >
                {/* Main photographic image */}
                <div className="scroll-card-image-box">
                  <Image
                    src={step.imageSrc}
                    alt={step.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 960px"
                    priority
                    className="scroll-card-image"
                  />
                </div>

                {/* Lightweight Information Strip */}
                <div className="scroll-card-info-strip">
                  <div className="scroll-card-info-header">
                    <span className="scroll-card-num">{step.num}</span>
                    <h3 className="scroll-card-title">{step.title}</h3>
                  </div>
                  <p className="scroll-card-desc">{step.description}</p>
                </div>
              </article>
            );
          })}

          <button
            type="button"
            className="promo-arrow promo-arrow-prev"
            onClick={prevStep}
            aria-label="Previous step"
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

          <button
            type="button"
            className="promo-arrow promo-arrow-next"
            onClick={nextStep}
            aria-label="Next step"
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
        </div>
      </div>
    </section>
  );
};

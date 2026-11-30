'use client';

import { useEffect } from 'react';

export function AboutMotionObserver() {
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const targets = Array.from(
      document.querySelectorAll<HTMLElement>('.about-page [data-reveal]'),
    );

    if (targets.length === 0) return;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.setAttribute('data-reveal', 'settled'));
      return;
    }

    const timeouts: number[] = [];
    const viewportThreshold = window.innerHeight * 0.94;

    const revealElement = (el: HTMLElement) => {
      const staggerRaw = el.style.getPropertyValue('--stagger');
      const stagger = Number.parseInt(staggerRaw || '0', 10) || 0;
      el.setAttribute('data-reveal', 'visible');

      const settleDelay = 580 + stagger * 70;
      const tid = window.setTimeout(() => {
        el.setAttribute('data-reveal', 'settled');
      }, settleDelay);
      timeouts.push(tid);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          revealElement(el);
          observer.unobserve(el);
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -36px 0px',
      },
    );

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= viewportThreshold) {
        el.setAttribute('data-reveal', 'settled');
      } else {
        el.setAttribute('data-reveal', 'pending');
        observer.observe(el);
      }
    });

    return () => {
      observer.disconnect();
      timeouts.forEach((tid) => window.clearTimeout(tid));
    };
  }, []);

  return null;
}


'use client';

import { useEffect } from 'react';

export function HomeScrollController() {
  useEffect(() => {
    const chapterLinks = Array.from(
      document.querySelectorAll<HTMLAnchorElement>('.chapter-nav a'),
    );
    const header = document.querySelector<HTMLElement>('.site-header');
    const heroIllo = document.querySelector<HTMLElement>('.hero-illo-wrap');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const offset = window.innerHeight * 0.4;
      const sections = Array.from(document.querySelectorAll<HTMLElement>('.chapter'));
      if (!sections.length) return;

      const current =
        sections.findLast((section) => section.getBoundingClientRect().top <= offset) ??
        sections[0];

      for (const link of chapterLinks) {
        const active = link.hash === `#${current.id}`;
        link.classList.toggle('is-current', active);
        if (active) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      }

      document.body.classList.toggle('on-light', current.classList.contains('light-section'));

      if (header) {
        const headerSection =
          sections.findLast(
            (section) => section.getBoundingClientRect().top <= header.offsetHeight,
          ) ?? sections[0];
        header.classList.toggle(
          'is-light',
          headerSection.classList.contains('light-section'),
        );
        header.classList.toggle('scrolled', window.scrollY > 40);
      }

      if (heroIllo) {
        const sheetOpen = document.body.dataset.sheetOpen === 'true';
        if (!reducedMotion.matches && !sheetOpen && window.scrollY < window.innerHeight * 1.2) {
          const progress = Math.min(window.scrollY / window.innerHeight, 1);
          heroIllo.style.transform = `translateY(${progress * 26}px) scale(${1 + progress * 0.03})`;
        } else {
          heroIllo.style.transform = '';
        }
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', updateScroll);
    reducedMotion.addEventListener('change', updateScroll);
    updateScroll();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', updateScroll);
      reducedMotion.removeEventListener('change', updateScroll);
      document.body.classList.remove('on-light');
    };
  }, []);

  return null;
}

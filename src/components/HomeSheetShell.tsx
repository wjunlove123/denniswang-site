'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { SectionBodyById } from '@/components/SectionViews';
import {
  profile,
  sheetSections,
  siteMeta,
  type SheetSectionId,
} from '@/data/site';
import type { ArticleSummary } from '@/lib/content';
import { getNextTrapFocusTarget } from '@/lib/focusTrap';
import { parseSheetHash, toSheetHash } from '@/lib/sheetHash';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), summary, input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface HomeSheetShellProps {
  daily: ArticleSummary[];
  notes: ArticleSummary[];
  initialSheet?: SheetSectionId | null;
}

export function HomeSheetShell({
  daily,
  notes,
  initialSheet = null,
}: HomeSheetShellProps) {
  const [activeSheet, setActiveSheet] = useState<SheetSectionId | null>(
    initialSheet,
  );
  const [litIndex, setLitIndex] = useState<SheetSectionId>('services');
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const triggerRefs = useRef<Partial<Record<SheetSectionId, HTMLButtonElement | null>>>({});
  const lastTriggerRef = useRef<SheetSectionId | null>(initialSheet);
  const isOpen = activeSheet !== null;

  const openSheet = useCallback((id: SheetSectionId) => {
    lastTriggerRef.current = id;
    setLitIndex(id);
    setActiveSheet(id);
    if (typeof window !== 'undefined') {
      const nextHash = toSheetHash(id);
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, '', nextHash);
      }
    }
  }, []);

  const switchSheet = useCallback((id: SheetSectionId) => {
    setActiveSheet(id);
    setLitIndex(id);
    if (typeof window !== 'undefined') {
      const nextHash = toSheetHash(id);
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, '', nextHash);
      }
    }
  }, []);

  const closeSheet = useCallback(() => {
    const returnTo = lastTriggerRef.current;
    setActiveSheet(null);
    if (typeof window !== 'undefined') {
      if (parseSheetHash(window.location.hash)) {
        window.history.replaceState(
          null,
          '',
          `${window.location.pathname}${window.location.search}`,
        );
      }
      if (returnTo) {
        window.requestAnimationFrame(() => {
          triggerRefs.current[returnTo]?.focus();
        });
      }
    }
  }, []);

  useEffect(() => {
    const syncFromHash = () => {
      const parsed = parseSheetHash(window.location.hash);
      setActiveSheet(parsed);
      if (parsed) {
        lastTriggerRef.current = parsed;
        setLitIndex(parsed);
      }
    };

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      delete document.body.dataset.sheetOpen;
      document.body.style.overflow = '';
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.dataset.sheetOpen = 'true';
    document.body.style.overflow = 'hidden';

    const occluded = Array.from(
      document.querySelectorAll<HTMLElement>(
        '.site-header, .chapter-nav, .chapter',
      ),
    );
    const savedState = occluded.map((el) => ({
      el,
      inert: el.inert,
      ariaHidden: el.getAttribute('aria-hidden'),
    }));

    for (const el of occluded) {
      el.inert = true;
      el.setAttribute('aria-hidden', 'true');
    }

    const focusTimer = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeSheet();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.getClientRects().length > 0);
        const next = getNextTrapFocusTarget(
          focusables,
          document.activeElement as HTMLElement | null,
          event.shiftKey,
        );
        if (next) {
          event.preventDefault();
          next.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      for (const item of savedState) {
        item.el.inert = item.inert;
        if (item.ariaHidden === null) {
          item.el.removeAttribute('aria-hidden');
        } else {
          item.el.setAttribute('aria-hidden', item.ariaHidden);
        }
      }
      delete document.body.dataset.sheetOpen;
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, closeSheet]);

  const activeMeta = activeSheet
    ? sheetSections.find((item) => item.id === activeSheet) ?? null
    : null;

  return (
    <>
      <section
        className="hero chapter dark-section riso-grain-dark"
        id="home"
        aria-labelledby="hero-title"
      >
        <div className="hero-grid">
          <div className="hero-left">
            <p className="hero-greeting" lang="en">
              hello, i&rsquo;m {profile.name}
            </p>
            <p className="hero-eyebrow">
              <span className="small-cross" aria-hidden="true">
                +
              </span>{' '}
              {siteMeta.heroEyebrow}
            </p>
            <h1 id="hero-title" className="hero-title">
              <span>{siteMeta.heroTitleLines[0]}</span>
              <br />
              <span>
                {siteMeta.heroTitleLines[1]}
                <span className="hero-period">。</span>
              </span>
            </h1>
            <p className="hero-role" lang="en">
              {siteMeta.heroRole}
            </p>

            <nav className="hero-index" aria-label="快捷分栏目录">
              <ul>
                {sheetSections.map((section) => {
                  const isLit = litIndex === section.id;
                  return (
                    <li key={section.id}>
                      <button
                        ref={(el) => {
                          triggerRefs.current[section.id] = el;
                        }}
                        type="button"
                        className={
                          isLit ? 'hero-index-btn is-lit' : 'hero-index-btn'
                        }
                        onMouseEnter={() => setLitIndex(section.id)}
                        onFocus={() => setLitIndex(section.id)}
                        onClick={() => openSheet(section.id)}
                      >
                        <span className="hero-numeral" lang="en" aria-hidden="true">
                          {section.numeral}
                        </span>
                        <span className="hero-index-label">{section.label}</span>
                        <span className="hero-index-arrow" aria-hidden="true">
                          ↗
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <div className="hero-right">
            <div className="hero-illo-wrap">
              <img
                src="/assets/riso/hero-desk-lamp.png"
                alt="深夜值班台灯与复古示波器终端孔版油印插画"
                width={1152}
                height={864}
                decoding="async"
                fetchPriority="high"
              />
            </div>
          </div>
        </div>

        <div className="hero-bottom">
          <a className="scroll-link" href="#services">
            <span className="scroll-line" aria-hidden="true" />
            向下浏览完整六章 <span aria-hidden="true">↓</span>
          </a>
          <p className="hero-topics">
            {siteMeta.heroFooterTopics.map((topic, index) => (
              <span key={topic}>
                {index > 0 ? <span className="hero-topic-sep">·</span> : null}
                {topic}
              </span>
            ))}
          </p>
        </div>
      </section>

      {activeSheet && activeMeta ? (
        <div
          ref={dialogRef}
          className="sheet-overlay riso-grain-paper"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`sheet-${activeSheet}-title`}
        >
          <div className="sheet-bar-wrap">
            <div className="sheet-bar">
              <button
                type="button"
                className="sheet-brand"
                onClick={closeSheet}
                aria-label="返回首页封面"
              >
                <span className="brand-monogram" aria-hidden="true">
                  <span className="brand-bracket">[</span>
                  <span>{siteMeta.brandMark}</span>
                  <span className="brand-bracket">]</span>
                </span>
                <span className="sheet-brand-name">{profile.name}</span>
              </button>

              <div className="sheet-tabs" role="group" aria-label="分栏切换">
                {sheetSections.map((section) => {
                  const isActive = section.id === activeSheet;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      className={isActive ? 'sheet-tab is-active' : 'sheet-tab'}
                      aria-pressed={isActive}
                      onClick={() => switchSheet(section.id)}
                    >
                      {section.tabLabel}
                    </button>
                  );
                })}
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                className="sheet-close"
                onClick={closeSheet}
                aria-label="关闭分栏"
              >
                ×
              </button>
            </div>
            <div className="riso-rule" aria-hidden="true" />
          </div>

          <div className="sheet-body">
            <header className="sheet-head">
              <div className="sheet-head-copy">
                <p className="sheet-index" lang="en">
                  {activeMeta.indexLabel}
                </p>
                <h2 id={`sheet-${activeSheet}-title`} className="sheet-title">
                  {activeMeta.title}
                </h2>
                <p className="sheet-lede">{activeMeta.lede}</p>
              </div>
              <div className="sheet-head-illo">
                <img
                  className="sheet-spot-illo"
                  src={activeMeta.illustration}
                  alt={activeMeta.illustrationAlt}
                  width={1024}
                  height={1024}
                  decoding="async"
                />
              </div>
            </header>

            <div className="sheet-content">
              <SectionBodyById
                sectionId={activeSheet}
                daily={daily}
                notes={notes}
                surface="paper"
                context="sheet"
              />
            </div>

            <footer className="sheet-foot">
              <button
                type="button"
                className="sheet-back riso-link"
                onClick={closeSheet}
              >
                ← 返回封面
              </button>
            </footer>
          </div>
        </div>
      ) : null}
    </>
  );
}

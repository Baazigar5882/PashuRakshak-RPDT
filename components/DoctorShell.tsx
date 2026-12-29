'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';
import { useTheme } from '@/components/ThemeContext';
import type { Language } from '@/lib/i18n';

export interface DoctorShellProps {
  children: React.ReactNode;
  activeCaseCount?: number;
}

const LANG_OPTIONS: { id: Language; short: string }[] = [
  { id: 'en', short: 'EN' },
  { id: 'kn', short: 'ಕನ್ನಡ' },
  { id: 'hi', short: 'हिन्दी' },
];

export function DoctorShell({
  children,
  activeCaseCount,
}: DoctorShellProps) {
  const pathname = usePathname();
  const { lang, setLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [liveCaseCount, setLiveCaseCount] = useState<number>(
    activeCaseCount ?? 2
  );

  useEffect(() => {
    if (typeof activeCaseCount === 'number') {
      setLiveCaseCount(activeCaseCount);
      return;
    }
    let active = true;
    fetch('/api/doctor/cases', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          json: {
            kpis?: {
              pendingReviewsCount?: number;
              scheduledVisitsTodayCount?: number;
            };
          } | null
        ) => {
          if (active && json?.kpis) {
            const count =
              (json.kpis.pendingReviewsCount ?? 0) +
              (json.kpis.scheduledVisitsTodayCount ?? 0);
            setLiveCaseCount(count);
          }
        }
      )
      .catch(() => {
        // Keep fallback count silently
      });
    return () => {
      active = false;
    };
  }, [activeCaseCount, pathname]);

  const doctorNavItems = [
    {
      label: t.nav.caseQueue,
      mobileLabel: t.nav.mobileCases,
      href: '/doctor/dashboard',
      showCaseBadge: true,
      icon: (active: boolean) => (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={active ? 2.2 : 1.75}
          className="h-5 w-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
          />
        </svg>
      ),
    },
    {
      label: t.nav.farmsHerds,
      mobileLabel: t.nav.mobileFarms,
      href: '/doctor/farms',
      showCaseBadge: false,
      icon: (active: boolean) => (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={active ? 2.2 : 1.75}
          className="h-5 w-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6h-5v6H4a1 1 0 01-1-1v-9.5z"
          />
        </svg>
      ),
    },
    {
      label: t.nav.prescriptionsVisits,
      mobileLabel: t.nav.mobileVisits,
      href: '/doctor/visits',
      showCaseBadge: false,
      icon: (active: boolean) => (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={active ? 2.2 : 1.75}
          className="h-5 w-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      ),
    },
    {
      label: t.nav.outbreakAlerts,
      mobileLabel: t.nav.mobileAlerts,
      href: '/doctor/alerts',
      showCaseBadge: false,
      icon: (active: boolean) => (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={active ? 2.2 : 1.75}
          className="h-5 w-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
          />
        </svg>
      ),
    },
  ];

  const themeIcon =
    theme === 'alabaster' ? (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-3.5 w-3.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 11.5A6.5 6.5 0 018.5 3.5a6.5 6.5 0 108 8z" />
      </svg>
    ) : (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-3.5 w-3.5">
        <circle cx="10" cy="10" r="3.5" />
        <path strokeLinecap="round" d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M15.7 4.3l-1.4 1.4M5.7 14.3l-1.4 1.4" />
      </svg>
    );

  return (
    <div className="w-full min-h-screen flex flex-col md:flex-row bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Left Sidebar (256px, flush left) */}
      <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)] sticky top-0 h-screen theme-surface">
        {/* Brand & Doctor Badge */}
        <div className="px-5 py-5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[var(--accent)] text-[var(--accent-text)] text-xs font-bold tracking-tight">
              PR
            </span>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-[var(--text-primary)] leading-tight">
                {t.common.appName}
              </h1>
              <p className="text-[11px] font-semibold text-[var(--accent)] mt-0.5">
                {t.nav.vetPortalLabel}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                Dr. S. Kulkarni
              </p>
              <span className="rounded bg-[var(--status-ok-bg)] border border-[var(--status-ok-border)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--status-ok-text)]">
                {t.dashboard.active}
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Govt. Vet Officer • Kengeri
            </p>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <div className="flex-1 py-4">
          <p className="px-5 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t.nav.vetCommand}
          </p>
          <nav aria-label="Doctor sidebar navigation" className="space-y-1">
            {doctorNavItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href === '/doctor/dashboard' &&
                  pathname.startsWith('/doctor/cases'));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between gap-2 px-5 py-2.5 text-sm transition-all duration-150 active:scale-[0.98] motion-reduce:transition-none border-l-4 ${
                    isActive
                      ? 'border-[var(--accent)] bg-[var(--bg-subtle)] text-[var(--text-primary)] font-semibold'
                      : 'border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]/60 hover:text-[var(--text-primary)] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      className={
                        isActive
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--text-muted)]'
                      }
                    >
                      {item.icon(isActive)}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>

                  {item.showCaseBadge && liveCaseCount > 0 && (
                    <span
                      title={`${liveCaseCount} active cases`}
                      className="shrink-0 rounded-md border border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--status-warn-text)] tabular-nums"
                    >
                      {liveCaseCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Theme Switcher, Language Switcher & Switch Role Footer */}
        <div className="p-4 border-t border-[var(--border-subtle)] space-y-2.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center justify-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-primary)] active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 cursor-pointer"
              title="Switch Theme"
            >
              {themeIcon}
              <span>{theme === 'alabaster' ? 'Slate Field' : 'Alabaster'}</span>
            </button>

            <div className="flex-1 grid grid-cols-3 gap-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLang(opt.id)}
                  className={`rounded py-1 text-[10px] font-semibold active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 ease-out cursor-pointer ${
                    lang === opt.id
                      ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {opt.short}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-sm bg-[var(--accent)]" />
              <span className="font-medium text-[var(--text-primary)]">
                Kengeri Dispensary
              </span>
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">
              {t.common.synced}
            </span>
          </div>

          <Link
            href="/login"
            className="block text-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            {t.nav.switchRoleSignOut}
          </Link>
        </div>
      </aside>

      {/* Mobile Compact Top Header */}
      <header className="md:hidden sticky top-0 z-20 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] px-4 py-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0 flex items-center gap-2">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--accent)] text-[var(--accent-text)] text-xs font-bold">
            PR
          </span>
          <div className="min-w-0">
            <h1 className="text-sm font-bold tracking-tight text-[var(--text-primary)] truncate leading-tight">
              {t.common.appName} — {t.nav.vetPortalLabel}
            </h1>
            <p className="text-[11px] text-[var(--text-muted)] truncate">
              Dr. S. Kulkarni • Kengeri
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Switch Theme"
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1.5 text-[var(--text-primary)] cursor-pointer"
          >
            {themeIcon}
          </button>
          <div className="flex items-center gap-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5">
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLang(opt.id)}
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                  lang === opt.id
                    ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {opt.short}
              </button>
            ))}
          </div>
          <Link
            href="/login"
            className="shrink-0 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-1 text-[10px] font-semibold text-[var(--text-primary)]"
          >
            {t.nav.switchRoleShort}
          </Link>
        </div>
      </header>

      {/* Main Workspace Column */}
      <div className="flex-1 min-w-0 w-full flex flex-col">
        {/* Sticky Floating Top Utility Bar */}
        <div className="sticky top-0 z-20 bg-[var(--bg-canvas)]/90 backdrop-blur-sm border-b border-[var(--border-subtle)] px-4 py-2 md:px-6 lg:px-10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
          <div className="flex items-center gap-2 tabular-nums">
            <span className="font-semibold text-[var(--text-primary)]">
              {t.nav.weatherLabel}
            </span>
            <span className="opacity-40">|</span>
            <span>Kengeri Veterinary Block</span>
          </div>
          <div className="flex items-center gap-3 tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-sm bg-[var(--accent)]" />
              <span>{t.nav.lastSensorSync}</span>
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              className="hidden md:inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-primary)] cursor-pointer"
            >
              {themeIcon}
              <span>{theme === 'alabaster' ? 'Alabaster' : 'Slate Field'}</span>
            </button>
          </div>
        </div>

        <main
          key={pathname}
          className="field-ledger-bg flex-1 min-w-0 w-full px-4 py-5 md:px-6 lg:px-10 md:py-6 pb-24 md:pb-16 animate-page-enter motion-reduce:animate-none"
        >
          {children}
        </main>
      </div>

      {/* Floating Bottom-Right Quick Action Button (Desktop & Mobile) */}
      {!pathname.startsWith('/doctor/cases') && (
        <Link
          href={
            pathname === '/doctor/dashboard'
              ? '/doctor/alerts'
              : '/doctor/dashboard'
          }
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-30 inline-flex items-center gap-1.5 rounded-md bg-[var(--accent)] text-[var(--accent-text)] px-4 py-2.5 text-xs font-bold shadow-md hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 motion-reduce:transition-none"
        >
          <span>
            {pathname === '/doctor/dashboard'
              ? `+ ${t.nav.outbreakAlerts}`
              : t.nav.caseQueue}
          </span>
        </Link>
      )}

      {/* Mobile Fixed Bottom Navigation */}
      <nav
        aria-label="Doctor mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] grid grid-cols-4"
      >
        {doctorNavItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href === '/doctor/dashboard' &&
              pathname.startsWith('/doctor/cases'));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center py-2.5 text-xs transition-all duration-150 active:scale-[0.98] motion-reduce:transition-none border-t-2 ${
                isActive
                  ? 'border-[var(--accent)] text-[var(--accent)] font-semibold bg-[var(--bg-subtle)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium'
              }`}
            >
              {item.icon(isActive)}
              <span className="mt-1 truncate max-w-[72px]">
                {item.mobileLabel}
              </span>
              {item.showCaseBadge && liveCaseCount > 0 && (
                <span className="absolute top-1.5 right-4 rounded bg-[var(--status-warn-text)] px-1 text-[9px] font-bold text-white tabular-nums">
                  {liveCaseCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export default DoctorShell;

'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';
import type { Language } from '@/lib/i18n';

export interface AppShellProps {
  children: React.ReactNode;
  farmName?: string;
  alertCount?: number;
}

const LANG_OPTIONS: { id: Language; short: string }[] = [
  { id: 'en', short: 'EN' },
  { id: 'kn', short: 'ಕನ್ನಡ' },
  { id: 'hi', short: 'हिन्दी' },
];

export function AppShell({
  children,
  farmName = 'Ramesh Dairy Farm',
  alertCount,
}: AppShellProps) {
  const pathname = usePathname();
  const { lang, setLang, t } = useLanguage();
  const [liveAlertCount, setLiveAlertCount] = useState<number>(
    alertCount ?? 2
  );

  useEffect(() => {
    if (typeof alertCount === 'number') {
      setLiveAlertCount(alertCount);
      return;
    }
    let active = true;
    fetch('/api/herd', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { summary?: { atRisk?: number } } | null) => {
        if (active && json?.summary) {
          setLiveAlertCount(json.summary.atRisk ?? 0);
        }
      })
      .catch(() => {
        // Keep fallback count silently
      });
    return () => {
      active = false;
    };
  }, [alertCount, pathname]);

  const navItems = [
    {
      label: t.nav.dashboard,
      mobileLabel: t.nav.mobileHome,
      href: '/dashboard',
      showAlertBadge: false,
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
      label: t.nav.symptomScanner,
      mobileLabel: t.nav.mobileScan,
      href: '/scan',
      showAlertBadge: true,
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
            d="M4 7V5a1 1 0 011-1h2M20 7V5a1 1 0 00-1-1h-2M4 17v2a1 1 0 001 1h2M20 17v2a1 1 0 01-1 1h-2M7 12h10"
          />
        </svg>
      ),
    },
    {
      label: t.nav.herdRegistry,
      mobileLabel: t.nav.mobileHerd,
      href: '/herd',
      showAlertBadge: false,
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
            d="M4 6h16M4 12h16M4 18h10"
          />
        </svg>
      ),
    },
    {
      label: t.nav.vetTreatments,
      mobileLabel: t.nav.mobileVet,
      href: '/vet',
      showAlertBadge: false,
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
            d="M12 5v14M5 12h14"
          />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F4F0] text-[#1C1917]">
      <div className="max-w-6xl mx-auto min-h-screen flex flex-col md:flex-row">
        {/* Desktop Left Sidebar (240px) */}
        <aside className="hidden md:flex md:w-60 md:shrink-0 md:flex-col bg-[#FAF9F6] border-r border-[#D6D3D1] sticky top-0 h-screen">
          {/* Brand & Farm Info */}
          <div className="px-5 py-5 border-b border-[#D6D3D1]">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#166534] text-white text-xs font-bold tracking-tight">
                PR
              </span>
              <div>
                <h1 className="text-base font-bold tracking-tight text-[#1C1917] leading-none">
                  {t.common.appName}
                </h1>
                <p className="text-[11px] text-stone-500 mt-1">
                  Herd Biosecurity Portal
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-md border border-[#D6D3D1] bg-white px-3 py-2">
              <p className="text-xs font-semibold text-[#1C1917] truncate">
                {farmName}
              </p>
              <p className="text-[11px] text-stone-600 mt-0.5">
                Kengeri Rural, Bengaluru
              </p>
            </div>
          </div>

          {/* Sidebar Navigation */}
          <div className="flex-1 py-4">
            <p className="px-5 mb-2 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              {t.nav.operations}
            </p>
            <nav aria-label="Sidebar navigation" className="space-y-1">
              {navItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== '/dashboard' && pathname.startsWith(item.href));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between gap-2 px-5 py-2.5 text-sm transition-colors border-l-4 ${
                      isActive
                        ? 'border-[#166534] bg-[#F4F4F0] text-[#1C1917] font-semibold'
                        : 'border-transparent text-stone-600 hover:bg-[#F4F4F0]/60 hover:text-[#1C1917] font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span
                        className={
                          isActive ? 'text-[#166534]' : 'text-stone-500'
                        }
                      >
                        {item.icon(isActive)}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>

                    {item.showAlertBadge && liveAlertCount > 0 && (
                      <span
                        title={`${liveAlertCount} active alerts`}
                        className="shrink-0 rounded-md border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-[#B45309] tabular-nums"
                      >
                        {liveAlertCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Language Switcher & Sync Status Footer */}
          <div className="p-4 border-t border-[#D6D3D1] space-y-2.5">
            <div className="grid grid-cols-3 gap-1 rounded-md border border-[#D6D3D1] bg-white p-1">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLang(opt.id)}
                  className={`rounded py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    lang === opt.id
                      ? 'bg-[#166534] text-white'
                      : 'text-stone-600 hover:bg-[#F4F4F0]'
                  }`}
                >
                  {opt.short}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between rounded-md border border-[#D6D3D1] bg-white px-3 py-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-sm bg-[#166534]" />
                <span className="font-medium text-[#1C1917]">
                  {t.common.offlineReady}
                </span>
              </div>
              <span className="text-[11px] text-stone-500">
                {t.common.synced}
              </span>
            </div>

            <Link
              href="/login"
              className="block text-center rounded-md border border-[#D6D3D1] bg-white hover:bg-[#F4F4F0] py-1.5 text-xs font-medium text-stone-600 transition-colors"
            >
              {t.nav.switchFarmSignOut}
            </Link>
          </div>
        </aside>

        {/* Mobile Compact Top Header */}
        <header className="md:hidden sticky top-0 z-20 bg-white border-b border-[#D6D3D1] px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0 flex items-center gap-2">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#166534] text-white text-xs font-bold">
              PR
            </span>
            <div className="min-w-0">
              <h1 className="text-sm font-bold tracking-tight text-[#1C1917] truncate leading-tight">
                {t.common.appName}
              </h1>
              <p className="text-[11px] text-stone-600 truncate">{farmName}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-md border border-[#D6D3D1] bg-[#F4F4F0] p-0.5">
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLang(opt.id)}
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                  lang === opt.id
                    ? 'bg-[#166534] text-white'
                    : 'text-stone-600'
                }`}
              >
                {opt.short}
              </button>
            ))}
          </div>
        </header>

        {/* Main Workspace Column */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top Utility Bar */}
          <div className="bg-white border-b border-[#D6D3D1] px-4 py-2 md:px-8 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-600">
            <div className="flex items-center gap-2 tabular-nums">
              <span className="font-semibold text-[#1C1917]">
                {t.nav.weatherLabel}
              </span>
              <span className="text-stone-300">|</span>
              <span>{t.nav.weatherLocation}</span>
            </div>
            <div className="flex items-center gap-2 tabular-nums">
              <span className="h-1.5 w-1.5 rounded-sm bg-[#166534]" />
              <span>{t.nav.lastSensorSync}</span>
            </div>
          </div>

          <main className="flex-1 min-w-0 px-4 py-5 md:px-8 md:py-6 pb-24 md:pb-8">
            {children}
          </main>
        </div>

        {/* Mobile Fixed Bottom Navigation */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#D6D3D1] grid grid-cols-4"
        >
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center py-2.5 text-xs transition-colors border-t-2 ${
                  isActive
                    ? 'border-[#166534] text-[#166534] font-semibold bg-[#F4F4F0]'
                    : 'border-transparent text-stone-500 hover:text-[#1C1917] font-medium'
                }`}
              >
                {item.icon(isActive)}
                <span className="mt-1 truncate max-w-[72px]">
                  {item.mobileLabel}
                </span>
                {item.showAlertBadge && liveAlertCount > 0 && (
                  <span className="absolute top-1.5 right-4 rounded bg-[#B45309] px-1 text-[9px] font-bold text-white tabular-nums">
                    {liveAlertCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default AppShell;

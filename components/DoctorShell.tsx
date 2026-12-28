'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export interface DoctorShellProps {
  children: React.ReactNode;
  activeCaseCount?: number;
}

interface DoctorNavItem {
  label: string;
  mobileLabel: string;
  href: string;
  showCaseBadge?: boolean;
  icon: (active: boolean) => React.ReactNode;
}

const DOCTOR_NAV_ITEMS: DoctorNavItem[] = [
  {
    label: 'Case Queue',
    mobileLabel: 'Cases',
    href: '/doctor/dashboard',
    showCaseBadge: true,
    icon: (active) => (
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
    label: 'Farms & Herds',
    mobileLabel: 'Farms',
    href: '/doctor/farms',
    icon: (active) => (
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
    label: 'Prescriptions & Visits',
    mobileLabel: 'Visits',
    href: '/doctor/visits',
    icon: (active) => (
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
    label: 'Outbreak Map / Alerts',
    mobileLabel: 'Alerts',
    href: '/doctor/alerts',
    icon: (active) => (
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

export function DoctorShell({
  children,
  activeCaseCount,
}: DoctorShellProps) {
  const pathname = usePathname();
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

  return (
    <div className="min-h-screen bg-[#F4F4F0] text-[#1C1917]">
      <div className="max-w-6xl mx-auto min-h-screen flex flex-col md:flex-row">
        {/* Desktop Left Sidebar (240px) */}
        <aside className="hidden md:flex md:w-60 md:shrink-0 md:flex-col bg-[#FAF9F6] border-r border-[#D6D3D1] sticky top-0 h-screen">
          {/* Brand & Doctor Badge */}
          <div className="px-5 py-5 border-b border-[#D6D3D1]">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#166534] text-white text-xs font-bold tracking-tight">
                PR
              </span>
              <div>
                <h1 className="text-sm font-bold tracking-tight text-[#1C1917] leading-tight">
                  PashuRakshak
                </h1>
                <p className="text-[11px] font-semibold text-[#166534] mt-0.5">
                  Vet Portal
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-md border border-[#D6D3D1] bg-white px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#1C1917] truncate">
                  Dr. S. Kulkarni
                </p>
                <span className="rounded bg-emerald-50 border border-emerald-300 px-1.5 py-0.5 text-[10px] font-bold text-[#166534]">
                  Active
                </span>
              </div>
              <p className="text-[11px] text-stone-600 mt-0.5">
                Govt. Vet Officer • Kengeri
              </p>
            </div>
          </div>

          {/* Sidebar Navigation */}
          <div className="flex-1 py-4">
            <p className="px-5 mb-2 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Veterinary Command
            </p>
            <nav aria-label="Doctor sidebar navigation" className="space-y-1">
              {DOCTOR_NAV_ITEMS.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href === '/doctor/dashboard' &&
                    pathname.startsWith('/doctor/cases'));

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

                    {item.showCaseBadge && liveCaseCount > 0 && (
                      <span
                        title={`${liveCaseCount} active cases`}
                        className="shrink-0 rounded-md border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-[#B45309] tabular-nums"
                      >
                        {liveCaseCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Switch Role / Sign Out Footer */}
          <div className="p-4 border-t border-[#D6D3D1] space-y-2">
            <div className="flex items-center justify-between rounded-md border border-[#D6D3D1] bg-white px-3 py-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-sm bg-[#166534]" />
                <span className="font-medium text-[#1C1917]">
                  Kengeri Dispensary
                </span>
              </div>
              <span className="text-[11px] text-stone-500">Live</span>
            </div>
            <Link
              href="/login"
              className="block text-center rounded-md border border-[#D6D3D1] bg-white hover:bg-[#F4F4F0] py-1.5 text-xs font-medium text-stone-700 transition-colors"
            >
              Switch Role / Sign Out
            </Link>
          </div>
        </aside>

        {/* Mobile Compact Top Header */}
        <header className="md:hidden sticky top-0 z-20 bg-white border-b border-[#D6D3D1] px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0 flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#166534] text-white text-xs font-bold">
              PR
            </span>
            <div className="min-w-0">
              <h1 className="text-sm font-bold tracking-tight text-[#1C1917] truncate leading-tight">
                PashuRakshak — Vet Portal
              </h1>
              <p className="text-[11px] text-stone-600 truncate">
                Dr. S. Kulkarni • Kengeri
              </p>
            </div>
          </div>

          <Link
            href="/login"
            className="shrink-0 rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2.5 py-1 text-[11px] font-semibold text-[#1C1917]"
          >
            Switch Role
          </Link>
        </header>

        {/* Main Workspace Column */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top Utility Bar */}
          <div className="bg-white border-b border-[#D6D3D1] px-4 py-2 md:px-8 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-600">
            <div className="flex items-center gap-2 tabular-nums">
              <span className="font-semibold text-[#1C1917]">
                Kengeri Veterinary Block
              </span>
              <span className="text-stone-300">|</span>
              <span>28°C • 5 km Outbreak Watch Active</span>
            </div>
            <div className="flex items-center gap-2 tabular-nums">
              <span className="h-1.5 w-1.5 rounded-sm bg-[#166534]" />
              <span>Synced with Ramesh Dairy Farm</span>
            </div>
          </div>

          <main className="flex-1 min-w-0 px-4 py-5 md:px-8 md:py-6 pb-24 md:pb-8">
            {children}
          </main>
        </div>

        {/* Mobile Fixed Bottom Navigation */}
        <nav
          aria-label="Doctor mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#D6D3D1] grid grid-cols-4"
        >
          {DOCTOR_NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href === '/doctor/dashboard' &&
                pathname.startsWith('/doctor/cases'));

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
                <span className="mt-1">{item.mobileLabel}</span>
                {item.showCaseBadge && liveCaseCount > 0 && (
                  <span className="absolute top-1.5 right-4 rounded bg-[#B45309] px-1 text-[9px] font-bold text-white tabular-nums">
                    {liveCaseCount}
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

export default DoctorShell;

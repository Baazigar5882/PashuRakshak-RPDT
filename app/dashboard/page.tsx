'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import SafeImage from '@/components/SafeImage';
import { useLanguage } from '@/components/LanguageContext';
import type { Animal, AnimalStatus, FarmProfile } from '@/lib/mockStore';

interface HerdApiResponse {
  farmProfile: FarmProfile;
  summary: {
    total: number;
    healthy: number;
    atRisk: number;
    isolated: number;
  };
  animals: Animal[];
}

function getStatusBadgeClasses(status: AnimalStatus): string {
  switch (status) {
    case 'Healthy':
      return 'bg-emerald-50 text-[#166534] border-emerald-300';
    case 'At Risk':
      return 'bg-amber-50 text-[#B45309] border-amber-300';
    case 'Isolated':
      return 'bg-red-50 text-[#991B1B] border-red-300';
  }
}

function TempSparkBar({ tempF }: { tempF: number }) {
  const pct = Math.max(8, Math.min(100, ((tempF - 99) / 7) * 100));
  const baselinePct = ((101.5 - 99) / 7) * 100;
  const barColor =
    tempF >= 103.5
      ? 'bg-[#991B1B]'
      : tempF >= 102.5
      ? 'bg-[#B45309]'
      : 'bg-[#166534]';

  return (
    <div className="flex items-center gap-2">
      <div
        className="relative w-20 h-1.5 rounded-sm bg-[#EAE8E1] border border-[#D6D3D1] overflow-visible"
        title={`Current ${tempF.toFixed(1)}°F vs 101.5°F normal baseline`}
      >
        <div
          className={`h-full rounded-sm ${barColor}`}
          style={{ width: `${pct}%` }}
        />
        <span
          className="absolute -top-0.5 -bottom-0.5 w-0.5 bg-[#1C1917]"
          style={{ left: `${baselinePct}%` }}
        />
      </div>
      <span className="text-[10px] text-stone-500 tabular-nums">
        vs 101.5°F
      </span>
    </div>
  );
}

export default function DashboardPage() {
  const { t } = useLanguage();
  const [data, setData] = useState<HerdApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadHerd() {
      try {
        const res = await fetch('/api/herd', { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to load herd data');
        const json = (await res.json()) as HerdApiResponse;
        if (active) {
          setData(json);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to fetch herd status.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHerd();
    return () => {
      active = false;
    };
  }, []);

  const alerts = (data?.animals ?? []).filter((a) => a.status !== 'Healthy');

  function translateStatus(status: AnimalStatus): string {
    if (status === 'Healthy') return t.common.statusHealthy;
    if (status === 'At Risk') return t.common.statusAtRisk;
    return t.common.statusIsolated;
  }

  return (
    <AppShell
      farmName={data?.farmProfile.name ?? 'Ramesh Dairy Farm'}
      alertCount={data?.summary.atRisk}
    >
      <div className="space-y-6">
        {/* Page Header + Primary Action */}
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#D6D3D1] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              {t.dashboard.overviewLabel}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-[#1C1917] mt-0.5">
              {t.dashboard.greeting}
            </h1>
            <p className="text-xs text-stone-600 mt-1 tabular-nums">
              {data?.farmProfile.village ?? 'Kengeri Rural, Bengaluru'} •{' '}
              {data?.summary.total ?? 6}
            </p>
          </div>

          <Link
            href="/scan"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-[#166534] hover:bg-[#14532D] text-white px-4 py-2.5 text-sm font-semibold transition-colors"
          >
            <span>{t.dashboard.checkSickAnimal}</span>
            <span aria-hidden="true">→</span>
          </Link>
        </section>

        {/* Local Village Outbreak Warning Banner */}
        <section
          role="alert"
          className="bg-red-50 border border-[#991B1B] border-l-4 border-l-[#991B1B] rounded-md px-4 py-3 flex items-start gap-3"
        >
          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#991B1B] text-white text-xs font-bold">
            !
          </span>
          <div className="text-xs leading-relaxed text-[#1C1917]">
            <span className="font-bold text-[#991B1B]">
              {t.dashboard.outbreakAlertTitle}
            </span>{' '}
            {t.dashboard.outbreakAlertBody}
          </div>
        </section>

        {/* 3 Summary Metric Cards */}
        <section
          aria-label="Herd health summary"
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <div className="bg-white border border-[#D6D3D1] hover:border-stone-400 transition-colors rounded-md p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                {t.dashboard.healthy}
              </p>
              <span className="h-2.5 w-2.5 rounded-sm bg-[#166534]" />
            </div>
            <p className="mt-2 text-3xl font-bold text-[#166534] tabular-nums">
              {loading ? '—' : (data?.summary.healthy ?? 0)}
            </p>
            <p className="mt-1 text-xs text-stone-600">
              {t.dashboard.healthySub}
            </p>
          </div>

          <div className="bg-white border border-[#D6D3D1] hover:border-stone-400 transition-colors rounded-md p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                {t.dashboard.atRisk}
              </p>
              <span className="h-2.5 w-2.5 rounded-sm bg-[#B45309]" />
            </div>
            <p className="mt-2 text-3xl font-bold text-[#B45309] tabular-nums">
              {loading ? '—' : (data?.summary.atRisk ?? 0)}
            </p>
            <p className="mt-1 text-xs text-stone-600">
              {t.dashboard.atRiskSub}
            </p>
          </div>

          <div className="bg-white border border-[#D6D3D1] hover:border-stone-400 transition-colors rounded-md p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                {t.dashboard.isolated}
              </p>
              <span className="h-2.5 w-2.5 rounded-sm bg-[#991B1B]" />
            </div>
            <p className="mt-2 text-3xl font-bold text-[#991B1B] tabular-nums">
              {loading ? '—' : (data?.summary.isolated ?? 0)}
            </p>
            <p className="mt-1 text-xs text-stone-600">
              {t.dashboard.isolatedSub}
            </p>
          </div>
        </section>

        {error && (
          <div className="bg-white border border-[#991B1B] rounded-md p-3 text-xs text-[#991B1B]">
            {error}
          </div>
        )}

        {/* Main Desktop 2-Column Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Sensor & Health Alerts (2 cols) */}
          <section className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                {t.dashboard.recentAlerts}
              </h2>
              <span className="text-xs font-semibold text-stone-600 tabular-nums">
                {loading ? '...' : `${alerts.length} ${t.dashboard.active}`}
              </span>
            </div>

            {loading ? (
              <div className="bg-white border border-[#D6D3D1] rounded-md p-4 text-xs text-stone-500">
                {t.common.loading}
              </div>
            ) : alerts.length === 0 ? (
              <div className="bg-white border border-[#D6D3D1] rounded-md p-4 text-xs text-[#166534] font-medium">
                {t.dashboard.healthySub}
              </div>
            ) : (
              <div className="space-y-2.5">
                {alerts.map((animal) => {
                  const isHighRisk =
                    animal.status === 'Isolated' || animal.tempF >= 103.5;
                  return (
                    <Link
                      key={animal.tagNumber}
                      href={`/scan?tag=${animal.tagNumber}`}
                      className={`block bg-white border border-[#D6D3D1] hover:border-stone-400 border-l-4 ${
                        isHighRisk
                          ? 'border-l-[#991B1B]'
                          : 'border-l-[#B45309]'
                      } rounded-md p-3.5 transition-colors`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-16 h-16 shrink-0 rounded-md overflow-hidden">
                          <SafeImage
                            src={animal.imagePath}
                            alt={`Tag #${animal.tagNumber} ${animal.breed}`}
                            label={`#${animal.tagNumber}`}
                            variant="animal"
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-[#1C1917] truncate tabular-nums">
                              Tag #{animal.tagNumber} • {animal.breed}
                            </p>
                            <span
                              className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${getStatusBadgeClasses(
                                animal.status
                              )}`}
                            >
                              {translateStatus(animal.status)}
                            </span>
                          </div>

                          <p className="text-xs text-stone-600 mt-0.5">
                            {animal.stall} • {animal.name}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium tabular-nums">
                            <span
                              className={
                                animal.tempF >= 103.5
                                  ? 'text-[#991B1B] font-semibold'
                                  : 'text-[#B45309] font-semibold'
                              }
                            >
                              {animal.tempF.toFixed(1)}°F
                            </span>
                            <TempSparkBar tempF={animal.tempF} />
                            <span className="text-stone-300">|</span>
                            <span className="text-stone-700">
                              -{animal.activityDropPct}%
                            </span>
                            <span className="ml-auto text-[#166534] font-semibold">
                              {t.dashboard.openScanner}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* Quick Actions & Farm Biosecurity Column */}
          <aside className="space-y-4">
            <section className="bg-white border border-[#D6D3D1] rounded-md overflow-hidden">
              <div className="px-4 py-3 border-b border-[#D6D3D1] bg-[#EAE8E1]/50">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  {t.dashboard.quickOperations}
                </h2>
              </div>
              <div className="p-4 space-y-2.5">
                <Link
                  href="/herd"
                  className="block rounded-md border border-[#D6D3D1] hover:border-stone-400 bg-[#F4F4F0] px-3.5 py-3 transition-colors"
                >
                  <p className="text-sm font-bold text-[#1C1917]">
                    {t.dashboard.herdDirectory}
                  </p>
                  <p className="text-xs text-stone-600 mt-0.5 tabular-nums">
                    {data?.summary.total ?? 6} • {t.nav.herdRegistry}
                  </p>
                </Link>

                <Link
                  href="/vet"
                  className="block rounded-md border border-[#D6D3D1] hover:border-stone-400 bg-[#F4F4F0] px-3.5 py-3 transition-colors"
                >
                  <p className="text-sm font-bold text-[#1C1917]">
                    {t.dashboard.callGovtVet}
                  </p>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Dr. S. Kulkarni • Kengeri Dispensary
                  </p>
                </Link>
              </div>
            </section>

            <section className="bg-white border border-[#D6D3D1] rounded-md p-4 space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                {t.dashboard.biosecurityNoteTitle}
              </h2>
              <p className="text-xs leading-relaxed text-stone-600">
                {t.dashboard.biosecurityNoteBody}
              </p>
            </section>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

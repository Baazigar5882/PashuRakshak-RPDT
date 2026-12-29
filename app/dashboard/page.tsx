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
      return 'bg-[var(--status-ok-bg)] text-[var(--status-ok-text)] border-[var(--status-ok-border)]';
    case 'At Risk':
      return 'bg-[var(--status-warn-bg)] text-[var(--status-warn-text)] border-[var(--status-warn-border)]';
    case 'Isolated':
      return 'bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border-[var(--status-danger-border)]';
  }
}

function TempSparkBar({ tempF }: { tempF: number }) {
  const pct = Math.max(8, Math.min(100, ((tempF - 99) / 7) * 100));
  const baselinePct = ((101.5 - 99) / 7) * 100;
  const barColor =
    tempF >= 103.5
      ? 'bg-[var(--status-danger-text)]'
      : tempF >= 102.5
      ? 'bg-[var(--status-warn-text)]'
      : 'bg-[var(--accent)]';

  return (
    <div className="flex items-center gap-2">
      <div
        className="relative w-20 h-1.5 rounded-sm bg-[var(--bg-subtle)] border border-[var(--border-subtle)] overflow-visible"
        title={`Current ${tempF.toFixed(1)}°F vs 101.5°F normal baseline`}
      >
        <div
          className={`h-full rounded-sm motion-safe:transition-all motion-safe:duration-500 ease-out ${barColor}`}
          style={{ width: `${pct}%` }}
        />
        <span
          className="absolute -top-0.5 -bottom-0.5 w-0.5 bg-[#1C1917]"
          style={{ left: `${baselinePct}%` }}
        />
      </div>
      <span className="text-[10px] text-[var(--text-muted)] tabular-nums">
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
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t.dashboard.overviewLabel}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] mt-0.5">
              {t.dashboard.greeting}
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-1 tabular-nums">
              {data?.farmProfile.village ?? 'Kengeri Rural, Bengaluru'} •{' '}
              {data?.summary.total ?? 6}
            </p>
          </div>

          <Link
            href="/scan"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent)] hover:opacity-90 text-[var(--accent-text)] px-4 py-2.5 text-sm font-semibold active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 ease-out"
          >
            <span>{t.dashboard.checkSickAnimal}</span>
            <span aria-hidden="true">→</span>
          </Link>
        </section>

        {/* Local Village Outbreak Warning Banner (Dashed Utility Border) */}
        <section
          role="alert"
          className="bg-[var(--status-danger-bg)] border border-dashed border-[var(--status-danger-border)] rounded-md px-4 py-3 flex items-start gap-3"
        >
          <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--status-isolated)]" />
          <div className="text-xs leading-relaxed text-[var(--text-primary)]">
            <span className="font-bold text-[var(--status-danger-text)]">
              {t.dashboard.outbreakAlertTitle}
            </span>{' '}
            {t.dashboard.outbreakAlertBody}
          </div>
        </section>

        {/* 3 Summary Metric Cards with 3px Top Status Accent Bar */}
        <section
          aria-label="Herd health summary"
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] border-t-[3px] border-t-[var(--status-healthy)] shadow-[0_1px_2px_rgba(28,25,23,0.05)] hover:shadow-[0_6px_16px_rgba(28,25,23,0.08)] motion-safe:hover:-translate-y-0.5 hover:border-[var(--accent)] motion-safe:transition-all motion-safe:duration-200 ease-out motion-reduce:transition-none rounded-md p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t.dashboard.healthy}
              </p>
              <span className="h-2 w-2 rounded-full bg-[var(--status-healthy)]" />
            </div>
            <p className="mt-2 text-4xl font-bold text-[var(--status-healthy)] tabular-nums tracking-tight">
              {loading ? '—' : (data?.summary.healthy ?? 0)}
            </p>
            <p className="mt-1.5 text-[11px] text-[var(--text-muted)] tabular-nums">
              {t.dashboard.healthySub} • Baseline: 101.5°F
            </p>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] border-t-[3px] border-t-[var(--status-risk)] shadow-[0_1px_2px_rgba(28,25,23,0.05)] hover:shadow-[0_6px_16px_rgba(28,25,23,0.08)] motion-safe:hover:-translate-y-0.5 hover:border-[var(--accent)] motion-safe:transition-all motion-safe:duration-200 ease-out motion-reduce:transition-none rounded-md p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t.dashboard.atRisk}
              </p>
              <span className="h-2 w-2 rounded-full bg-[var(--status-risk)]" />
            </div>
            <p className="mt-2 text-4xl font-bold text-[var(--status-risk)] tabular-nums tracking-tight">
              {loading ? '—' : (data?.summary.atRisk ?? 0)}
            </p>
            <p className="mt-1.5 text-[11px] text-[var(--text-muted)] tabular-nums">
              {t.dashboard.atRiskSub} • &ge; 102.5°F
            </p>
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] border-t-[3px] border-t-[var(--status-isolated)] shadow-[0_1px_2px_rgba(28,25,23,0.05)] hover:shadow-[0_6px_16px_rgba(28,25,23,0.08)] motion-safe:hover:-translate-y-0.5 hover:border-[var(--accent)] motion-safe:transition-all motion-safe:duration-200 ease-out motion-reduce:transition-none rounded-md p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t.dashboard.isolated}
              </p>
              <span className="h-2 w-2 rounded-full bg-[var(--status-isolated)]" />
            </div>
            <p className="mt-2 text-4xl font-bold text-[var(--status-isolated)] tabular-nums tracking-tight">
              {loading ? '—' : (data?.summary.isolated ?? 0)}
            </p>
            <p className="mt-1.5 text-[11px] text-[var(--text-muted)] tabular-nums">
              {t.dashboard.isolatedSub} • Shed Quarantine
            </p>
          </div>
        </section>

        {error && (
          <div className="bg-[var(--bg-surface)] border border-[var(--status-danger-border)] rounded-md p-3 text-xs text-[var(--status-danger-text)]">
            {error}
          </div>
        )}

        {/* Main Desktop 2-Column Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Sensor & Health Alerts (2 cols) */}
          <section className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t.dashboard.recentAlerts}
              </h2>
              <span className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                {loading ? '...' : `${alerts.length} ${t.dashboard.active}`}
              </span>
            </div>

            {loading ? (
              <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4 text-xs text-[var(--text-muted)]">
                {t.common.loading}
              </div>
            ) : alerts.length === 0 ? (
              <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4 text-xs text-[var(--status-ok-text)] font-medium">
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
                      className={`block bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[0_1px_2px_rgba(28,25,23,0.05)] hover:shadow-[0_6px_16px_rgba(28,25,23,0.08)] motion-safe:hover:-translate-y-0.5 hover:border-[var(--accent)] active:translate-y-0 border-l-4 ${
                        isHighRisk
                          ? 'border-l-[var(--status-danger-border)]'
                          : 'border-l-[var(--status-warn-border)]'
                      } rounded-md p-3.5 motion-safe:transition-all motion-safe:duration-200 ease-out motion-reduce:transition-none`}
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
                            <p className="text-sm font-bold text-[var(--text-primary)] truncate tabular-nums">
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

                          <p className="text-xs text-[var(--text-muted)] mt-0.5">
                            {animal.stall} • {animal.name}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium tabular-nums">
                            <span
                              className={
                                animal.tempF >= 103.5
                                  ? 'text-[var(--status-danger-text)] font-semibold'
                                  : 'text-[var(--status-warn-text)] font-semibold'
                              }
                            >
                              {animal.tempF.toFixed(1)}°F
                            </span>
                            <TempSparkBar tempF={animal.tempF} />
                            <span className="text-stone-300">|</span>
                            <span className="text-[var(--text-muted)]">
                              -{animal.activityDropPct}%
                            </span>
                            <span className="ml-auto text-[var(--status-ok-text)] font-semibold">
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
            <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.dashboard.quickOperations}
                </h2>
              </div>
              <div className="p-4 space-y-2.5">
                <Link
                  href="/herd"
                  className="block rounded-md border border-[var(--border-subtle)] shadow-[0_1px_2px_rgba(28,25,23,0.05)] hover:shadow-[0_6px_16px_rgba(28,25,23,0.08)] motion-safe:hover:-translate-y-0.5 hover:border-[var(--accent)] bg-[var(--bg-canvas)] px-3.5 py-3 motion-safe:transition-all motion-safe:duration-200 ease-out motion-reduce:transition-none"
                >
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    {t.dashboard.herdDirectory}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
                    {data?.summary.total ?? 6} • {t.nav.herdRegistry}
                  </p>
                </Link>

                <Link
                  href="/vet"
                  className="block rounded-md border border-[var(--border-subtle)] shadow-[0_1px_2px_rgba(28,25,23,0.05)] hover:shadow-[0_6px_16px_rgba(28,25,23,0.08)] motion-safe:hover:-translate-y-0.5 hover:border-[var(--accent)] bg-[var(--bg-canvas)] px-3.5 py-3 motion-safe:transition-all motion-safe:duration-200 ease-out motion-reduce:transition-none"
                >
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    {t.dashboard.callGovtVet}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Dr. S. Kulkarni • Kengeri Dispensary
                  </p>
                </Link>
              </div>
            </section>

            <section className="bg-[var(--bg-surface)] border border-dashed border-[var(--border-subtle)] rounded-md p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--status-risk)]" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.dashboard.biosecurityNoteTitle}
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                {t.dashboard.biosecurityNoteBody}
              </p>
            </section>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

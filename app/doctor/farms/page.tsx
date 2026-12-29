'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import DoctorShell from '@/components/DoctorShell';
import SafeImage from '@/components/SafeImage';
import { useLanguage } from '@/components/LanguageContext';
import type { Animal, AnimalStatus, FarmProfile, HealthScan } from '@/lib/mockStore';

interface DoctorCasesResponse {
  farmProfile: FarmProfile;
  herdSummary: {
    total: number;
    healthy: number;
    atRisk: number;
    isolated: number;
  };
  animals: Animal[];
  cases: HealthScan[];
}

function getStatusBadge(status: AnimalStatus): string {
  switch (status) {
    case 'Healthy':
      return 'bg-[var(--status-ok-bg)] text-[var(--status-ok-text)] border-[var(--status-ok-border)]';
    case 'At Risk':
      return 'bg-[var(--status-warn-bg)] text-[var(--status-warn-text)] border-[var(--status-warn-border)]';
    case 'Isolated':
      return 'bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border-[var(--status-danger-border)]';
  }
}

export default function DoctorFarmsPage() {
  const { t } = useLanguage();
  const [data, setData] = useState<DoctorCasesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/doctor/cases', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load registered farms.');
        return res.json();
      })
      .then((json: DoctorCasesResponse) => {
        if (active) setData(json);
      })
      .catch((err) => {
        if (active)
          setError(err instanceof Error ? err.message : 'Unable to load farms.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const latestCaseByTag = new Map<string, HealthScan>();
  for (const c of data?.cases ?? []) {
    if (!latestCaseByTag.has(c.tagNumber)) {
      latestCaseByTag.set(c.tagNumber, c);
    }
  }

  return (
    <DoctorShell>
      <div className="space-y-6">
        <div className="border-b border-[var(--border-subtle)] pb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t.nav.vetCommand}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] mt-0.5">
            {t.doctor.farmsTitle}
          </h1>
        </div>

        {/* Registered Farm Overview Card */}
        <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-[var(--accent)]" />
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                {data?.farmProfile.name ?? 'Ramesh Dairy Farm'}
              </h2>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {data?.farmProfile.village ?? 'Kengeri Rural, Bengaluru'} •
              +91 98450 12345
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs tabular-nums">
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-center">
              <p className="text-[10px] font-semibold uppercase text-[var(--text-muted)]">
                {t.herd.filterAll}
              </p>
              <p className="text-base font-bold text-[var(--text-primary)]">
                {data?.herdSummary.total ?? 6}
              </p>
            </div>
            <div className="rounded-md border border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] px-3 py-2 text-center">
              <p className="text-[10px] font-semibold uppercase text-[var(--status-ok-text)]">
                {t.dashboard.healthy}
              </p>
              <p className="text-base font-bold text-[var(--status-ok-text)]">
                {data?.herdSummary.healthy ?? 0}
              </p>
            </div>
            <div className="rounded-md border border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] px-3 py-2 text-center">
              <p className="text-[10px] font-semibold uppercase text-[var(--status-warn-text)]">
                {t.dashboard.atRisk}
              </p>
              <p className="text-base font-bold text-[var(--status-warn-text)]">
                {data?.herdSummary.atRisk ?? 0}
              </p>
            </div>
            <div className="rounded-md border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] px-3 py-2 text-center">
              <p className="text-[10px] font-semibold uppercase text-[var(--status-danger-text)]">
                {t.dashboard.isolated}
              </p>
              <p className="text-base font-bold text-[var(--status-danger-text)]">
                {data?.herdSummary.isolated ?? 0}
              </p>
            </div>
          </div>
        </section>

        {error && (
          <div className="bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] rounded-md p-3 text-xs text-[var(--status-danger-text)]">
            {error}
          </div>
        )}

        {/* Live Herd Table */}
        {loading ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4 text-xs text-[var(--text-muted)]">
            {t.common.loading}
          </div>
        ) : (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="py-3 px-4">{t.herd.colAnimal}</th>
                  <th className="py-3 px-4">{t.herd.colSpecies}</th>
                  <th className="py-3 px-4">{t.herd.colStall}</th>
                  <th className="py-3 px-4">{t.scan.bodyTemp}</th>
                  <th className="py-3 px-4">{t.herd.colActivity}</th>
                  <th className="py-3 px-4">{t.herd.colStatus}</th>
                  <th className="py-3 px-4 text-right">{t.herd.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                {(data?.animals ?? []).map((animal) => {
                  const activeCase = latestCaseByTag.get(animal.tagNumber);
                  return (
                    <tr
                      key={animal.tagNumber}
                      className="hover:bg-[var(--bg-canvas)]/70 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 shrink-0 rounded-md overflow-hidden">
                            <SafeImage
                              src={animal.imagePath}
                              alt={`Tag #${animal.tagNumber}`}
                              label={`#${animal.tagNumber}`}
                              variant="animal"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-bold text-[var(--text-primary)] tabular-nums">
                              Tag #{animal.tagNumber}
                            </p>
                            <p className="text-[var(--text-muted)]">{animal.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">
                        {animal.breed}
                      </td>
                      <td className="py-3 px-4 text-[var(--text-muted)]">
                        {animal.stall}
                      </td>
                      <td
                        className={`py-3 px-4 font-bold tabular-nums ${
                          animal.tempF >= 103.5
                            ? 'text-[var(--status-danger-text)]'
                            : animal.tempF >= 102.5
                            ? 'text-[var(--status-warn-text)]'
                            : 'text-[var(--status-ok-text)]'
                        }`}
                      >
                        {animal.tempF.toFixed(1)}°F
                      </td>
                      <td className="py-3 px-4 text-[var(--text-muted)] tabular-nums">
                        -{animal.activityDropPct}%
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${getStatusBadge(
                            animal.status
                          )}`}
                        >
                          {animal.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {activeCase ? (
                          <Link
                            href={`/doctor/cases/${activeCase.id}`}
                            className="inline-block rounded-md bg-[var(--accent)] hover:opacity-90 text-[var(--accent-text)] px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                          >
                            {t.doctor.reviewBtn}
                          </Link>
                        ) : (
                          <span className="text-[var(--text-muted)]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DoctorShell>
  );
}

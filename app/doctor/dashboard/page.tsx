'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import DoctorShell from '@/components/DoctorShell';
import SafeImage from '@/components/SafeImage';
import { useLanguage } from '@/components/LanguageContext';
import type { ContagionRisk } from '@/lib/diseaseEngine';
import type { Animal, HealthScan, VisitStatus } from '@/lib/mockStore';

interface DoctorCaseItem extends HealthScan {
  farmName: string;
  village: string;
  animal: Animal | null;
}

interface DoctorCasesResponse {
  kpis: {
    highRiskCount: number;
    pendingReviewsCount: number;
    scheduledVisitsTodayCount: number;
    recoveredCount: number;
  };
  cases: DoctorCaseItem[];
}

type RiskFilter = 'ALL' | ContagionRisk | 'PENDING';

function getRiskBadge(risk: ContagionRisk): string {
  switch (risk) {
    case 'HIGH':
      return 'bg-red-50 text-[#991B1B] border-red-300';
    case 'MEDIUM':
      return 'bg-amber-50 text-[#B45309] border-amber-300';
    case 'LOW':
      return 'bg-emerald-50 text-[#166534] border-emerald-300';
  }
}

function getVisitStatusBadge(status: VisitStatus): string {
  switch (status) {
    case 'Pending Review':
      return 'bg-amber-50 text-[#B45309] border-amber-300';
    case 'Visit Scheduled':
      return 'bg-[#F4F4F0] text-[#1C1917] border-[#D6D3D1]';
    case 'Confirmed & Treated':
      return 'bg-emerald-50 text-[#166534] border-emerald-300';
  }
}

export default function DoctorDashboardPage() {
  const { t } = useLanguage();
  const [data, setData] = useState<DoctorCasesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<RiskFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let active = true;
    async function loadCases() {
      try {
        const res = await fetch('/api/doctor/cases', { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to load veterinary case queue.');
        const json = (await res.json()) as DoctorCasesResponse;
        if (active) {
          setData(json);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load cases.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadCases();
    return () => {
      active = false;
    };
  }, []);

  const cases = data?.cases ?? [];
  const filteredCases = cases.filter((c) => {
    const matchesFilter =
      filter === 'ALL'
        ? true
        : filter === 'PENDING'
        ? c.visitStatus === 'Pending Review'
        : c.result.contagionRisk === filter;

    const q = searchQuery.trim().toLowerCase().replace(/^#/, '');
    const matchesSearch =
      !q ||
      c.tagNumber.toLowerCase().includes(q) ||
      c.result.suspectedDisease.toLowerCase().includes(q) ||
      c.farmName.toLowerCase().includes(q) ||
      (c.animal?.breed.toLowerCase().includes(q) ?? false);

    return matchesFilter && matchesSearch;
  });

  const activeCount =
    (data?.kpis.pendingReviewsCount ?? 0) +
    (data?.kpis.scheduledVisitsTodayCount ?? 0);

  return (
    <DoctorShell activeCaseCount={activeCount}>
      <div className="space-y-6">
        {/* Header */}
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#D6D3D1] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              {t.doctor.queueLabel}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-[#1C1917] mt-0.5">
              {t.doctor.title}
            </h1>
            <p className="text-xs text-stone-600 mt-1">{t.doctor.subtitle}</p>
          </div>

          <Link
            href="/doctor/alerts"
            className="self-start sm:self-auto inline-flex items-center justify-center rounded-md border border-[#991B1B] bg-red-50 hover:bg-red-100 text-[#991B1B] px-3.5 py-2 text-xs font-bold transition-colors"
          >
            {t.doctor.outbreakBoardBtn}
          </Link>
        </section>

        {/* Top KPI Strip */}
        <section
          aria-label="Veterinary KPI summary"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3.5"
        >
          <div className="bg-white border border-[#D6D3D1] border-l-4 border-l-[#991B1B] rounded-md p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              {t.doctor.kpiHighRisk}
            </p>
            <p className="mt-2 text-3xl font-bold text-[#991B1B] tabular-nums">
              {loading ? '—' : (data?.kpis.highRiskCount ?? 0)}
            </p>
          </div>

          <div className="bg-white border border-[#D6D3D1] border-l-4 border-l-[#B45309] rounded-md p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              {t.doctor.kpiPendingReviews}
            </p>
            <p className="mt-2 text-3xl font-bold text-[#B45309] tabular-nums">
              {loading ? '—' : (data?.kpis.pendingReviewsCount ?? 0)}
            </p>
          </div>

          <div className="bg-white border border-[#D6D3D1] rounded-md p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              {t.doctor.kpiScheduledVisits}
            </p>
            <p className="mt-2 text-3xl font-bold text-[#1C1917] tabular-nums">
              {loading ? '—' : (data?.kpis.scheduledVisitsTodayCount ?? 0)}
            </p>
          </div>

          <div className="bg-white border border-[#D6D3D1] border-l-4 border-l-[#166534] rounded-md p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              {t.doctor.kpiRecovered}
            </p>
            <p className="mt-2 text-3xl font-bold text-[#166534] tabular-nums">
              {loading ? '—' : (data?.kpis.recoveredCount ?? 0)}
            </p>
          </div>
        </section>

        {/* Filter & Search Bar */}
        <section className="bg-white border border-[#D6D3D1] rounded-md p-3.5 flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.doctor.searchPlaceholder}
              className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-3 py-2 text-xs text-[#1C1917] placeholder:text-stone-400 focus:outline-none focus:border-[#166534]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'ALL', label: t.doctor.allCases },
                { id: 'PENDING', label: t.doctor.pendingReview },
                { id: 'HIGH', label: t.common.riskHigh },
                { id: 'MEDIUM', label: t.common.riskMedium },
                { id: 'LOW', label: t.common.riskLow },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-md border py-1.5 px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#166534] text-white border-[#166534]'
                    : 'bg-[#F4F4F0] text-[#1C1917] border-[#D6D3D1] hover:bg-stone-200/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </section>

        {error && (
          <div className="bg-red-50 border border-[#991B1B] rounded-md p-3 text-xs text-[#991B1B]">
            {error}
          </div>
        )}

        {/* Case Queue Table (Desktop) + Cards (Mobile) */}
        {loading ? (
          <div className="bg-white border border-[#D6D3D1] rounded-md p-4 text-xs text-stone-500">
            {t.common.loading}
          </div>
        ) : filteredCases.length === 0 ? (
          <div className="bg-white border border-[#D6D3D1] rounded-md p-4 text-xs text-stone-500">
            —
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block bg-white border border-[#D6D3D1] rounded-md overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D6D3D1] bg-[#EAE8E1]/60 text-xs font-semibold uppercase tracking-wider text-stone-500">
                    <th className="py-3 px-4">{t.herd.colAnimal}</th>
                    <th className="py-3 px-4">{t.nav.mobileFarms}</th>
                    <th className="py-3 px-4">
                      {t.diagnosis.suspectedCondition}
                    </th>
                    <th className="py-3 px-4">{t.scan.bodyTemp}</th>
                    <th className="py-3 px-4">{t.herd.colActivity}</th>
                    <th className="py-3 px-4">Risk</th>
                    <th className="py-3 px-4">{t.herd.colStatus}</th>
                    <th className="py-3 px-4 text-right">{t.herd.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D6D3D1] text-xs">
                  {filteredCases.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-[#F4F4F0]/70 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 shrink-0 rounded-md overflow-hidden">
                            <SafeImage
                              src={
                                c.animal?.imagePath ??
                                `/images/animals/tag-${c.tagNumber}.jpg`
                              }
                              alt={`Tag #${c.tagNumber}`}
                              label={`#${c.tagNumber}`}
                              variant="animal"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-bold text-[#1C1917] tabular-nums">
                              Tag #{c.tagNumber}
                            </p>
                            <p className="text-stone-600">
                              {c.animal?.breed ?? 'Cattle'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-[#1C1917]">
                          {c.farmName}
                        </p>
                        <p className="text-stone-500">
                          {c.animal?.stall ?? 'Shed'}
                        </p>
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#1C1917]">
                        {c.confirmedDisease || c.result.suspectedDisease}
                      </td>
                      <td
                        className={`py-3 px-4 font-bold tabular-nums ${
                          c.tempF >= 103.5
                            ? 'text-[#991B1B]'
                            : c.tempF >= 102.5
                            ? 'text-[#B45309]'
                            : 'text-[#166534]'
                        }`}
                      >
                        {c.tempF.toFixed(1)}°F
                      </td>
                      <td className="py-3 px-4 text-stone-700 tabular-nums">
                        -{c.activityDropPct}%
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold ${getRiskBadge(
                            c.result.contagionRisk
                          )}`}
                        >
                          {c.result.contagionRisk}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-semibold ${getVisitStatusBadge(
                            c.visitStatus
                          )}`}
                        >
                          {c.visitStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/doctor/cases/${c.id}`}
                          className="inline-block rounded-md bg-[#166534] hover:bg-[#14532D] px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                        >
                          {t.doctor.reviewBtn}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-2.5">
              {filteredCases.map((c) => (
                <Link
                  key={c.id}
                  href={`/doctor/cases/${c.id}`}
                  className={`block bg-white border border-[#D6D3D1] hover:border-stone-400 border-l-4 ${
                    c.result.contagionRisk === 'HIGH'
                      ? 'border-l-[#991B1B]'
                      : c.result.contagionRisk === 'MEDIUM'
                      ? 'border-l-[#B45309]'
                      : 'border-l-[#166534]'
                  } rounded-md p-3.5 transition-colors`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#1C1917] tabular-nums">
                        Tag #{c.tagNumber} • {c.animal?.breed ?? 'Cattle'}
                      </p>
                      <p className="text-xs text-stone-600 mt-0.5">
                        {c.farmName} • {c.animal?.stall ?? 'Shed'}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-bold ${getRiskBadge(
                        c.result.contagionRisk
                      )}`}
                    >
                      {c.result.contagionRisk}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-[#1C1917] mt-2">
                    {c.confirmedDisease || c.result.suspectedDisease}
                  </p>

                  <div className="mt-2 flex items-center justify-between text-xs tabular-nums">
                    <span className="text-stone-700 font-medium">
                      {c.tempF.toFixed(1)}°F • -{c.activityDropPct}%
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${getVisitStatusBadge(
                        c.visitStatus
                      )}`}
                    >
                      {c.visitStatus}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </DoctorShell>
  );
}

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
      return 'bg-emerald-50 text-[#166534] border-emerald-300';
    case 'At Risk':
      return 'bg-amber-50 text-[#B45309] border-amber-300';
    case 'Isolated':
      return 'bg-red-50 text-[#991B1B] border-red-300';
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
        <div className="border-b border-[#D6D3D1] pb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            {t.nav.vetCommand}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1C1917] mt-0.5">
            {t.doctor.farmsTitle}
          </h1>
        </div>

        {/* Registered Farm Overview Card */}
        <section className="bg-white border border-[#D6D3D1] rounded-md p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#166534]" />
              <h2 className="text-base font-bold text-[#1C1917]">
                {data?.farmProfile.name ?? 'Ramesh Dairy Farm'}
              </h2>
            </div>
            <p className="text-xs text-stone-600 mt-1">
              {data?.farmProfile.village ?? 'Kengeri Rural, Bengaluru'} •
              +91 98450 12345
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs tabular-nums">
            <div className="rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-3 py-2 text-center">
              <p className="text-[10px] font-semibold uppercase text-stone-500">
                {t.herd.filterAll}
              </p>
              <p className="text-base font-bold text-[#1C1917]">
                {data?.herdSummary.total ?? 6}
              </p>
            </div>
            <div className="rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-center">
              <p className="text-[10px] font-semibold uppercase text-[#166534]">
                {t.dashboard.healthy}
              </p>
              <p className="text-base font-bold text-[#166534]">
                {data?.herdSummary.healthy ?? 0}
              </p>
            </div>
            <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-center">
              <p className="text-[10px] font-semibold uppercase text-[#B45309]">
                {t.dashboard.atRisk}
              </p>
              <p className="text-base font-bold text-[#B45309]">
                {data?.herdSummary.atRisk ?? 0}
              </p>
            </div>
            <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-center">
              <p className="text-[10px] font-semibold uppercase text-[#991B1B]">
                {t.dashboard.isolated}
              </p>
              <p className="text-base font-bold text-[#991B1B]">
                {data?.herdSummary.isolated ?? 0}
              </p>
            </div>
          </div>
        </section>

        {error && (
          <div className="bg-red-50 border border-[#991B1B] rounded-md p-3 text-xs text-[#991B1B]">
            {error}
          </div>
        )}

        {/* Live Herd Table */}
        {loading ? (
          <div className="bg-white border border-[#D6D3D1] rounded-md p-4 text-xs text-stone-500">
            {t.common.loading}
          </div>
        ) : (
          <div className="bg-white border border-[#D6D3D1] rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#D6D3D1] bg-[#EAE8E1]/60 text-xs font-semibold uppercase tracking-wider text-stone-500">
                  <th className="py-3 px-4">{t.herd.colAnimal}</th>
                  <th className="py-3 px-4">{t.herd.colSpecies}</th>
                  <th className="py-3 px-4">{t.herd.colStall}</th>
                  <th className="py-3 px-4">{t.scan.bodyTemp}</th>
                  <th className="py-3 px-4">{t.herd.colActivity}</th>
                  <th className="py-3 px-4">{t.herd.colStatus}</th>
                  <th className="py-3 px-4 text-right">{t.herd.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D6D3D1] text-xs">
                {(data?.animals ?? []).map((animal) => {
                  const activeCase = latestCaseByTag.get(animal.tagNumber);
                  return (
                    <tr
                      key={animal.tagNumber}
                      className="hover:bg-[#F4F4F0]/70 transition-colors"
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
                            <p className="font-bold text-[#1C1917] tabular-nums">
                              Tag #{animal.tagNumber}
                            </p>
                            <p className="text-stone-600">{animal.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium text-[#1C1917]">
                        {animal.breed}
                      </td>
                      <td className="py-3 px-4 text-stone-600">
                        {animal.stall}
                      </td>
                      <td
                        className={`py-3 px-4 font-bold tabular-nums ${
                          animal.tempF >= 103.5
                            ? 'text-[#991B1B]'
                            : animal.tempF >= 102.5
                            ? 'text-[#B45309]'
                            : 'text-[#166534]'
                        }`}
                      >
                        {animal.tempF.toFixed(1)}°F
                      </td>
                      <td className="py-3 px-4 text-stone-700 tabular-nums">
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
                            className="inline-block rounded-md bg-[#166534] hover:bg-[#14532D] px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                          >
                            {t.doctor.reviewBtn}
                          </Link>
                        ) : (
                          <span className="text-stone-400">—</span>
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

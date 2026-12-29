'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import AppShell from '@/components/AppShell';
import SafeImage from '@/components/SafeImage';
import { useLanguage } from '@/components/LanguageContext';
import type { Animal, AnimalStatus, HealthScan } from '@/lib/mockStore';

interface AnimalDetailResponse {
  animal: Animal;
  scans: HealthScan[];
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

export default function AnimalProfilePage() {
  const params = useParams<{ tag: string }>();
  const { t } = useLanguage();
  const tag = params?.tag ?? '';

  const [data, setData] = useState<AnimalDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusBanner, setStatusBanner] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (!tag) return;
    let active = true;

    async function loadAnimal() {
      try {
        const res = await fetch(`/api/herd/${encodeURIComponent(tag)}`, {
          cache: 'no-store',
        });
        if (!res.ok) throw new Error(`Animal Tag #${tag} not found.`);
        const json = (await res.json()) as AnimalDetailResponse;
        if (active) {
          setData(json);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load animal profile.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAnimal();
    return () => {
      active = false;
    };
  }, [tag]);

  async function handleStatusChange(nextStatus: AnimalStatus) {
    if (!data?.animal || data.animal.status === nextStatus) return;
    setUpdatingStatus(true);
    setStatusBanner('');
    try {
      const res = await fetch(
        `/api/herd/${encodeURIComponent(data.animal.tagNumber)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      if (!res.ok) throw new Error('Failed to update status.');
      const json = (await res.json()) as { animal: Animal };
      setData((prev) => (prev ? { ...prev, animal: json.animal } : prev));
      setStatusBanner(
        `Tag #${json.animal.tagNumber} → ${json.animal.status} (${json.animal.stall}).`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update status.'
      );
    } finally {
      setUpdatingStatus(false);
    }
  }

  function translateStatus(status: AnimalStatus): string {
    if (status === 'Healthy') return t.common.statusHealthy;
    if (status === 'At Risk') return t.common.statusAtRisk;
    return t.common.statusIsolated;
  }

  if (loading) {
    return (
      <AppShell>
        <div className="bg-white border border-[#D6D3D1] rounded-md p-4 text-xs text-stone-600">
          {t.common.loading}
        </div>
      </AppShell>
    );
  }

  if (error || !data) {
    return (
      <AppShell>
        <div className="bg-white border border-[#991B1B] rounded-md p-4 space-y-3">
          <p className="text-sm font-bold text-[#991B1B]">
            {error || 'Animal not found'}
          </p>
          <Link
            href="/herd"
            className="inline-block rounded-md bg-[#166534] text-white text-xs font-semibold px-3 py-2"
          >
            {t.common.back}
          </Link>
        </div>
      </AppShell>
    );
  }

  const { animal, scans } = data;
  const statuses: AnimalStatus[] = ['Healthy', 'At Risk', 'Isolated'];

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Breadcrumb & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#D6D3D1] pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-stone-500 mb-1">
              <Link href="/dashboard" className="hover:text-[#1C1917] font-medium">
                {t.nav.dashboard}
              </Link>
              <span>/</span>
              <Link href="/herd" className="hover:text-[#1C1917] font-medium">
                {t.herd.title}
              </Link>
              <span>/</span>
              <span className="text-[#1C1917] font-semibold">
                Tag #{animal.tagNumber}
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#1C1917] tabular-nums">
              Tag #{animal.tagNumber} • {animal.name}
            </h1>
            <p className="text-xs text-stone-600 mt-0.5">
              {animal.breed} ({animal.species}) • {animal.stall}
            </p>
          </div>

          <Link
            href={`/scan?tag=${animal.tagNumber}`}
            className="self-start sm:self-auto rounded-md bg-[#166534] hover:bg-[#14532D] text-white font-bold text-xs py-2.5 px-4 transition-colors"
          >
            {t.herd.runNewScan}
          </Link>
        </div>

        {statusBanner && (
          <div
            role="status"
            className="bg-emerald-50 border border-[#166534] rounded-md px-3.5 py-2.5 text-xs font-semibold text-[#166534]"
          >
            ✓ {statusBanner}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Photo, Vitals, Status Toggle */}
          <section className="bg-white border border-[#D6D3D1] rounded-md overflow-hidden">
            <div className="w-full h-56 border-b border-[#D6D3D1] bg-[#F4F4F0]">
              <SafeImage
                src={animal.imagePath}
                alt={`Tag #${animal.tagNumber} ${animal.breed}`}
                label={`#${animal.tagNumber}`}
                variant="animal"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-stone-500">
                  {t.herd.colStatus}
                </span>
                <span
                  className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${getStatusBadgeClasses(
                    animal.status
                  )}`}
                >
                  {translateStatus(animal.status)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-md border border-[#D6D3D1] bg-[#F4F4F0] p-3">
                  <p className="text-[11px] font-semibold uppercase text-stone-500">
                    {t.scan.bodyTemp}
                  </p>
                  <p
                    className={`text-xl font-bold tabular-nums mt-0.5 ${
                      animal.tempF >= 103.5
                        ? 'text-[#991B1B]'
                        : animal.tempF >= 102.5
                        ? 'text-[#B45309]'
                        : 'text-[#166534]'
                    }`}
                  >
                    {animal.tempF.toFixed(1)}°F
                  </p>
                </div>

                <div className="rounded-md border border-[#D6D3D1] bg-[#F4F4F0] p-3">
                  <p className="text-[11px] font-semibold uppercase text-stone-500">
                    {t.scan.activityDrop}
                  </p>
                  <p className="text-xl font-bold text-[#1C1917] tabular-nums mt-0.5">
                    -{animal.activityDropPct}%
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#D6D3D1]">
                <p className="text-[11px] font-bold uppercase tracking-wide text-stone-600 mb-2">
                  {t.herd.updateStatus}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {statuses.map((st) => {
                    const active = animal.status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        disabled={updatingStatus}
                        onClick={() => handleStatusChange(st)}
                        className={`rounded-md border py-2 text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#166534] text-white border-[#166534]'
                            : 'bg-[#F4F4F0] text-[#1C1917] border-[#D6D3D1] hover:bg-stone-200/70'
                        }`}
                      >
                        {translateStatus(st)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Right Column: Past Health Scan History */}
          <section className="bg-white border border-[#D6D3D1] rounded-md overflow-hidden h-fit">
            <div className="px-4 py-3 border-b border-[#D6D3D1] bg-[#EAE8E1]/50 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wide text-[#1C1917]">
                {t.herd.pastScanHistory}
              </h2>
              <span className="text-xs text-stone-600 font-semibold tabular-nums">
                {scans.length}
              </span>
            </div>

            {scans.length === 0 ? (
              <div className="p-4 text-xs text-stone-500">—</div>
            ) : (
              <div className="divide-y divide-[#D6D3D1]">
                {scans.map((scan) => (
                  <Link
                    key={scan.id}
                    href={`/diagnosis/${scan.id}`}
                    className="block p-4 hover:bg-[#F4F4F0] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#1C1917]">
                        {scan.result.suspectedDisease}
                      </p>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                          scan.result.contagionRisk === 'HIGH'
                            ? 'bg-red-50 text-[#991B1B] border-red-300'
                            : scan.result.contagionRisk === 'MEDIUM'
                            ? 'bg-amber-50 text-[#B45309] border-amber-300'
                            : 'bg-emerald-50 text-[#166534] border-emerald-300'
                        }`}
                      >
                        {scan.result.contagionRisk} ({scan.result.confidencePct}
                        %)
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 mt-1 tabular-nums">
                      {scan.tempF.toFixed(1)}°F • -{scan.activityDropPct}%
                      {scan.symptoms.length > 0
                        ? ` • ${scan.symptoms
                            .map((s) => t.scan.symptoms[s] ?? s)
                            .join(', ')}`
                        : ''}
                    </p>
                    <p className="text-[11px] text-[#166534] font-semibold mt-1.5 tabular-nums">
                      {new Date(scan.createdAt).toLocaleString('en-IN')} →
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}

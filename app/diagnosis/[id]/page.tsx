'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import SafeImage from '@/components/SafeImage';
import { useLanguage } from '@/components/LanguageContext';
import type { ContagionRisk } from '@/lib/diseaseEngine';
import type { Animal, HealthScan } from '@/lib/mockStore';

interface ScanDetailResponse {
  scan: HealthScan;
  animal: Animal | null;
  nearbyAnimals: Animal[];
}

function getRiskBadgeStyle(risk: ContagionRisk): {
  badge: string;
  bar: string;
} {
  switch (risk) {
    case 'HIGH':
      return {
        badge: 'bg-red-50 text-[#991B1B] border-[#991B1B]',
        bar: 'bg-[#991B1B]',
      };
    case 'MEDIUM':
      return {
        badge: 'bg-amber-50 text-[#B45309] border-[#B45309]',
        bar: 'bg-[#B45309]',
      };
    case 'LOW':
      return {
        badge: 'bg-emerald-50 text-[#166534] border-[#166534]',
        bar: 'bg-[#166534]',
      };
  }
}

export default function DiagnosisDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { t } = useLanguage();
  const scanId = params?.id ?? '';

  const [data, setData] = useState<ScanDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [isolating, setIsolating] = useState(false);
  const [isolatedSuccess, setIsolatedSuccess] = useState(false);
  const [actionBanner, setActionBanner] = useState('');
  const [bookingVet, setBookingVet] = useState(false);

  useEffect(() => {
    if (!scanId) return;
    let active = true;

    async function loadScan() {
      try {
        const res = await fetch(`/api/scan/${encodeURIComponent(scanId)}`, {
          cache: 'no-store',
        });
        if (!res.ok) throw new Error('Scan report not found.');
        const json = (await res.json()) as ScanDetailResponse;
        if (active) {
          setData(json);
          setIsolatedSuccess(json.animal?.status === 'Isolated');
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load scan report.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadScan();
    return () => {
      active = false;
    };
  }, [scanId]);

  function toggleStep(index: number) {
    setCheckedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  }

  async function handleMarkIsolated() {
    if (!data?.animal) return;
    setIsolating(true);
    setError('');
    try {
      const res = await fetch(
        `/api/herd/${encodeURIComponent(data.animal.tagNumber)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'Isolated', stall: 'Isolation Shed' }),
        }
      );
      if (!res.ok) throw new Error('Failed to update animal status.');
      const json = (await res.json()) as { animal: Animal };
      setData((prev) => (prev ? { ...prev, animal: json.animal } : prev));
      setIsolatedSuccess(true);
      setActionBanner(
        `Tag #${json.animal.tagNumber} → Isolation Shed (${t.common.statusIsolated}).`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to mark animal as isolated.'
      );
    } finally {
      setIsolating(false);
    }
  }

  async function handleCopySummary() {
    if (!data) return;
    const { scan, animal } = data;
    const text = [
      `${t.diagnosis.quarantinePlanBanner} (${scan.id})`,
      `Animal: Tag #${scan.tagNumber}${animal ? ` (${animal.name} - ${animal.breed}, ${animal.stall})` : ''}`,
      `${t.diagnosis.suspectedCondition}: ${scan.result.suspectedDisease} (${scan.result.confidencePct}%, ${scan.result.contagionRisk})`,
      `Temp: ${scan.tempF.toFixed(1)}°F | -${scan.activityDropPct}%`,
      `${t.diagnosis.recommendedProtocol}: ${scan.result.recommendedTreatment}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setActionBanner('Copied.');
    } catch {
      setActionBanner('Summary prepared.');
    }
  }

  async function handleSendReportAndBookVet() {
    if (!data) return;
    setBookingVet(true);
    setError('');
    try {
      const res = await fetch('/api/treatments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tagNumber: data.scan.tagNumber,
          title: `Urgent Vet Visit: ${data.scan.result.suspectedDisease}`,
          taskType: 'Vet Visit',
          assignedVet: 'Dr. S. Kulkarni',
          priority: data.scan.result.contagionRisk,
          notes: `Scan ${data.scan.id} (${data.scan.tempF.toFixed(1)}°F, -${data.scan.activityDropPct}% activity). ${data.scan.result.recommendedTreatment}`,
        }),
      });
      if (!res.ok) throw new Error('Failed to book vet visit.');
      router.push('/vet');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to book vet visit.'
      );
      setBookingVet(false);
    }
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
            {error || 'Report unavailable'}
          </p>
          <Link
            href="/scan"
            className="inline-block rounded-md bg-[#166534] text-white text-xs font-semibold px-3 py-2"
          >
            {t.common.back}
          </Link>
        </div>
      </AppShell>
    );
  }

  const { scan, animal, nearbyAnimals } = data;
  const { result } = scan;
  const riskStyle = getRiskBadgeStyle(result.contagionRisk);
  const translatedRisk =
    result.contagionRisk === 'HIGH'
      ? t.common.riskHigh
      : result.contagionRisk === 'MEDIUM'
      ? t.common.riskMedium
      : t.common.riskLow;

  const tempPct = Math.max(
    5,
    Math.min(100, Math.round(((scan.tempF - 98) / 9) * 100))
  );
  const activityPct = Math.max(5, Math.min(100, scan.activityDropPct));

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Breadcrumb & Field Sheet Utilities */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <Link href="/dashboard" className="hover:text-[#1C1917] font-medium">
              {t.nav.dashboard}
            </Link>
            <span>/</span>
            <Link href="/scan" className="hover:text-[#1C1917] font-medium">
              {t.nav.symptomScanner}
            </Link>
            <span>/</span>
            <span className="text-[#1C1917] font-semibold">
              #{scan.tagNumber}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="rounded-md border border-[#D6D3D1] bg-white hover:bg-[#F4F4F0] px-2.5 py-1 text-xs font-semibold text-[#1C1917] transition-colors cursor-pointer"
            >
              {t.diagnosis.copySummary}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-md border border-[#D6D3D1] bg-white hover:bg-[#F4F4F0] px-2.5 py-1 text-xs font-semibold text-[#1C1917] transition-colors cursor-pointer"
            >
              {t.diagnosis.printSheet}
            </button>
          </div>
        </div>

        {/* Official Veterinary Field Sheet Header */}
        <section className="bg-[#EAE8E1] border border-[#D6D3D1] rounded-md px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#166534]">
                {t.diagnosis.quarantinePlanBanner}
              </span>
              <span className="text-stone-400">•</span>
              <span className="text-[11px] font-mono text-stone-600">
                REF: {scan.id}
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#1C1917] mt-1 tabular-nums">
              Tag #{scan.tagNumber}
              {animal ? ` • ${animal.name} (${animal.breed})` : ''}
            </h1>
            <p className="text-xs text-stone-600 mt-0.5 tabular-nums">
              {new Date(scan.createdAt).toLocaleString('en-IN')} •{' '}
              {animal?.stall ?? 'Farm Shed'}
            </p>
          </div>

          <span
            className={`self-start sm:self-auto shrink-0 rounded-md border px-3 py-1.5 text-xs font-bold uppercase ${riskStyle.badge}`}
          >
            {translatedRisk} {t.diagnosis.contagionRiskSuffix}
          </span>
        </section>

        {actionBanner && (
          <div
            role="status"
            className="bg-emerald-50 border border-[#166534] rounded-md px-3.5 py-2.5 text-xs font-semibold text-[#166534]"
          >
            ✓ {actionBanner}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Clinical Assessment & Telemetry Gauges */}
          <div className="space-y-4">
            <section className="bg-white border border-[#D6D3D1] rounded-md p-4 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  {t.diagnosis.suspectedCondition}
                </p>
                <h2 className="text-xl font-semibold tracking-tight text-[#1C1917] mt-0.5">
                  {result.suspectedDisease}
                </h2>
              </div>

              {/* Confidence Percentage Bar */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold mb-1.5 tabular-nums">
                  <span className="text-stone-600">
                    {t.diagnosis.triageConfidence}
                  </span>
                  <span className="text-[#1C1917]">{result.confidencePct}%</span>
                </div>
                <div className="w-full h-2.5 bg-[#F4F4F0] rounded-sm border border-[#D6D3D1] overflow-hidden">
                  <div
                    className={`h-full transition-all ${riskStyle.bar}`}
                    style={{ width: `${result.confidencePct}%` }}
                  />
                </div>
              </div>

              <p className="text-xs leading-relaxed text-stone-700">
                {result.summary}
              </p>

              {/* Visual Temperature & Activity Gauge Bars */}
              <div className="pt-3 border-t border-[#D6D3D1] space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  {t.diagnosis.telemetryGauges}
                </p>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1 tabular-nums">
                    <span className="text-stone-600">{t.scan.bodyTemp}</span>
                    <span
                      className={`font-bold ${
                        scan.tempF >= 103.5
                          ? 'text-[#991B1B]'
                          : scan.tempF >= 102.5
                          ? 'text-[#B45309]'
                          : 'text-[#166534]'
                      }`}
                    >
                      {scan.tempF.toFixed(1)}°F
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#F4F4F0] rounded-sm border border-[#D6D3D1] overflow-hidden">
                    <div
                      className={
                        scan.tempF >= 103.5
                          ? 'h-full bg-[#991B1B]'
                          : scan.tempF >= 102.5
                          ? 'h-full bg-[#B45309]'
                          : 'h-full bg-[#166534]'
                      }
                      style={{ width: `${tempPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1 tabular-nums">
                    <span className="text-stone-600">{t.scan.activityDrop}</span>
                    <span className="font-bold text-[#1C1917]">
                      -{scan.activityDropPct}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#F4F4F0] rounded-sm border border-[#D6D3D1] overflow-hidden">
                    <div
                      className={
                        scan.activityDropPct >= 30
                          ? 'h-full bg-[#991B1B]'
                          : scan.activityDropPct >= 15
                          ? 'h-full bg-[#B45309]'
                          : 'h-full bg-[#166534]'
                      }
                      style={{ width: `${activityPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Scan Photo & Symptoms */}
              <div className="pt-3 border-t border-[#D6D3D1] flex items-center gap-3">
                <div className="w-24 h-18 shrink-0 rounded-md overflow-hidden">
                  <SafeImage
                    src={scan.imagePath}
                    alt={`Scan ${scan.id}`}
                    label={`Scan #${scan.tagNumber}`}
                    variant="banner"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-xs text-stone-600">
                  <span className="font-semibold text-[#1C1917]">
                    {t.diagnosis.reportedSymptoms}
                  </span>{' '}
                  {scan.symptoms.length > 0
                    ? scan.symptoms
                        .map((s) => t.scan.symptoms[s] ?? s)
                        .join(', ')
                    : '—'}
                </div>
              </div>
            </section>

            {/* Recommended Treatment */}
            <section className="bg-white border border-[#D6D3D1] rounded-md p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                {t.diagnosis.recommendedProtocol}
              </h3>
              <p className="text-xs leading-relaxed text-[#1C1917]">
                {result.recommendedTreatment}
              </p>
            </section>
          </div>

          {/* Right Column: Numbered Protocol Steps, Exposure Warning & Actions */}
          <div className="space-y-4">
            <section className="bg-white border border-[#D6D3D1] rounded-md p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  {t.diagnosis.isolationChecklist}
                </h3>
                {animal && (
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                      animal.status === 'Isolated'
                        ? 'bg-red-50 text-[#991B1B] border-red-300'
                        : animal.status === 'At Risk'
                        ? 'bg-amber-50 text-[#B45309] border-amber-300'
                        : 'bg-emerald-50 text-[#166534] border-emerald-300'
                    }`}
                  >
                    {animal.status}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {result.isolationSteps.map((step, idx) => {
                  const checked = !!checkedSteps[idx];
                  const stepNum = String(idx + 1).padStart(2, '0');
                  return (
                    <label
                      key={idx}
                      className={`flex items-start gap-3 rounded-md border p-3 text-xs cursor-pointer transition-colors ${
                        checked
                          ? 'bg-[#F9F8F6] border-emerald-300 text-stone-500'
                          : 'bg-[#F4F4F0] border-[#D6D3D1] text-[#1C1917] hover:border-stone-400'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleStep(idx)}
                        className="mt-0.5 h-4 w-4 accent-[#166534]"
                      />
                      <span className="font-mono text-[11px] font-bold text-stone-500 mt-0.5 tabular-nums">
                        {stepNum}
                      </span>
                      <span className={checked ? 'line-through' : ''}>
                        {step}
                      </span>
                    </label>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleMarkIsolated}
                disabled={isolating || isolatedSuccess}
                className={`w-full rounded-md py-2.5 px-4 text-xs font-bold transition-colors cursor-pointer ${
                  isolatedSuccess
                    ? 'bg-red-50 text-[#991B1B] border border-[#991B1B] cursor-default'
                    : 'bg-[#991B1B] hover:bg-red-900 text-white'
                }`}
              >
                {isolatedSuccess
                  ? t.diagnosis.markedIsolated
                  : isolating
                  ? t.common.loading
                  : t.diagnosis.markIsolated}
              </button>
            </section>

            {/* Nearby Stall Exposure Warning */}
            <section className="bg-amber-50 border border-[#B45309] border-l-4 border-l-[#B45309] rounded-md p-4 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                {t.diagnosis.nearbyWarning}
              </h3>
              <p className="text-xs leading-relaxed text-[#1C1917]">
                {result.exposedWarning}
              </p>
              {nearbyAnimals.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-1.5">
                  {nearbyAnimals.slice(0, 4).map((mate) => (
                    <span
                      key={mate.tagNumber}
                      className="inline-flex items-center rounded-md border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1C1917] tabular-nums"
                    >
                      Tag #{mate.tagNumber} ({mate.stall})
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* Bottom Action Buttons */}
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setActionBanner(
                    'Community Alert Broadcast: Early biosecurity warning sent to 14 neighboring farms within 5 km.'
                  )
                }
                className="rounded-md border border-[#D6D3D1] bg-white hover:bg-[#F4F4F0] text-[#1C1917] font-bold text-xs py-3 px-4 transition-colors cursor-pointer"
              >
                {t.diagnosis.broadcastAlert}
              </button>

              <button
                type="button"
                onClick={handleSendReportAndBookVet}
                disabled={bookingVet}
                className="rounded-md bg-[#166534] hover:bg-[#14532D] disabled:opacity-60 text-white font-bold text-xs py-3 px-4 transition-colors cursor-pointer"
              >
                {bookingVet
                  ? t.common.loading
                  : t.diagnosis.sendReportBookVet}
              </button>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

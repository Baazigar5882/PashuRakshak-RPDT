'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import SafeImage from '@/components/SafeImage';
import { useLanguage } from '@/components/LanguageContext';
import { useToast } from '@/components/ToastContext';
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
        badge: 'bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border-[var(--status-danger-border)]',
        bar: 'bg-[var(--status-danger-text)]',
      };
    case 'MEDIUM':
      return {
        badge: 'bg-[var(--status-warn-bg)] text-[var(--status-warn-text)] border-[var(--status-warn-border)]',
        bar: 'bg-[var(--status-warn-text)]',
      };
    case 'LOW':
      return {
        badge: 'bg-[var(--status-ok-bg)] text-[var(--status-ok-text)] border-[var(--accent)]',
        bar: 'bg-[var(--accent)]',
      };
  }
}

export default function DiagnosisDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { t } = useLanguage();
  const { showToast } = useToast();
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
      const msg = `Tag #${json.animal.tagNumber} → Isolation Shed (${t.common.statusIsolated}).`;
      setActionBanner(msg);
      showToast(msg);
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
      showToast('Field summary copied.');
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
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4 text-xs text-[var(--text-muted)]">
          {t.common.loading}
        </div>
      </AppShell>
    );
  }

  if (error || !data) {
    return (
      <AppShell>
        <div className="bg-[var(--bg-surface)] border border-[var(--status-danger-border)] rounded-md p-4 space-y-3">
          <p className="text-sm font-bold text-[var(--status-danger-text)]">
            {error || 'Report unavailable'}
          </p>
          <Link
            href="/scan"
            className="inline-block rounded-md bg-[var(--accent)] text-[var(--accent-text)] text-xs font-semibold px-3 py-2"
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
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Link href="/dashboard" className="hover:text-[var(--text-primary)] font-medium">
              {t.nav.dashboard}
            </Link>
            <span>/</span>
            <Link href="/scan" className="hover:text-[var(--text-primary)] font-medium">
              {t.nav.symptomScanner}
            </Link>
            <span>/</span>
            <span className="text-[var(--text-primary)] font-semibold">
              #{scan.tagNumber}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {t.diagnosis.copySummary}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {t.diagnosis.printSheet}
            </button>
          </div>
        </div>

        {/* Official Veterinary Field Sheet Header */}
        <section className="bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-md px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--status-ok-text)]">
                {t.diagnosis.quarantinePlanBanner}
              </span>
              <span className="text-[var(--text-muted)]">•</span>
              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                REF: {scan.id}
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] mt-1 tabular-nums">
              Tag #{scan.tagNumber}
              {animal ? ` • ${animal.name} (${animal.breed})` : ''}
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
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
            className="bg-[var(--status-ok-bg)] border border-[var(--accent)] rounded-md px-3.5 py-2.5 text-xs font-semibold text-[var(--status-ok-text)]"
          >
            ✓ {actionBanner}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Clinical Assessment & Telemetry Gauges */}
          <div className="space-y-4">
            <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.diagnosis.suspectedCondition}
                </p>
                <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] mt-0.5">
                  {result.suspectedDisease}
                </h2>
              </div>

              {/* Confidence Percentage Bar */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold mb-1.5 tabular-nums">
                  <span className="text-[var(--text-muted)]">
                    {t.diagnosis.triageConfidence}
                  </span>
                  <span className="text-[var(--text-primary)]">{result.confidencePct}%</span>
                </div>
                <div className="w-full h-2.5 bg-[var(--bg-canvas)] rounded-sm border border-[var(--border-subtle)] overflow-hidden">
                  <div
                    className={`h-full motion-safe:transition-all motion-safe:duration-500 ease-out ${riskStyle.bar}`}
                    style={{ width: `${result.confidencePct}%` }}
                  />
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                {result.summary}
              </p>

              {/* Visual Temperature & Activity Gauge Bars */}
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.diagnosis.telemetryGauges}
                </p>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1 tabular-nums">
                    <span className="text-[var(--text-muted)]">{t.scan.bodyTemp}</span>
                    <span
                      className={`font-bold ${
                        scan.tempF >= 103.5
                          ? 'text-[var(--status-danger-text)]'
                          : scan.tempF >= 102.5
                          ? 'text-[var(--status-warn-text)]'
                          : 'text-[var(--status-ok-text)]'
                      }`}
                    >
                      {scan.tempF.toFixed(1)}°F
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[var(--bg-canvas)] rounded-sm border border-[var(--border-subtle)] overflow-hidden">
                    <div
                      className={
                        scan.tempF >= 103.5
                          ? 'h-full bg-[var(--status-danger-text)]'
                          : scan.tempF >= 102.5
                          ? 'h-full bg-[var(--status-warn-text)]'
                          : 'h-full bg-[var(--accent)]'
                      }
                      style={{ width: `${tempPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1 tabular-nums">
                    <span className="text-[var(--text-muted)]">{t.scan.activityDrop}</span>
                    <span className="font-bold text-[var(--text-primary)]">
                      -{scan.activityDropPct}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[var(--bg-canvas)] rounded-sm border border-[var(--border-subtle)] overflow-hidden">
                    <div
                      className={
                        scan.activityDropPct >= 30
                          ? 'h-full bg-[var(--status-danger-text)]'
                          : scan.activityDropPct >= 15
                          ? 'h-full bg-[var(--status-warn-text)]'
                          : 'h-full bg-[var(--accent)]'
                      }
                      style={{ width: `${activityPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Scan Photo & Symptoms */}
              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center gap-3">
                <div className="w-24 h-18 shrink-0 rounded-md overflow-hidden">
                  <SafeImage
                    src={scan.imagePath}
                    alt={`Scan ${scan.id}`}
                    label={`Scan #${scan.tagNumber}`}
                    variant="banner"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  <span className="font-semibold text-[var(--text-primary)]">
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
            <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                {t.diagnosis.recommendedProtocol}
              </h3>
              <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                {result.recommendedTreatment}
              </p>
            </section>
          </div>

          {/* Right Column: Numbered Protocol Steps, Exposure Warning & Actions */}
          <div className="space-y-4">
            <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.diagnosis.isolationChecklist}
                </h3>
                {animal && (
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                      animal.status === 'Isolated'
                        ? 'bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border-[var(--status-danger-border)]'
                        : animal.status === 'At Risk'
                        ? 'bg-[var(--status-warn-bg)] text-[var(--status-warn-text)] border-[var(--status-warn-border)]'
                        : 'bg-[var(--status-ok-bg)] text-[var(--status-ok-text)] border-[var(--status-ok-border)]'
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
                          ? 'bg-[var(--bg-subtle)]/60 border-[var(--status-ok-border)] text-[var(--text-muted)]'
                          : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleStep(idx)}
                        className="mt-0.5 h-4 w-4 accent-[#166534]"
                      />
                      <span className="font-mono text-[11px] font-bold text-[var(--text-muted)] mt-0.5 tabular-nums">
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
                    ? 'bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border border-[var(--status-danger-border)] cursor-default'
                    : 'bg-[var(--status-danger-text)] hover:bg-red-900 text-white'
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
            <section className="bg-[var(--status-warn-bg)] border border-[var(--status-warn-border)] border-l-4 border-l-[var(--status-warn-border)] rounded-md p-4 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--status-warn-text)]">
                {t.diagnosis.nearbyWarning}
              </h3>
              <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                {result.exposedWarning}
              </p>
              {nearbyAnimals.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-1.5">
                  {nearbyAnimals.slice(0, 4).map((mate) => (
                    <span
                      key={mate.tagNumber}
                      className="inline-flex items-center rounded-md border border-[var(--status-warn-border)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] tabular-nums"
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
                onClick={() => {
                  const msg =
                    'Community Alert Broadcast: Early biosecurity warning sent to 14 neighboring farms within 5 km.';
                  setActionBanner(msg);
                  showToast('Alert broadcast to 14 local farms.');
                }}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)] text-[var(--text-primary)] font-bold text-xs py-3 px-4 active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 ease-out cursor-pointer"
              >
                {t.diagnosis.broadcastAlert}
              </button>

              <button
                type="button"
                onClick={handleSendReportAndBookVet}
                disabled={bookingVet}
                className="rounded-md bg-[var(--accent)] hover:opacity-90 disabled:opacity-60 text-[var(--accent-text)] font-bold text-xs py-3 px-4 active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 ease-out cursor-pointer"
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

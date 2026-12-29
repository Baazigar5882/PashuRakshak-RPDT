'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import DoctorShell from '@/components/DoctorShell';
import SafeImage from '@/components/SafeImage';
import { useLanguage } from '@/components/LanguageContext';
import { useToast } from '@/components/ToastContext';
import type { ContagionRisk } from '@/lib/diseaseEngine';
import type { Animal, AnimalStatus, HealthScan, VisitStatus } from '@/lib/mockStore';

interface CaseDetailItem extends HealthScan {
  farmName: string;
  village: string;
  animal: Animal | null;
}

interface CaseDetailResponse {
  caseItem: CaseDetailItem;
  nearbyAnimals: Animal[];
}

const DIAGNOSIS_OPTIONS = [
  'Lumpy Skin Disease (LSD)',
  'Foot-and-Mouth Disease (FMD)',
  'Bovine Mastitis',
  'Bovine Respiratory Disease (BRD)',
  'Heat Stress / Mild Dehydration',
  'Cleared / Healthy',
];

function getRiskBadge(risk: ContagionRisk): string {
  switch (risk) {
    case 'HIGH':
      return 'bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border-[var(--status-danger-border)]';
    case 'MEDIUM':
      return 'bg-[var(--status-warn-bg)] text-[var(--status-warn-text)] border-[var(--status-warn-border)]';
    case 'LOW':
      return 'bg-[var(--status-ok-bg)] text-[var(--status-ok-text)] border-[var(--accent)]';
  }
}

export default function DoctorCaseReviewPage() {
  const params = useParams<{ id: string }>();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const caseId = params?.id ?? '';

  const [data, setData] = useState<CaseDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [confirmedDisease, setConfirmedDisease] = useState(
    'Lumpy Skin Disease (LSD)'
  );
  const [doctorNotes, setDoctorNotes] = useState('');
  const [prescribedMedicine, setPrescribedMedicine] = useState('');
  const [visitTime, setVisitTime] = useState('Today, 4:30 PM');
  const [visitStatus, setVisitStatus] = useState<VisitStatus>(
    'Confirmed & Treated'
  );
  const [animalStatus, setAnimalStatus] = useState<AnimalStatus>('Isolated');
  const [submitting, setSubmitting] = useState(false);
  const [confirmationBanner, setConfirmationBanner] = useState('');

  useEffect(() => {
    if (!caseId) return;
    let active = true;

    async function loadCase() {
      try {
        const res = await fetch(
          `/api/doctor/cases/${encodeURIComponent(caseId)}`,
          { cache: 'no-store' }
        );
        if (!res.ok) throw new Error('Case not found.');
        const json = (await res.json()) as CaseDetailResponse;
        if (!active) return;

        setData(json);
        const c = json.caseItem;
        const initialDisease =
          c.confirmedDisease || c.result.suspectedDisease;
        const matchedOption =
          DIAGNOSIS_OPTIONS.find((opt) =>
            opt.toLowerCase().includes(initialDisease.toLowerCase().split(' ')[0])
          ) ?? DIAGNOSIS_OPTIONS[0];
        setConfirmedDisease(matchedOption);
        setDoctorNotes(c.doctorNotes ?? '');
        setPrescribedMedicine(
          c.prescribedMedicine ??
            'Meloxicam 15 ml IM + Enrofloxacin 10% (15 ml IM) + Antiseptic Spray'
        );
        setVisitTime(c.visitTime || 'Today, 4:30 PM');
        setVisitStatus(
          c.visitStatus === 'Pending Review'
            ? 'Confirmed & Treated'
            : c.visitStatus
        );
        setAnimalStatus(c.animal?.status ?? 'At Risk');
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load case details.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCase();
    return () => {
      active = false;
    };
  }, [caseId]);

  async function handleConfirmAndPush(e: React.FormEvent) {
    e.preventDefault();
    if (!data) return;

    setSubmitting(true);
    setError('');
    setConfirmationBanner('');

    try {
      const res = await fetch(
        `/api/doctor/cases/${encodeURIComponent(data.caseItem.id)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            confirmedDisease,
            doctorNotes,
            prescribedMedicine,
            visitTime,
            visitStatus,
            animalStatus:
              confirmedDisease === 'Cleared / Healthy'
                ? 'Healthy'
                : animalStatus,
          }),
        }
      );

      const json = (await res.json()) as {
        caseItem?: CaseDetailItem;
        error?: string;
      };
      if (!res.ok || !json.caseItem) {
        throw new Error(json.error || 'Failed to push diagnosis to farmer.');
      }

      setData((prev) =>
        prev ? { ...prev, caseItem: json.caseItem! } : prev
      );
      const msg = `✓ ${confirmedDisease} → ${json.caseItem.farmName} (/vet & /herd updated)`;
      setConfirmationBanner(msg);
      showToast(`Diagnosis pushed to ${json.caseItem.farmName}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save doctor review.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <DoctorShell>
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4 text-xs text-[var(--text-muted)]">
          {t.common.loading}
        </div>
      </DoctorShell>
    );
  }

  if (error && !data) {
    return (
      <DoctorShell>
        <div className="bg-[var(--bg-surface)] border border-[var(--status-danger-border)] rounded-md p-4 space-y-3">
          <p className="text-sm font-bold text-[var(--status-danger-text)]">{error}</p>
          <Link
            href="/doctor/dashboard"
            className="inline-block rounded-md bg-[var(--accent)] text-[var(--accent-text)] text-xs font-semibold px-3 py-2"
          >
            {t.common.back}
          </Link>
        </div>
      </DoctorShell>
    );
  }

  if (!data) return null;

  const { caseItem, nearbyAnimals } = data;
  const { animal, result } = caseItem;

  const tempPct = Math.max(
    5,
    Math.min(100, Math.round(((caseItem.tempF - 98) / 9) * 100))
  );
  const baselinePct = Math.round(((101.5 - 98) / 9) * 100);
  const activityPct = Math.max(5, Math.min(100, caseItem.activityDropPct));

  return (
    <DoctorShell>
      <div className="space-y-5">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Link
              href="/doctor/dashboard"
              className="hover:text-[var(--text-primary)] font-medium"
            >
              {t.nav.caseQueue}
            </Link>
            <span>/</span>
            <span className="text-[var(--text-primary)] font-semibold">
              #{caseItem.tagNumber}
            </span>
          </div>
          <Link
            href="/doctor/dashboard"
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)]"
          >
            ← {t.common.back}
          </Link>
        </div>

        {/* Case Header Banner */}
        <section className="bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-md px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--status-ok-text)]">
              {t.doctor.caseReviewBanner}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] mt-0.5 tabular-nums">
              Tag #{caseItem.tagNumber} • {animal?.name ?? 'Animal'} (
              {animal?.breed ?? 'Cattle'})
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
              {caseItem.farmName} ({caseItem.village}) •{' '}
              {animal?.stall ?? 'Shed'}
            </p>
          </div>
          <span
            className={`self-start sm:self-auto shrink-0 rounded-md border px-3 py-1.5 text-xs font-bold uppercase ${getRiskBadge(
              result.contagionRisk
            )}`}
          >
            {result.contagionRisk} {t.diagnosis.contagionRiskSuffix}
          </span>
        </section>

        {confirmationBanner && (
          <div
            role="status"
            className="bg-[var(--status-ok-bg)] border border-[var(--accent)] rounded-md px-4 py-3 text-xs font-semibold text-[var(--status-ok-text)]"
          >
            {confirmationBanner}
          </div>
        )}

        {error && (
          <div className="bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] rounded-md p-3 text-xs font-medium text-[var(--status-danger-text)]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Full Farmer-Submitted Report */}
          <div className="space-y-4">
            <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4 space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t.doctor.farmerReportTitle}
              </h2>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <div className="h-32 rounded-md overflow-hidden">
                    <SafeImage
                      src={
                        animal?.imagePath ??
                        `/images/animals/tag-${caseItem.tagNumber}.jpg`
                      }
                      alt={`Tag #${caseItem.tagNumber}`}
                      label={`#${caseItem.tagNumber}`}
                      variant="animal"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="h-32 rounded-md overflow-hidden">
                    <SafeImage
                      src={caseItem.imagePath}
                      alt={`Scan evidence for Tag #${caseItem.tagNumber}`}
                      label={`Scan #${caseItem.tagNumber}`}
                      variant="banner"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Collar Vitals with Normal-Baseline Comparison Bar */}
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.diagnosis.telemetryGauges}
                </p>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1 tabular-nums">
                    <span className="text-[var(--text-muted)]">
                      {t.scan.bodyTemp} (101.5°F)
                    </span>
                    <span
                      className={`font-bold ${
                        caseItem.tempF >= 103.5
                          ? 'text-[var(--status-danger-text)]'
                          : caseItem.tempF >= 102.5
                          ? 'text-[var(--status-warn-text)]'
                          : 'text-[var(--status-ok-text)]'
                      }`}
                    >
                      {caseItem.tempF.toFixed(1)}°F
                    </span>
                  </div>
                  <div className="relative w-full h-2.5 bg-[var(--bg-canvas)] rounded-sm border border-[var(--border-subtle)]">
                    <div
                      className={`h-full rounded-sm motion-safe:transition-all motion-safe:duration-500 ease-out ${
                        caseItem.tempF >= 103.5
                          ? 'bg-[var(--status-danger-text)]'
                          : caseItem.tempF >= 102.5
                          ? 'bg-[var(--status-warn-text)]'
                          : 'bg-[var(--accent)]'
                      }`}
                      style={{ width: `${tempPct}%` }}
                    />
                    <span
                      title="Normal 101.5°F Baseline"
                      className="absolute -top-1 -bottom-1 w-0.5 bg-[#1C1917]"
                      style={{ left: `${baselinePct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1 tabular-nums">
                    <span className="text-[var(--text-muted)]">{t.scan.activityDrop}</span>
                    <span className="font-bold text-[var(--text-primary)]">
                      -{caseItem.activityDropPct}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[var(--bg-canvas)] rounded-sm border border-[var(--border-subtle)] overflow-hidden">
                    <div
                      className={
                        caseItem.activityDropPct >= 30
                          ? 'h-full bg-[var(--status-danger-text)]'
                          : 'h-full bg-[var(--status-warn-text)]'
                      }
                      style={{ width: `${activityPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Checked Symptoms */}
              <div className="pt-3 border-t border-[var(--border-subtle)]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                  {t.diagnosis.reportedSymptoms}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {caseItem.symptoms.length > 0 ? (
                    caseItem.symptoms.map((sym) => (
                      <span
                        key={sym}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]"
                      >
                        ✓ {t.scan.symptoms[sym] ?? sym}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[var(--text-muted)]">—</span>
                  )}
                </div>
              </div>

              {/* Engine Triage Prediction */}
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {t.diagnosis.suspectedCondition}
                  </p>
                  <span className="text-xs font-bold text-[var(--text-primary)] tabular-nums">
                    {result.confidencePct}%
                  </span>
                </div>
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  {result.suspectedDisease}
                </p>
                <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                  {result.summary}
                </p>
              </div>
            </section>

            {/* Exposed Nearby Herd Mates */}
            {nearbyAnimals.length > 0 && (
              <section className="bg-[var(--status-warn-bg)] border border-[var(--status-warn-border)] border-l-4 border-l-[var(--status-warn-border)] rounded-md p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--status-warn-text)]">
                  {t.diagnosis.nearbyWarning}
                </h3>
                <p className="text-xs text-[var(--text-primary)]">
                  {result.exposedWarning}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {nearbyAnimals.slice(0, 4).map((m) => (
                    <span
                      key={m.tagNumber}
                      className="rounded-md border border-[var(--status-warn-border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-primary)] tabular-nums"
                    >
                      Tag #{m.tagNumber} ({m.stall})
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Doctor Action Form */}
          <div className="space-y-4">
            <form
              onSubmit={handleConfirmAndPush}
              className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-5 space-y-4"
            >
              <div className="border-b border-[var(--border-subtle)] pb-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.doctor.vetDecisionLabel}
                </p>
                <h2 className="text-lg font-bold text-[var(--text-primary)] mt-0.5">
                  {t.doctor.confirmOverrideLabel}
                </h2>
              </div>

              <div>
                <label
                  htmlFor="diagnosis-select"
                  className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5"
                >
                  {t.doctor.confirmOverrideLabel}
                </label>
                <select
                  id="diagnosis-select"
                  value={confirmedDisease}
                  onChange={(e) => {
                    const val = e.target.value;
                    setConfirmedDisease(val);
                    if (val === 'Cleared / Healthy') {
                      setAnimalStatus('Healthy');
                    } else if (
                      val.includes('Lumpy Skin') ||
                      val.includes('Foot-and-Mouth')
                    ) {
                      setAnimalStatus('Isolated');
                    } else {
                      setAnimalStatus('At Risk');
                    }
                  }}
                  className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                >
                  {DIAGNOSIS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="animal-status-select"
                    className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5"
                  >
                    {t.doctor.herdIsolationLabel}
                  </label>
                  <select
                    id="animal-status-select"
                    value={animalStatus}
                    onChange={(e) =>
                      setAnimalStatus(e.target.value as AnimalStatus)
                    }
                    className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <option value="Isolated">{t.common.statusIsolated}</option>
                    <option value="At Risk">{t.common.statusAtRisk}</option>
                    <option value="Healthy">{t.common.statusHealthy}</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="visit-status-select"
                    className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5"
                  >
                    {t.doctor.workflowStatusLabel}
                  </label>
                  <select
                    id="visit-status-select"
                    value={visitStatus}
                    onChange={(e) =>
                      setVisitStatus(e.target.value as VisitStatus)
                    }
                    className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <option value="Visit Scheduled">Visit Scheduled</option>
                    <option value="Confirmed & Treated">
                      Confirmed &amp; Treated
                    </option>
                    <option value="Pending Review">Pending Review</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="visit-time-input"
                  className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5"
                >
                  {t.doctor.visitTimeLabel}
                </label>
                <input
                  id="visit-time-input"
                  type="text"
                  value={visitTime}
                  onChange={(e) => setVisitTime(e.target.value)}
                  placeholder="e.g. Today, 4:30 PM"
                  className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label
                  htmlFor="medicine-input"
                  className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5"
                >
                  {t.doctor.prescribedMedLabel}
                </label>
                <textarea
                  id="medicine-input"
                  rows={2}
                  value={prescribedMedicine}
                  onChange={(e) => setPrescribedMedicine(e.target.value)}
                  className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label
                  htmlFor="doctor-notes-input"
                  className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5"
                >
                  {t.doctor.clinicalNotesLabel}
                </label>
                <textarea
                  id="doctor-notes-input"
                  rows={3}
                  value={doctorNotes}
                  onChange={(e) => setDoctorNotes(e.target.value)}
                  className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="sticky bottom-20 md:bottom-4 z-20 rounded-md bg-[var(--bg-surface)]/95 backdrop-blur-sm border border-[var(--border-subtle)] shadow-sm p-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-md bg-[var(--accent)] hover:opacity-90 disabled:opacity-60 text-[var(--accent-text)] font-bold text-sm py-2.5 px-4 active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 ease-out cursor-pointer"
                >
                  {submitting ? t.common.loading : t.doctor.confirmAndPushBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DoctorShell>
  );
}

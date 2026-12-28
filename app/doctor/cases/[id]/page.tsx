'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import DoctorShell from '@/components/DoctorShell';
import SafeImage from '@/components/SafeImage';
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
      return 'bg-red-50 text-[#991B1B] border-[#991B1B]';
    case 'MEDIUM':
      return 'bg-amber-50 text-[#B45309] border-[#B45309]';
    case 'LOW':
      return 'bg-emerald-50 text-[#166534] border-[#166534]';
  }
}

export default function DoctorCaseReviewPage() {
  const params = useParams<{ id: string }>();
  const caseId = params?.id ?? '';

  const [data, setData] = useState<CaseDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Doctor Action Form state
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
      setConfirmationBanner(
        `Diagnosis confirmed (${confirmedDisease}) & prescription pushed to ${json.caseItem.farmName}. Farmer's /vet checklist and /herd status updated.`
      );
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
        <div className="bg-white border border-[#D6D3D1] rounded-md p-4 text-xs text-stone-600">
          Loading farmer case submission...
        </div>
      </DoctorShell>
    );
  }

  if (error && !data) {
    return (
      <DoctorShell>
        <div className="bg-white border border-[#991B1B] rounded-md p-4 space-y-3">
          <p className="text-sm font-bold text-[#991B1B]">{error}</p>
          <Link
            href="/doctor/dashboard"
            className="inline-block rounded-md bg-[#166534] text-white text-xs font-semibold px-3 py-2"
          >
            Back to Case Queue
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
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <Link
              href="/doctor/dashboard"
              className="hover:text-[#1C1917] font-medium"
            >
              Case Queue
            </Link>
            <span>/</span>
            <span className="text-[#1C1917] font-semibold">
              Case #{caseItem.tagNumber} ({caseItem.id})
            </span>
          </div>
          <Link
            href="/doctor/dashboard"
            className="rounded-md border border-[#D6D3D1] bg-white hover:bg-[#F4F4F0] px-3 py-1 text-xs font-semibold text-[#1C1917]"
          >
            ← Back to Queue
          </Link>
        </div>

        {/* Case Header Banner */}
        <section className="bg-[#EAE8E1] border border-[#D6D3D1] rounded-md px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#166534]">
              CASE REVIEW &amp; PRESCRIPTION SHEET
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-[#1C1917] mt-0.5 tabular-nums">
              Tag #{caseItem.tagNumber} • {animal?.name ?? 'Animal'} (
              {animal?.breed ?? 'Cattle'})
            </h1>
            <p className="text-xs text-stone-600 mt-0.5 tabular-nums">
              {caseItem.farmName} ({caseItem.village}) •{' '}
              {animal?.stall ?? 'Shed'} • Submitted{' '}
              {new Date(caseItem.createdAt).toLocaleString('en-IN')}
            </p>
          </div>
          <span
            className={`self-start sm:self-auto shrink-0 rounded-md border px-3 py-1.5 text-xs font-bold uppercase ${getRiskBadge(
              result.contagionRisk
            )}`}
          >
            {result.contagionRisk} CONTAGION RISK
          </span>
        </section>

        {confirmationBanner && (
          <div
            role="status"
            className="bg-emerald-50 border border-[#166534] rounded-md px-4 py-3 text-xs font-semibold text-[#166534]"
          >
            ✓ {confirmationBanner}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-[#991B1B] rounded-md p-3 text-xs font-medium text-[#991B1B]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Full Farmer-Submitted Report */}
          <div className="space-y-4">
            <section className="bg-white border border-[#D6D3D1] rounded-md p-4 space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Farmer-Submitted Visual &amp; Telemetry Report
              </h2>

              {/* Animal Thumbnail + Lesion Scan Photo */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <p className="text-[10px] font-semibold uppercase text-stone-500 mb-1">
                    Animal ID
                  </p>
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
                  <p className="text-[10px] font-semibold uppercase text-stone-500 mb-1">
                    Lesion / Scan Photo Evidence
                  </p>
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
              <div className="pt-3 border-t border-[#D6D3D1] space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Smart Collar Vitals vs Normal Baseline
                </p>

                <div>
                  <div className="flex justify-between text-xs font-medium mb-1 tabular-nums">
                    <span className="text-stone-600">
                      Body Temp (Normal Baseline: 101.5°F)
                    </span>
                    <span
                      className={`font-bold ${
                        caseItem.tempF >= 103.5
                          ? 'text-[#991B1B]'
                          : caseItem.tempF >= 102.5
                          ? 'text-[#B45309]'
                          : 'text-[#166534]'
                      }`}
                    >
                      {caseItem.tempF.toFixed(1)}°F
                    </span>
                  </div>
                  <div className="relative w-full h-2.5 bg-[#F4F4F0] rounded-sm border border-[#D6D3D1]">
                    <div
                      className={`h-full rounded-sm ${
                        caseItem.tempF >= 103.5
                          ? 'bg-[#991B1B]'
                          : caseItem.tempF >= 102.5
                          ? 'bg-[#B45309]'
                          : 'bg-[#166534]'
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
                    <span className="text-stone-600">Activity Drop</span>
                    <span className="font-bold text-[#1C1917]">
                      -{caseItem.activityDropPct}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#F4F4F0] rounded-sm border border-[#D6D3D1] overflow-hidden">
                    <div
                      className={
                        caseItem.activityDropPct >= 30
                          ? 'h-full bg-[#991B1B]'
                          : 'h-full bg-[#B45309]'
                      }
                      style={{ width: `${activityPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Checked Symptoms */}
              <div className="pt-3 border-t border-[#D6D3D1]">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
                  Checked Farmer Symptoms
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {caseItem.symptoms.length > 0 ? (
                    caseItem.symptoms.map((sym) => (
                      <span
                        key={sym}
                        className="rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2.5 py-1 text-xs font-semibold text-[#1C1917]"
                      >
                        ✓ {sym}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-stone-500">
                      No symptoms checked
                    </span>
                  )}
                </div>
              </div>

              {/* Engine Triage Prediction */}
              <div className="pt-3 border-t border-[#D6D3D1] space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Engine Triage Prediction
                  </p>
                  <span className="text-xs font-bold text-[#1C1917] tabular-nums">
                    {result.confidencePct}% Confidence
                  </span>
                </div>
                <p className="text-sm font-bold text-[#1C1917]">
                  {result.suspectedDisease}
                </p>
                <p className="text-xs leading-relaxed text-stone-600">
                  {result.summary}
                </p>
              </div>
            </section>

            {/* Exposed Nearby Herd Mates */}
            {nearbyAnimals.length > 0 && (
              <section className="bg-amber-50 border border-[#B45309] border-l-4 border-l-[#B45309] rounded-md p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                  Adjacent Stall Herd Exposure
                </h3>
                <p className="text-xs text-[#1C1917]">
                  {result.exposedWarning}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {nearbyAnimals.slice(0, 4).map((m) => (
                    <span
                      key={m.tagNumber}
                      className="rounded-md border border-amber-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-[#1C1917] tabular-nums"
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
              className="bg-white border border-[#D6D3D1] rounded-md p-5 space-y-4"
            >
              <div className="border-b border-[#D6D3D1] pb-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Veterinary Officer Decision
                </p>
                <h2 className="text-lg font-bold text-[#1C1917] mt-0.5">
                  Confirm Diagnosis &amp; Prescribe Treatment
                </h2>
              </div>

              {/* Confirm or Override Diagnosis */}
              <div>
                <label
                  htmlFor="diagnosis-select"
                  className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                >
                  Confirm or Override Diagnosis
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
                  className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-3 py-2.5 text-sm font-medium text-[#1C1917] focus:outline-none focus:border-[#166534]"
                >
                  {DIAGNOSIS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Animal Herd Status & Visit Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="animal-status-select"
                    className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                  >
                    Herd Isolation Status
                  </label>
                  <select
                    id="animal-status-select"
                    value={animalStatus}
                    onChange={(e) =>
                      setAnimalStatus(e.target.value as AnimalStatus)
                    }
                    className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-3 py-2 text-xs font-semibold text-[#1C1917]"
                  >
                    <option value="Isolated">Isolated (Isolation Shed)</option>
                    <option value="At Risk">At Risk (Monitor)</option>
                    <option value="Healthy">Healthy (Cleared)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="visit-status-select"
                    className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                  >
                    Case Workflow Status
                  </label>
                  <select
                    id="visit-status-select"
                    value={visitStatus}
                    onChange={(e) =>
                      setVisitStatus(e.target.value as VisitStatus)
                    }
                    className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-3 py-2 text-xs font-semibold text-[#1C1917]"
                  >
                    <option value="Visit Scheduled">Visit Scheduled</option>
                    <option value="Confirmed & Treated">
                      Confirmed &amp; Treated
                    </option>
                    <option value="Pending Review">Pending Review</option>
                  </select>
                </div>
              </div>

              {/* Visit Time */}
              <div>
                <label
                  htmlFor="visit-time-input"
                  className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                >
                  Scheduled Farm Visit Time
                </label>
                <input
                  id="visit-time-input"
                  type="text"
                  value={visitTime}
                  onChange={(e) => setVisitTime(e.target.value)}
                  placeholder="e.g. Today, 4:30 PM"
                  className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#166534]"
                />
              </div>

              {/* Prescribed Medicine / Dosage */}
              <div>
                <label
                  htmlFor="medicine-input"
                  className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                >
                  Prescribed Medicine &amp; Dosage (Synced to Farmer /vet)
                </label>
                <textarea
                  id="medicine-input"
                  rows={2}
                  value={prescribedMedicine}
                  onChange={(e) => setPrescribedMedicine(e.target.value)}
                  placeholder="e.g. Meloxicam 15 ml IM + Enrofloxacin 10% (15 ml IM)"
                  className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#166534]"
                />
              </div>

              {/* Clinical Notes */}
              <div>
                <label
                  htmlFor="doctor-notes-input"
                  className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                >
                  Clinical Notes &amp; Biosecurity Instructions
                </label>
                <textarea
                  id="doctor-notes-input"
                  rows={3}
                  value={doctorNotes}
                  onChange={(e) => setDoctorNotes(e.target.value)}
                  placeholder="Enter clinical observations, isolation instructions, or follow-up check timing..."
                  className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#166534]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-[#166534] hover:bg-[#14532D] disabled:opacity-60 text-white font-bold text-sm py-3 px-4 transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Pushing Diagnosis & Rx...'
                  : 'Confirm Diagnosis & Push to Farmer'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </DoctorShell>
  );
}

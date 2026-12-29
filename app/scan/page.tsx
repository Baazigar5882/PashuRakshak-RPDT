'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import AppShell from '@/components/AppShell';
import SafeImage from '@/components/SafeImage';
import { useLanguage } from '@/components/LanguageContext';
import type { Animal, FarmProfile } from '@/lib/mockStore';

interface SymptomOption {
  key: string;
  hint: string;
  icon: React.ReactNode;
}

const SYMPTOM_OPTIONS: SymptomOption[] = [
  {
    key: 'High Fever',
    hint: '≥ 103.0°F',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 3v9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5V3z" />
      </svg>
    ),
  },
  {
    key: 'Skin Lumps',
    hint: 'Nodules',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
        <circle cx="7" cy="8" r="2.2" />
        <circle cx="13.5" cy="12" r="2.5" />
      </svg>
    ),
  },
  {
    key: 'Mouth Drool',
    hint: 'Salivation',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 4c2.5 3.5 4 5.5 4 8a4 4 0 11-8 0c0-2.5 1.5-4.5 4-8z" />
      </svg>
    ),
  },
  {
    key: 'Limping',
    hint: 'Hoof pain',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 16l4-6 3 2 2-6" />
      </svg>
    ),
  },
  {
    key: 'Low Milk',
    hint: 'Yield drop',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l5 5 5-5M10 4v11" />
      </svg>
    ),
  },
  {
    key: 'Coughing',
    hint: 'Airway',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 10h6m2-3l3 3-3 3" />
      </svg>
    ),
  },
  {
    key: 'Udder Swelling',
    hint: 'Hard quarter',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
        <rect x="4" y="6" width="12" height="8" rx="2" />
        <path strokeLinecap="round" d="M10 8v4M8 10h4" />
      </svg>
    ),
  },
  {
    key: 'Nasal Discharge',
    hint: 'Mucus',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 8c3 0 4 4 7 4s3-2 5-2" />
      </svg>
    ),
  },
];

const PRESET_SCAN_PHOTOS = [
  { label: 'Scan #104', path: '/images/scans/scan-104.jpg' },
  { label: 'Scan #112', path: '/images/scans/scan-112.jpg' },
];

function ScanFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const tagParam = searchParams.get('tag')?.trim().replace(/^#/, '') ?? '';

  const [farmName, setFarmName] = useState('Ramesh Dairy Farm');
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [selectedTag, setSelectedTag] = useState('');
  const [tempF, setTempF] = useState<number>(101.5);
  const [activityDropPct, setActivityDropPct] = useState<number>(10);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [imagePath, setImagePath] = useState<string>('/images/scans/scan-104.jpg');
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [loadingHerd, setLoadingHerd] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadHerd() {
      try {
        const res = await fetch('/api/herd', { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to load herd list');
        const json = (await res.json()) as {
          farmProfile: FarmProfile;
          animals: Animal[];
        };
        if (!active) return;

        setFarmName(json.farmProfile.name);
        setAnimals(json.animals);

        const matched =
          json.animals.find((a) => a.tagNumber === tagParam) ??
          json.animals.find((a) => a.status === 'At Risk') ??
          json.animals[0];

        if (matched) {
          setSelectedTag(matched.tagNumber);
          setTempF(matched.tempF);
          setActivityDropPct(matched.activityDropPct);
          setImagePath(
            matched.tagNumber === '112'
              ? '/images/scans/scan-112.jpg'
              : '/images/scans/scan-104.jpg'
          );
          if (matched.tempF >= 103.5) {
            setSymptoms(['High Fever']);
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load herd data.'
          );
        }
      } finally {
        if (active) setLoadingHerd(false);
      }
    }
    loadHerd();
    return () => {
      active = false;
    };
  }, [tagParam]);

  useEffect(() => {
    return () => {
      if (uploadedPreviewUrl) {
        URL.revokeObjectURL(uploadedPreviewUrl);
      }
    };
  }, [uploadedPreviewUrl]);

  function handleAnimalChange(newTag: string) {
    setSelectedTag(newTag);
    const found = animals.find((a) => a.tagNumber === newTag);
    if (found) {
      setTempF(found.tempF);
      setActivityDropPct(found.activityDropPct);
      if (!uploadedPreviewUrl) {
        setImagePath(
          newTag === '112'
            ? '/images/scans/scan-112.jpg'
            : `/images/scans/scan-${newTag}.jpg`
        );
      }
    }
  }

  function toggleSymptom(symptom: string) {
    setSymptoms((prev) =>
      prev.includes(symptom)
        ? prev.filter((s) => s !== symptom)
        : [...prev, symptom]
    );
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedPreviewUrl) URL.revokeObjectURL(uploadedPreviewUrl);
    const preview = URL.createObjectURL(file);
    setUploadedPreviewUrl(preview);
    setUploadedFileName(file.name);
    setImagePath(`/images/scans/${file.name}`);
  }

  function selectPresetPhoto(path: string) {
    if (uploadedPreviewUrl) {
      URL.revokeObjectURL(uploadedPreviewUrl);
      setUploadedPreviewUrl(null);
      setUploadedFileName('');
    }
    setImagePath(path);
  }

  async function handleRunDiagnosis(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTag) {
      setError('Please select a tagged animal first.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tagNumber: selectedTag,
          tempF: Number(tempF),
          activityDropPct: Number(activityDropPct),
          symptoms,
          imagePath,
        }),
      });

      const json = (await res.json()) as {
        scanId?: string;
        error?: string;
      };

      if (!res.ok || !json.scanId) {
        throw new Error(json.error || 'Failed to run diagnosis.');
      }

      router.push(`/diagnosis/${json.scanId}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to submit health scan.'
      );
      setSubmitting(false);
    }
  }

  const selectedAnimal = animals.find((a) => a.tagNumber === selectedTag);

  return (
    <AppShell farmName={farmName}>
      <form onSubmit={handleRunDiagnosis} className="space-y-6">
        {/* Breadcrumb & Section Header */}
        <div className="border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-1.5">
            <Link href="/dashboard" className="hover:text-[var(--text-primary)] font-medium">
              {t.nav.dashboard}
            </Link>
            <span>/</span>
            <span className="text-[var(--text-primary)] font-semibold">
              {t.nav.symptomScanner}
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            {t.scan.title}
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">{t.scan.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Animal Selector & Photo Evidence */}
          <div className="space-y-4">
            <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4">
              <label
                htmlFor="animal-select"
                className="block text-xs font-bold uppercase tracking-wide text-[var(--text-primary)] mb-2"
              >
                {t.scan.selectAnimal}
              </label>
              <select
                id="animal-select"
                value={selectedTag}
                onChange={(e) => handleAnimalChange(e.target.value)}
                disabled={loadingHerd}
                className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              >
                {loadingHerd ? (
                  <option value="">{t.common.loading}</option>
                ) : (
                  animals.map((a) => (
                    <option key={a.tagNumber} value={a.tagNumber}>
                      Tag #{a.tagNumber} — {a.name} ({a.breed}, {a.stall}) [
                      {a.status}]
                    </option>
                  ))
                )}
              </select>
              {selectedAnimal && (
                <div className="mt-2.5 flex items-center justify-between text-xs text-[var(--text-muted)] tabular-nums">
                  <span>
                    {t.herd.colStatus}:{' '}
                    <strong className="text-[var(--text-primary)]">
                      {selectedAnimal.status}
                    </strong>
                  </span>
                  <span>{selectedAnimal.stall}</span>
                </div>
              )}
            </section>

            <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--text-primary)]">
                  {t.scan.photoEvidenceBox}
                </h2>
                <span className="text-[11px] font-mono text-[var(--text-muted)] truncate max-w-[200px]">
                  {uploadedFileName || imagePath}
                </span>
              </div>

              <div className="w-full h-52 rounded-md border border-[var(--border-subtle)] overflow-hidden bg-[var(--bg-canvas)]">
                {uploadedPreviewUrl ? (
                  <img
                    src={uploadedPreviewUrl}
                    alt="Uploaded scan evidence"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <SafeImage
                    src={imagePath}
                    alt={`Scan photo for Tag #${selectedTag || '104'}`}
                    label="Scan Evidence Photo"
                    variant="banner"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {PRESET_SCAN_PHOTOS.map((preset) => {
                  const active =
                    !uploadedPreviewUrl && imagePath === preset.path;
                  return (
                    <button
                      key={preset.path}
                      type="button"
                      onClick={() => selectPresetPhoto(preset.path)}
                      className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--accent-text)] border-[var(--accent)]'
                          : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}

                <label className="ml-auto inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] cursor-pointer transition-colors">
                  <span>{t.scan.chooseLocalFile}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </section>
          </div>

          {/* Right Column: Tactile Symptom Checkboxes & Smart Collar Telemetry */}
          <div className="space-y-4">
            <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--text-primary)]">
                  {t.scan.observedSymptoms}
                </h2>
                <span className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                  {symptoms.length} {t.scan.selectedCount}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {SYMPTOM_OPTIONS.map((item) => {
                  const checked = symptoms.includes(item.key);
                  const translatedLabel =
                    t.scan.symptoms[item.key] ?? item.key;
                  return (
                    <label
                      key={item.key}
                      className={`flex items-start gap-2.5 rounded-md border p-2.5 cursor-pointer active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 ease-out ${
                        checked
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] shadow-xs text-[var(--text-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 text-[var(--text-muted)] hover:bg-[var(--bg-canvas)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSymptom(item.key)}
                        className="mt-0.5 h-4 w-4 accent-[#166534] rounded"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={
                              checked ? 'text-[var(--status-ok-text)]' : 'text-[var(--text-muted)]'
                            }
                          >
                            {item.icon}
                          </span>
                          <span className="text-xs font-semibold truncate">
                            {translatedLabel}
                          </span>
                        </div>
                        <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                          {item.hint}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>

            <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--text-primary)]">
                  {t.scan.collarTelemetry}
                </h2>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {t.scan.editableNote}
                </span>
              </div>

              {/* Body Temp (°F) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="temp-input"
                    className="text-xs font-semibold text-[var(--text-primary)]"
                  >
                    {t.scan.bodyTemp}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="temp-input"
                      type="number"
                      step="0.1"
                      min="97"
                      max="108"
                      value={tempF}
                      onChange={(e) =>
                        setTempF(parseFloat(e.target.value) || 100)
                      }
                      className="w-20 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-right text-xs font-bold tabular-nums text-[var(--text-primary)]"
                    />
                    <span className="text-xs text-[var(--text-muted)]">°F</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="98"
                  max="107"
                  step="0.1"
                  value={tempF}
                  onChange={(e) => setTempF(parseFloat(e.target.value))}
                  className="w-full accent-[#166534]"
                />
                <div className="flex justify-between text-[10px] text-[var(--text-muted)] tabular-nums mt-0.5">
                  <span>98.0°F</span>
                  <span>103.5°F+</span>
                  <span>107.0°F</span>
                </div>
              </div>

              {/* Activity Drop (%) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="activity-input"
                    className="text-xs font-semibold text-[var(--text-primary)]"
                  >
                    {t.scan.activityDrop}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="activity-input"
                      type="number"
                      step="1"
                      min="0"
                      max="100"
                      value={activityDropPct}
                      onChange={(e) =>
                        setActivityDropPct(parseInt(e.target.value, 10) || 0)
                      }
                      className="w-20 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-right text-xs font-bold tabular-nums text-[var(--text-primary)]"
                    />
                    <span className="text-xs text-[var(--text-muted)]">%</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={activityDropPct}
                  onChange={(e) =>
                    setActivityDropPct(parseInt(e.target.value, 10))
                  }
                  className="w-full accent-[#166534]"
                />
                <div className="flex justify-between text-[10px] text-[var(--text-muted)] tabular-nums mt-0.5">
                  <span>0%</span>
                  <span>25%</span>
                  <span>100%</span>
                </div>
              </div>
            </section>
          </div>
        </div>

        {error && (
          <div className="bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] rounded-md p-3 text-xs font-medium text-[var(--status-danger-text)]">
            {error}
          </div>
        )}

        <div className="sticky bottom-20 md:bottom-4 z-20 rounded-md bg-[var(--bg-surface)]/95 backdrop-blur-sm border border-[var(--border-subtle)] shadow-sm px-4 py-3 flex items-center justify-end gap-3">
          <Link
            href="/dashboard"
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 ease-out"
          >
            {t.common.cancel}
          </Link>
          <button
            type="submit"
            disabled={submitting || loadingHerd}
            className="rounded-md bg-[var(--accent)] hover:opacity-90 disabled:opacity-60 text-[var(--accent-text)] font-bold text-sm py-2 px-6 active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 ease-out cursor-pointer"
          >
            {submitting ? t.scan.runningTriage : t.scan.runEarlyDiagnosis}
          </button>
        </div>
      </form>
    </AppShell>
  );
}

export default function ScanPage() {
  return (
    <Suspense
      fallback={
        <AppShell>
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4 text-xs text-[var(--text-muted)]">
            Loading...
          </div>
        </AppShell>
      }
    >
      <ScanFormContent />
    </Suspense>
  );
}

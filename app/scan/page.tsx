'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import AppShell from '@/components/AppShell';
import SafeImage from '@/components/SafeImage';
import type { Animal, FarmProfile } from '@/lib/mockStore';

interface SymptomOption {
  label: string;
  hint: string;
  icon: React.ReactNode;
}

const SYMPTOM_OPTIONS: SymptomOption[] = [
  {
    label: 'High Fever',
    hint: 'Temp ≥ 103.0°F',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 3v9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5V3z" />
      </svg>
    ),
  },
  {
    label: 'Skin Lumps',
    hint: 'Nodules on hide',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
        <circle cx="7" cy="8" r="2.2" />
        <circle cx="13.5" cy="12" r="2.5" />
      </svg>
    ),
  },
  {
    label: 'Mouth Drool',
    hint: 'Excessive salivation',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 4c2.5 3.5 4 5.5 4 8a4 4 0 11-8 0c0-2.5 1.5-4.5 4-8z" />
      </svg>
    ),
  },
  {
    label: 'Limping',
    hint: 'Hoof / gait pain',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 16l4-6 3 2 2-6" />
      </svg>
    ),
  },
  {
    label: 'Low Milk',
    hint: 'Sudden yield drop',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l5 5 5-5M10 4v11" />
      </svg>
    ),
  },
  {
    label: 'Coughing',
    hint: 'Dry / wet cough',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 10h6m2-3l3 3-3 3" />
      </svg>
    ),
  },
  {
    label: 'Udder Swelling',
    hint: 'Warm / hard quarter',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4">
        <rect x="4" y="6" width="12" height="8" rx="2" />
        <path strokeLinecap="round" d="M10 8v4M8 10h4" />
      </svg>
    ),
  },
  {
    label: 'Nasal Discharge',
    hint: 'Mucus / breathing',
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
        <div className="border-b border-[#D6D3D1] pb-4">
          <div className="flex items-center gap-2 text-xs text-stone-500 mb-1.5">
            <Link href="/dashboard" className="hover:text-[#1C1917] font-medium">
              Dashboard
            </Link>
            <span>/</span>
            <span className="text-[#1C1917] font-semibold">
              Symptom &amp; Photo Scanner
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1C1917]">
            Symptom &amp; Photo Scan
          </h1>
          <p className="text-xs text-stone-600 mt-1">
            Select a tagged animal, attach lesion/visual evidence, and log smart
            collar vitals for immediate triage.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Animal Selector & Photo Evidence */}
          <div className="space-y-4">
            <section className="bg-white border border-[#D6D3D1] rounded-md p-4">
              <label
                htmlFor="animal-select"
                className="block text-xs font-bold uppercase tracking-wide text-[#1C1917] mb-2"
              >
                1. Select Tagged Animal
              </label>
              <select
                id="animal-select"
                value={selectedTag}
                onChange={(e) => handleAnimalChange(e.target.value)}
                disabled={loadingHerd}
                className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-3 py-2.5 text-sm font-medium text-[#1C1917] focus:outline-none focus:border-[#166534]"
              >
                {loadingHerd ? (
                  <option value="">Loading herd animals...</option>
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
                <div className="mt-2.5 flex items-center justify-between text-xs text-stone-600 tabular-nums">
                  <span>
                    Current Status:{' '}
                    <strong className="text-[#1C1917]">
                      {selectedAnimal.status}
                    </strong>
                  </span>
                  <span>{selectedAnimal.stall}</span>
                </div>
              )}
            </section>

            <section className="bg-white border border-[#D6D3D1] rounded-md p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wide text-[#1C1917]">
                  2. Photo Evidence Box
                </h3>
                <span className="text-[11px] font-mono text-stone-500 truncate max-w-[200px]">
                  {uploadedFileName || imagePath}
                </span>
              </div>

              <div className="w-full h-52 rounded-md border border-[#D6D3D1] overflow-hidden bg-[#F4F4F0]">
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
                          ? 'bg-[#166534] text-white border-[#166534]'
                          : 'bg-[#F4F4F0] text-[#1C1917] border-[#D6D3D1] hover:bg-stone-200/70'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}

                <label className="ml-auto inline-flex items-center rounded-md border border-[#D6D3D1] bg-white hover:bg-[#F4F4F0] px-3 py-1.5 text-xs font-semibold text-[#1C1917] cursor-pointer transition-colors">
                  <span>Choose Local File</span>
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
            <section className="bg-white border border-[#D6D3D1] rounded-md p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wide text-[#1C1917]">
                  3. Observed Symptoms
                </h3>
                <span className="text-xs font-semibold text-stone-600 tabular-nums">
                  {symptoms.length} selected
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {SYMPTOM_OPTIONS.map((item) => {
                  const checked = symptoms.includes(item.label);
                  return (
                    <label
                      key={item.label}
                      className={`flex items-start gap-2.5 rounded-md border p-2.5 cursor-pointer transition-colors ${
                        checked
                          ? 'border-[#166534] bg-emerald-50/70 text-[#1C1917]'
                          : 'border-[#D6D3D1] bg-[#F4F4F0]/50 text-stone-700 hover:bg-[#F4F4F0]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSymptom(item.label)}
                        className="mt-0.5 h-4 w-4 accent-[#166534] rounded"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={
                              checked ? 'text-[#166534]' : 'text-stone-500'
                            }
                          >
                            {item.icon}
                          </span>
                          <span className="text-xs font-semibold truncate">
                            {item.label}
                          </span>
                        </div>
                        <p className="text-[10px] text-stone-500 mt-0.5">
                          {item.hint}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>

            <section className="bg-white border border-[#D6D3D1] rounded-md p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wide text-[#1C1917]">
                  4. Smart Collar Telemetry
                </h3>
                <span className="text-[11px] text-stone-500">
                  Editable for testing
                </span>
              </div>

              {/* Body Temp (°F) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="temp-input"
                    className="text-xs font-semibold text-[#1C1917]"
                  >
                    Body Temp (°F)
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
                      className="w-20 rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2 py-1 text-right text-xs font-bold tabular-nums text-[#1C1917]"
                    />
                    <span className="text-xs text-stone-600">°F</span>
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
                <div className="flex justify-between text-[10px] text-stone-500 tabular-nums mt-0.5">
                  <span>98.0°F (Normal)</span>
                  <span>103.5°F+ (High Fever)</span>
                  <span>107.0°F</span>
                </div>
              </div>

              {/* Activity Drop (%) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="activity-input"
                    className="text-xs font-semibold text-[#1C1917]"
                  >
                    Activity Drop (%)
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
                      className="w-20 rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2 py-1 text-right text-xs font-bold tabular-nums text-[#1C1917]"
                    />
                    <span className="text-xs text-stone-600">%</span>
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
                <div className="flex justify-between text-[10px] text-stone-500 tabular-nums mt-0.5">
                  <span>0% (Active)</span>
                  <span>25% (Lethargic)</span>
                  <span>100%</span>
                </div>
              </div>
            </section>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-[#991B1B] rounded-md p-3 text-xs font-medium text-[#991B1B]">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#D6D3D1]">
          <Link
            href="/dashboard"
            className="rounded-md border border-[#D6D3D1] bg-white hover:bg-[#F4F4F0] px-4 py-2.5 text-sm font-semibold text-[#1C1917] transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting || loadingHerd}
            className="rounded-md bg-[#166534] hover:bg-[#14532D] disabled:opacity-60 text-white font-bold text-sm py-2.5 px-6 transition-colors cursor-pointer"
          >
            {submitting ? 'Running Triage Engine...' : 'Run Early Diagnosis'}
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
          <div className="bg-white border border-[#D6D3D1] rounded-md p-4 text-xs text-stone-600">
            Loading symptom scanner...
          </div>
        </AppShell>
      }
    >
      <ScanFormContent />
    </Suspense>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import SafeImage from '@/components/SafeImage';
import { useLanguage } from '@/components/LanguageContext';
import { useToast } from '@/components/ToastContext';
import type { Animal, AnimalStatus, FarmProfile } from '@/lib/mockStore';

type FilterTab = 'All' | AnimalStatus;

interface HerdResponse {
  farmProfile: FarmProfile;
  summary: {
    total: number;
    healthy: number;
    atRisk: number;
    isolated: number;
  };
  animals: Animal[];
}

function getStatusBadgeClasses(status: AnimalStatus): string {
  switch (status) {
    case 'Healthy':
      return 'bg-[var(--status-ok-bg)] text-[var(--status-ok-text)] border-[var(--status-ok-border)]';
    case 'At Risk':
      return 'bg-[var(--status-warn-bg)] text-[var(--status-warn-text)] border-[var(--status-warn-border)]';
    case 'Isolated':
      return 'bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border-[var(--status-danger-border)]';
  }
}

function MiniTempBar({ tempF }: { tempF: number }) {
  const pct = Math.max(8, Math.min(100, ((tempF - 99) / 7) * 100));
  const baselinePct = ((101.5 - 99) / 7) * 100;
  const barColor =
    tempF >= 103.5
      ? 'bg-[var(--status-danger-text)]'
      : tempF >= 102.5
      ? 'bg-[var(--status-warn-text)]'
      : 'bg-[var(--accent)]';

  return (
    <div
      className="relative w-16 h-1.5 rounded-sm bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
      title={`Current ${tempF.toFixed(1)}°F vs 101.5°F baseline`}
    >
      <div
        className={`h-full rounded-sm ${barColor}`}
        style={{ width: `${pct}%` }}
      />
      <span
        className="absolute -top-0.5 -bottom-0.5 w-0.5 bg-[#1C1917]"
        style={{ left: `${baselinePct}%` }}
      />
    </div>
  );
}

export default function HerdPage() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [data, setData] = useState<HerdResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');
  const [filter, setFilter] = useState<FilterTab>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [newName, setNewName] = useState('');
  const [newSpecies, setNewSpecies] = useState('Holstein Cow');
  const [newStall, setNewStall] = useState('Stall A-4');
  const [newImageFile, setNewImageFile] = useState('');
  const [registering, setRegistering] = useState(false);
  const [modalError, setModalError] = useState('');

  async function fetchHerd() {
    try {
      const res = await fetch('/api/herd', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load herd registry.');
      const json = (await res.json()) as HerdResponse;
      setData(json);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load herd.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchHerd();
  }, []);

  async function handleRegisterAnimal(e: React.FormEvent) {
    e.preventDefault();
    const cleanTag = newTag.trim().replace(/^#/, '');
    if (!cleanTag || !newSpecies.trim() || !newStall.trim()) {
      setModalError('Tag Number, Species, and Stall are required.');
      return;
    }

    setRegistering(true);
    setModalError('');

    const resolvedImagePath = newImageFile.trim()
      ? newImageFile.trim().startsWith('/')
        ? newImageFile.trim()
        : `/images/animals/${newImageFile.trim()}`
      : `/images/animals/tag-${cleanTag}.jpg`;

    try {
      const res = await fetch('/api/herd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tagNumber: cleanTag,
          name: newName.trim() || `Tag #${cleanTag}`,
          species: newSpecies.includes('Buffalo') ? 'Buffalo' : 'Cow',
          breed: newSpecies.trim(),
          stall: newStall.trim(),
          imagePath: resolvedImagePath,
        }),
      });

      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || 'Failed to register animal.');
      }

      setNewTag('');
      setNewName('');
      setNewSpecies('Holstein Cow');
      setNewStall('Stall A-4');
      setNewImageFile('');
      setShowModal(false);
      setBanner(`Tag #${cleanTag} registered.`);
      showToast(`Tag #${cleanTag} registered.`);
      await fetchHerd();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : 'Could not register animal.'
      );
    } finally {
      setRegistering(false);
    }
  }

  function translateStatus(status: AnimalStatus): string {
    if (status === 'Healthy') return t.common.statusHealthy;
    if (status === 'At Risk') return t.common.statusAtRisk;
    return t.common.statusIsolated;
  }

  const animals = data?.animals ?? [];
  const filteredAnimals = animals.filter((animal) => {
    const matchesTab = filter === 'All' || animal.status === filter;
    const q = searchQuery.trim().toLowerCase().replace(/^#/, '');
    const matchesSearch =
      !q ||
      animal.tagNumber.toLowerCase().includes(q) ||
      animal.name.toLowerCase().includes(q) ||
      animal.stall.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  const tabs: { id: FilterTab; label: string; count: number }[] = [
    { id: 'All', label: t.herd.filterAll, count: data?.summary.total ?? 0 },
    {
      id: 'Healthy',
      label: t.herd.filterHealthy,
      count: data?.summary.healthy ?? 0,
    },
    {
      id: 'At Risk',
      label: t.herd.filterAtRisk,
      count: data?.summary.atRisk ?? 0,
    },
    {
      id: 'Isolated',
      label: t.herd.filterIsolated,
      count: data?.summary.isolated ?? 0,
    },
  ];

  return (
    <AppShell
      farmName={data?.farmProfile.name ?? 'Ramesh Dairy Farm'}
      alertCount={data?.summary.atRisk}
    >
      <div className="space-y-5">
        {/* Header & Register CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-1">
              <Link href="/dashboard" className="hover:text-[var(--text-primary)] font-medium">
                {t.nav.dashboard}
              </Link>
              <span>/</span>
              <span className="text-[var(--text-primary)] font-semibold">
                {t.herd.title}
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {t.herd.title}
            </h1>
            <p className="text-xs text-[var(--text-muted)] tabular-nums mt-0.5">
              {data?.summary.total ?? 0} •{' '}
              {data?.farmProfile.village ?? 'Kengeri Rural, Bengaluru'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="self-start sm:self-auto shrink-0 rounded-md bg-[var(--accent)] hover:opacity-90 text-[var(--accent-text)] text-xs font-bold px-4 py-2.5 transition-colors cursor-pointer"
          >
            {t.herd.registerNewAnimal}
          </button>
        </div>

        {banner && (
          <div
            role="status"
            className="bg-[var(--status-ok-bg)] border border-[var(--accent)] rounded-md px-3.5 py-2.5 text-xs font-semibold text-[var(--status-ok-text)]"
          >
            ✓ {banner}
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-3.5 flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.herd.searchPlaceholder}
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="grid grid-cols-4 gap-1.5 md:w-auto">
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-md border py-1.5 px-2.5 text-xs font-semibold transition-colors tabular-nums cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-text)] border-[var(--accent)]'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] rounded-md p-3 text-xs text-[var(--status-danger-text)]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4 text-xs text-[var(--text-muted)]">
            {t.common.loading}
          </div>
        ) : filteredAnimals.length === 0 ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4 text-xs text-[var(--text-muted)]">
            —
          </div>
        ) : (
          <>
            {/* Desktop Clean Data Table */}
            <div className="hidden md:block bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="py-3 px-4">{t.herd.colAnimal}</th>
                    <th className="py-3 px-4">{t.herd.colSpecies}</th>
                    <th className="py-3 px-4">{t.herd.colStall}</th>
                    <th className="py-3 px-4">{t.herd.colTemp}</th>
                    <th className="py-3 px-4">{t.herd.colActivity}</th>
                    <th className="py-3 px-4">{t.herd.colStatus}</th>
                    <th className="py-3 px-4 text-right">{t.herd.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                  {filteredAnimals.map((animal) => (
                    <tr
                      key={animal.tagNumber}
                      className="hover:bg-[var(--bg-canvas)]/70 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 shrink-0 rounded-md overflow-hidden">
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
                      <td className="py-3 px-4 text-[var(--text-primary)] font-medium">
                        {animal.breed}
                      </td>
                      <td className="py-3 px-4 text-[var(--text-muted)]">
                        {animal.stall}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2 tabular-nums">
                          <span
                            className={`font-bold ${
                              animal.tempF >= 103.5
                                ? 'text-[var(--status-danger-text)]'
                                : animal.tempF >= 102.5
                                ? 'text-[var(--status-warn-text)]'
                                : 'text-[var(--status-ok-text)]'
                            }`}
                          >
                            {animal.tempF.toFixed(1)}°F
                          </span>
                          <MiniTempBar tempF={animal.tempF} />
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[var(--text-muted)] tabular-nums">
                        -{animal.activityDropPct}%
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${getStatusBadgeClasses(
                            animal.status
                          )}`}
                        >
                          {translateStatus(animal.status)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/herd/${animal.tagNumber}`}
                          className="inline-block rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors"
                        >
                          {t.herd.profileBtn}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-2.5">
              {filteredAnimals.map((animal) => (
                <Link
                  key={animal.tagNumber}
                  href={`/herd/${animal.tagNumber}`}
                  className={`block bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent)] hover:shadow-sm motion-safe:hover:-translate-y-0.5 active:translate-y-0 rounded-md p-3 motion-safe:transition-all motion-safe:duration-150 ease-out ${
                    animal.status === 'Isolated'
                      ? 'border-l-4 border-l-[var(--status-danger-border)]'
                      : animal.status === 'At Risk'
                      ? 'border-l-4 border-l-[var(--status-warn-border)]'
                      : 'border-l-4 border-l-[#166534]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 shrink-0 rounded-md overflow-hidden">
                      <SafeImage
                        src={animal.imagePath}
                        alt={`Tag #${animal.tagNumber} ${animal.breed}`}
                        label={`#${animal.tagNumber}`}
                        variant="animal"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-[var(--text-primary)] tabular-nums truncate">
                          Tag #{animal.tagNumber} • {animal.name}
                        </p>
                        <span
                          className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${getStatusBadgeClasses(
                            animal.status
                          )}`}
                        >
                          {translateStatus(animal.status)}
                        </span>
                      </div>

                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {animal.breed} • {animal.stall}
                      </p>

                      <div className="mt-1.5 flex items-center gap-2 text-xs tabular-nums">
                        <span
                          className={`font-semibold ${
                            animal.tempF >= 103.5
                              ? 'text-[var(--status-danger-text)]'
                              : animal.tempF >= 102.5
                              ? 'text-[var(--status-warn-text)]'
                              : 'text-[var(--status-ok-text)]'
                          }`}
                        >
                          {animal.tempF.toFixed(1)}°F
                        </span>
                        <MiniTempBar tempF={animal.tempF} />
                        <span className="ml-auto text-[var(--status-ok-text)] font-semibold">
                          {t.herd.profileBtn}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Register New Animal Modal */}
      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="register-modal-title"
          className="fixed inset-0 z-50 bg-stone-900/20 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-4 motion-safe:transition-opacity motion-safe:duration-200 ease-out"
        >
          <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md shadow-md p-5 space-y-4 motion-safe:transition-all motion-safe:duration-200 ease-out scale-100 opacity-100">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2
                id="register-modal-title"
                className="text-sm font-bold text-[var(--text-primary)]"
              >
                {t.herd.registerNewAnimal}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {t.common.close} ✕
              </button>
            </div>

            <form onSubmit={handleRegisterAnimal} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[var(--text-muted)] mb-1">
                    Tag # *
                  </label>
                  <input
                    type="text"
                    required
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="e.g. 115"
                    className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs text-[var(--text-primary)] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[var(--text-muted)] mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Yamuna"
                    className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[var(--text-muted)] mb-1">
                  {t.herd.colSpecies} *
                </label>
                <input
                  type="text"
                  required
                  value={newSpecies}
                  onChange={(e) => setNewSpecies(e.target.value)}
                  placeholder="e.g. Holstein Cow or Murrah Buffalo"
                  className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[var(--text-muted)] mb-1">
                  {t.herd.colStall} *
                </label>
                <input
                  type="text"
                  required
                  value={newStall}
                  onChange={(e) => setNewStall(e.target.value)}
                  placeholder="e.g. Stall A-4"
                  className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[var(--text-muted)] mb-1">
                  Image Filename (public/images/animals/)
                </label>
                <input
                  type="text"
                  value={newImageFile}
                  onChange={(e) => setNewImageFile(e.target.value)}
                  placeholder="tag-115.jpg (optional)"
                  className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs font-mono text-[var(--text-primary)]"
                />
              </div>

              {modalError && (
                <p className="text-xs font-medium text-[var(--status-danger-text)]">
                  {modalError}
                </p>
              )}

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={registering}
                  className="flex-1 rounded-md bg-[var(--accent)] hover:opacity-90 text-[var(--accent-text)] disabled:opacity-60 py-2.5 text-xs font-bold text-white cursor-pointer"
                >
                  {registering ? t.common.loading : t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}

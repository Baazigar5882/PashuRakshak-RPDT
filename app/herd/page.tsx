'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import SafeImage from '@/components/SafeImage';
import { useLanguage } from '@/components/LanguageContext';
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
      return 'bg-emerald-50 text-[#166534] border-emerald-300';
    case 'At Risk':
      return 'bg-amber-50 text-[#B45309] border-amber-300';
    case 'Isolated':
      return 'bg-red-50 text-[#991B1B] border-red-300';
  }
}

function MiniTempBar({ tempF }: { tempF: number }) {
  const pct = Math.max(8, Math.min(100, ((tempF - 99) / 7) * 100));
  const baselinePct = ((101.5 - 99) / 7) * 100;
  const barColor =
    tempF >= 103.5
      ? 'bg-[#991B1B]'
      : tempF >= 102.5
      ? 'bg-[#B45309]'
      : 'bg-[#166534]';

  return (
    <div
      className="relative w-16 h-1.5 rounded-sm bg-[#EAE8E1] border border-[#D6D3D1]"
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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#D6D3D1] pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-stone-500 mb-1">
              <Link href="/dashboard" className="hover:text-[#1C1917] font-medium">
                {t.nav.dashboard}
              </Link>
              <span>/</span>
              <span className="text-[#1C1917] font-semibold">
                {t.herd.title}
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#1C1917]">
              {t.herd.title}
            </h1>
            <p className="text-xs text-stone-600 tabular-nums mt-0.5">
              {data?.summary.total ?? 0} •{' '}
              {data?.farmProfile.village ?? 'Kengeri Rural, Bengaluru'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="self-start sm:self-auto shrink-0 rounded-md bg-[#166534] hover:bg-[#14532D] text-white text-xs font-bold px-4 py-2.5 transition-colors cursor-pointer"
          >
            {t.herd.registerNewAnimal}
          </button>
        </div>

        {banner && (
          <div
            role="status"
            className="bg-emerald-50 border border-[#166534] rounded-md px-3.5 py-2.5 text-xs font-semibold text-[#166534]"
          >
            ✓ {banner}
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="bg-white border border-[#D6D3D1] rounded-md p-3.5 flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.herd.searchPlaceholder}
              className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-3 py-2 text-xs text-[#1C1917] placeholder:text-stone-400 focus:outline-none focus:border-[#166534]"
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
                      ? 'bg-[#166534] text-white border-[#166534]'
                      : 'bg-[#F4F4F0] text-[#1C1917] border-[#D6D3D1] hover:bg-stone-200/70'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-[#991B1B] rounded-md p-3 text-xs text-[#991B1B]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white border border-[#D6D3D1] rounded-md p-4 text-xs text-stone-500">
            {t.common.loading}
          </div>
        ) : filteredAnimals.length === 0 ? (
          <div className="bg-white border border-[#D6D3D1] rounded-md p-4 text-xs text-stone-500">
            —
          </div>
        ) : (
          <>
            {/* Desktop Clean Data Table */}
            <div className="hidden md:block bg-white border border-[#D6D3D1] rounded-md overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D6D3D1] bg-[#EAE8E1]/60 text-xs font-semibold uppercase tracking-wider text-stone-500">
                    <th className="py-3 px-4">{t.herd.colAnimal}</th>
                    <th className="py-3 px-4">{t.herd.colSpecies}</th>
                    <th className="py-3 px-4">{t.herd.colStall}</th>
                    <th className="py-3 px-4">{t.herd.colTemp}</th>
                    <th className="py-3 px-4">{t.herd.colActivity}</th>
                    <th className="py-3 px-4">{t.herd.colStatus}</th>
                    <th className="py-3 px-4 text-right">{t.herd.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D6D3D1] text-xs">
                  {filteredAnimals.map((animal) => (
                    <tr
                      key={animal.tagNumber}
                      className="hover:bg-[#F4F4F0]/70 transition-colors"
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
                            <p className="font-bold text-[#1C1917] tabular-nums">
                              Tag #{animal.tagNumber}
                            </p>
                            <p className="text-stone-600">{animal.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#1C1917] font-medium">
                        {animal.breed}
                      </td>
                      <td className="py-3 px-4 text-stone-600">
                        {animal.stall}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2 tabular-nums">
                          <span
                            className={`font-bold ${
                              animal.tempF >= 103.5
                                ? 'text-[#991B1B]'
                                : animal.tempF >= 102.5
                                ? 'text-[#B45309]'
                                : 'text-[#166534]'
                            }`}
                          >
                            {animal.tempF.toFixed(1)}°F
                          </span>
                          <MiniTempBar tempF={animal.tempF} />
                        </div>
                      </td>
                      <td className="py-3 px-4 text-stone-700 tabular-nums">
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
                          className="inline-block rounded-md border border-[#D6D3D1] bg-[#F4F4F0] hover:bg-stone-200/70 px-3 py-1.5 text-xs font-semibold text-[#1C1917] transition-colors"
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
                  className={`block bg-white border border-[#D6D3D1] hover:border-stone-400 rounded-md p-3 transition-colors ${
                    animal.status === 'Isolated'
                      ? 'border-l-4 border-l-[#991B1B]'
                      : animal.status === 'At Risk'
                      ? 'border-l-4 border-l-[#B45309]'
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
                        <p className="text-sm font-bold text-[#1C1917] tabular-nums truncate">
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

                      <p className="text-xs text-stone-600 mt-0.5">
                        {animal.breed} • {animal.stall}
                      </p>

                      <div className="mt-1.5 flex items-center gap-2 text-xs tabular-nums">
                        <span
                          className={`font-semibold ${
                            animal.tempF >= 103.5
                              ? 'text-[#991B1B]'
                              : animal.tempF >= 102.5
                              ? 'text-[#B45309]'
                              : 'text-[#166534]'
                          }`}
                        >
                          {animal.tempF.toFixed(1)}°F
                        </span>
                        <MiniTempBar tempF={animal.tempF} />
                        <span className="ml-auto text-[#166534] font-semibold">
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
          className="fixed inset-0 z-50 bg-stone-900/40 flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white border border-[#D6D3D1] rounded-md p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#D6D3D1] pb-3">
              <h2
                id="register-modal-title"
                className="text-sm font-bold text-[#1C1917]"
              >
                {t.herd.registerNewAnimal}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-xs font-semibold text-stone-500 hover:text-[#1C1917] cursor-pointer"
              >
                {t.common.close} ✕
              </button>
            </div>

            <form onSubmit={handleRegisterAnimal} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-stone-600 mb-1">
                    Tag # *
                  </label>
                  <input
                    type="text"
                    required
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="e.g. 115"
                    className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2.5 py-2 text-xs text-[#1C1917] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-stone-600 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Yamuna"
                    className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2.5 py-2 text-xs text-[#1C1917]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-stone-600 mb-1">
                  {t.herd.colSpecies} *
                </label>
                <input
                  type="text"
                  required
                  value={newSpecies}
                  onChange={(e) => setNewSpecies(e.target.value)}
                  placeholder="e.g. Holstein Cow or Murrah Buffalo"
                  className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2.5 py-2 text-xs text-[#1C1917]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-stone-600 mb-1">
                  {t.herd.colStall} *
                </label>
                <input
                  type="text"
                  required
                  value={newStall}
                  onChange={(e) => setNewStall(e.target.value)}
                  placeholder="e.g. Stall A-4"
                  className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2.5 py-2 text-xs text-[#1C1917]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-stone-600 mb-1">
                  Image Filename (public/images/animals/)
                </label>
                <input
                  type="text"
                  value={newImageFile}
                  onChange={(e) => setNewImageFile(e.target.value)}
                  placeholder="tag-115.jpg (optional)"
                  className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2.5 py-2 text-xs font-mono text-[#1C1917]"
                />
              </div>

              {modalError && (
                <p className="text-xs font-medium text-[#991B1B]">
                  {modalError}
                </p>
              )}

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-md border border-[#D6D3D1] bg-white py-2.5 text-xs font-semibold text-[#1C1917] cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={registering}
                  className="flex-1 rounded-md bg-[#166534] hover:bg-[#14532D] disabled:opacity-60 py-2.5 text-xs font-bold text-white cursor-pointer"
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

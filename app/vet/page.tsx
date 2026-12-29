'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import SafeImage from '@/components/SafeImage';
import { useLanguage } from '@/components/LanguageContext';
import { useToast } from '@/components/ToastContext';
import type { ContagionRisk } from '@/lib/diseaseEngine';
import type { Animal, TreatmentTask } from '@/lib/mockStore';

type VetTab = 'cases' | 'vaccinations';

interface VaccineScheduleItem {
  id: string;
  vaccineName: string;
  targetGroup: string;
  dueDate: string;
  notes: string;
  isVaccinated: boolean;
}

const INITIAL_VACCINE_SCHEDULE: VaccineScheduleItem[] = [
  {
    id: 'vac-fmd',
    vaccineName: 'FMD (Foot-and-Mouth Disease) Biannual',
    targetGroup: 'All Healthy Cattle & Buffaloes (Stalls A-1 to B-2)',
    dueDate: '2026-12-12',
    notes: 'Govt. Pashu Palan camp booster dose • 2 ml SC',
    isVaccinated: false,
  },
  {
    id: 'vac-lsd',
    vaccineName: 'Lumpy Skin Disease (Goat Pox Heterologous)',
    targetGroup: 'Ring Vaccination — Uninfected Herd Mates',
    dueDate: '2026-12-09',
    notes: 'Priority due to 5 km village outbreak alert',
    isVaccinated: true,
  },
  {
    id: 'vac-brucellosis',
    vaccineName: 'Brucellosis (S19 Calfhood / Herd Check)',
    targetGroup: 'Young Heifers & Lactating Cows',
    dueDate: '2026-12-20',
    notes: 'Requires Dr. S. Kulkarni supervision & ear-tag log',
    isVaccinated: false,
  },
];

function formatDueTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    return `Due ${date.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    })}`;
  } catch {
    return 'Due Today';
  }
}

export default function VetPage() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<VetTab>('cases');
  const [treatments, setTreatments] = useState<TreatmentTask[]>([]);
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmationBanner, setConfirmationBanner] = useState('');
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  const [showAddTask, setShowAddTask] = useState(false);
  const [newTagNumber, setNewTagNumber] = useState('104');
  const [newTitle, setNewTitle] = useState('');
  const [newTaskType, setNewTaskType] =
    useState<TreatmentTask['taskType']>('Treatment');
  const [newPriority, setNewPriority] = useState<ContagionRisk>('MEDIUM');
  const [savingTask, setSavingTask] = useState(false);

  const [vaccines, setVaccines] = useState<VaccineScheduleItem[]>(
    INITIAL_VACCINE_SCHEDULE
  );

  async function loadData() {
    try {
      const [trtRes, herdRes] = await Promise.all([
        fetch('/api/treatments', { cache: 'no-store' }),
        fetch('/api/herd', { cache: 'no-store' }),
      ]);
      if (!trtRes.ok) throw new Error('Failed to load treatment tasks.');
      const trtJson = (await trtRes.json()) as { treatments: TreatmentTask[] };
      setTreatments(trtJson.treatments);

      if (herdRes.ok) {
        const herdJson = (await herdRes.json()) as { animals: Animal[] };
        setAnimals(herdJson.animals);
      }
      setError('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to fetch treatments.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleToggleTask(task: TreatmentTask) {
    try {
      const res = await fetch('/api/treatments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: task.id,
          isCompleted: !task.isCompleted,
        }),
      });
      if (!res.ok) throw new Error('Failed to update task.');
      const json = (await res.json()) as { treatment: TreatmentTask };
      setTreatments((prev) =>
        prev.map((item) => (item.id === task.id ? json.treatment : item))
      );
      const msg = `${json.treatment.title} (${
        json.treatment.isCompleted ? '✓' : 'Pending'
      })`;
      setConfirmationBanner(msg);
      showToast(msg);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update task status.'
      );
    }
  }

  async function handleAddReminder(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !newTagNumber.trim()) return;

    setSavingTask(true);
    try {
      const res = await fetch('/api/treatments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tagNumber: newTagNumber.trim().replace(/^#/, ''),
          title: newTitle.trim(),
          taskType: newTaskType,
          priority: newPriority,
        }),
      });
      if (!res.ok) throw new Error('Failed to add reminder task.');
      const msg = `Tag #${newTagNumber.trim().replace(/^#/, '')}: ${newTitle.trim()}`;
      setConfirmationBanner(msg);
      showToast(`Added: ${msg}`);
      setNewTitle('');
      setShowAddTask(false);
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to add reminder task.'
      );
    } finally {
      setSavingTask(false);
    }
  }

  function toggleVaccine(item: VaccineScheduleItem) {
    const nextState = !item.isVaccinated;
    setVaccines((prev) =>
      prev.map((v) =>
        v.id === item.id ? { ...v, isVaccinated: nextState } : v
      )
    );
    const msg = `${item.vaccineName}: ${nextState ? t.vet.markedVaccinated : 'Pending'}`;
    setConfirmationBanner(msg);
    showToast(msg);
  }

  const stallMap = new Map(animals.map((a) => [a.tagNumber, a.stall]));
  const activeCaseTasks = treatments.filter(
    (item) => item.taskType !== 'Vaccination'
  );
  const completedCount = activeCaseTasks.filter(
    (item) => item.isCompleted
  ).length;
  const progressPct =
    activeCaseTasks.length > 0
      ? Math.round((completedCount / activeCaseTasks.length) * 100)
      : 0;

  const flaggedAnimals = animals.filter((a) => a.status !== 'Healthy');

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Header & Breadcrumb */}
        <div className="border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-1">
            <Link href="/dashboard" className="hover:text-[var(--text-primary)] font-medium">
              {t.nav.dashboard}
            </Link>
            <span>/</span>
            <span className="text-[var(--text-primary)] font-semibold">
              {t.nav.vetTreatments}
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            {t.vet.title}
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">{t.vet.subtitle}</p>
        </div>

        {confirmationBanner && (
          <div
            role="status"
            className="rounded-md border border-[var(--accent)] bg-[var(--status-ok-bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--status-ok-text)]"
          >
            ✓ {confirmationBanner}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Assigned Vet Card */}
          <aside className="lg:col-span-1 space-y-4">
            <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.vet.assignedVetOfficer}
                </h2>
                <span className="rounded-md border border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] px-2 py-0.5 text-[10px] font-bold text-[var(--status-ok-text)]">
                  {t.vet.onCall}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-16 h-16 shrink-0 rounded-md overflow-hidden">
                  <SafeImage
                    src="/images/vets/dr-kulkarni.jpg"
                    alt="Dr. S. Kulkarni"
                    label="Dr. S. Kulkarni"
                    variant="avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    Dr. S. Kulkarni
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Govt. Vet Officer • Kengeri
                  </p>
                  <p className="text-[11px] font-semibold text-[var(--status-warn-text)] mt-1">
                    Today, 4:30 PM
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 pt-2 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() =>
                    setConfirmationBanner(
                      'Calling Dr. S. Kulkarni (+91 98450-77112)...'
                    )
                  }
                  className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] py-2 px-3 text-xs font-bold text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  {t.vet.voiceCall}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSummaryModal(true)}
                  className="w-full rounded-md bg-[var(--accent)] hover:opacity-90 text-[var(--accent-text)] py-2 px-3 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  {t.vet.sendCaseSummary}
                </button>
              </div>
            </section>
          </aside>

          {/* Right Column: Tabs & Checklists (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            {/* Two Tabs */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('cases')}
                className={`rounded-md border py-2.5 px-3 text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === 'cases'
                    ? 'bg-[var(--accent)] text-[var(--accent-text)] border-[var(--accent)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--bg-canvas)]'
                }`}
              >
                {t.vet.tabActiveCases}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('vaccinations')}
                className={`rounded-md border py-2.5 px-3 text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === 'vaccinations'
                    ? 'bg-[var(--accent)] text-[var(--accent-text)] border-[var(--accent)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--bg-canvas)]'
                }`}
              >
                {t.vet.tabVaccinations}
              </button>
            </div>

            {error && (
              <div className="bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] rounded-md p-3 text-xs text-[var(--status-danger-text)]">
                {error}
              </div>
            )}

            {/* Tab 1: Active Cases & Treatments */}
            {activeTab === 'cases' && (
              <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md overflow-hidden">
                <div className="px-4 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        {t.vet.checklistTitle}
                      </h2>
                      <p className="text-xs font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                        {completedCount} / {activeCaseTasks.length}{' '}
                        {t.vet.completedLabel} ({progressPct}%)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddTask((v) => !v)}
                      className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] cursor-pointer"
                    >
                      {showAddTask ? t.common.cancel : t.vet.addReminder}
                    </button>
                  </div>

                  {/* Treatment Completion Progress Bar */}
                  <div className="w-full h-2 bg-[var(--bg-surface)] rounded-sm border border-[var(--border-subtle)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--accent)] motion-safe:transition-all motion-safe:duration-500 ease-out"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {showAddTask && (
                  <form
                    onSubmit={handleAddReminder}
                    className="p-4 bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)] space-y-3"
                  >
                    <div className="grid grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-[var(--text-muted)] mb-1">
                          Tag #
                        </label>
                        <input
                          type="text"
                          required
                          value={newTagNumber}
                          onChange={(e) => setNewTagNumber(e.target.value)}
                          className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-[var(--text-muted)] mb-1">
                          Type
                        </label>
                        <select
                          value={newTaskType}
                          onChange={(e) =>
                            setNewTaskType(
                              e.target.value as TreatmentTask['taskType']
                            )
                          }
                          className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
                        >
                          <option value="Treatment">Treatment</option>
                          <option value="Isolation Check">
                            Isolation Check
                          </option>
                          <option value="Vet Visit">Vet Visit</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-[var(--text-muted)] mb-1">
                          Priority
                        </label>
                        <select
                          value={newPriority}
                          onChange={(e) =>
                            setNewPriority(e.target.value as ContagionRisk)
                          }
                          className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
                        >
                          <option value="HIGH">HIGH</option>
                          <option value="MEDIUM">MEDIUM</option>
                          <option value="LOW">LOW</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-[var(--text-muted)] mb-1">
                        Task
                      </label>
                      <input
                        type="text"
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="e.g. Disinfect Stall A-2 with 4% sodium carbonate"
                        className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={savingTask}
                      className="w-full rounded-md bg-[var(--accent)] hover:opacity-90 text-[var(--accent-text)] text-xs font-bold py-2 cursor-pointer"
                    >
                      {savingTask ? t.common.loading : t.common.save}
                    </button>
                  </form>
                )}

                {loading ? (
                  <div className="p-4 text-xs text-[var(--text-muted)]">
                    {t.common.loading}
                  </div>
                ) : activeCaseTasks.length === 0 ? (
                  <div className="p-4 text-xs text-[var(--text-muted)]">—</div>
                ) : (
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {activeCaseTasks.map((task) => {
                      const stallLabel =
                        stallMap.get(task.tagNumber) ?? 'Farm Shed';
                      return (
                        <label
                          key={task.id}
                          className={`flex items-start gap-3 p-4 cursor-pointer transition-colors ${
                            task.isCompleted
                              ? 'bg-[var(--bg-subtle)]/60'
                              : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)]/50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={task.isCompleted}
                            onChange={() => handleToggleTask(task)}
                            className="mt-0.5 h-4 w-4 accent-[#166534]"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p
                                className={`text-xs font-bold transition-colors ${
                                  task.isCompleted
                                    ? 'line-through text-[var(--text-muted)]'
                                    : 'text-[var(--text-primary)]'
                                }`}
                              >
                                Tag #{task.tagNumber} • {task.title}
                              </p>
                              <span
                                className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                                  task.priority === 'HIGH'
                                    ? 'bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border-[var(--status-danger-border)]'
                                    : task.priority === 'MEDIUM'
                                    ? 'bg-[var(--status-warn-bg)] text-[var(--status-warn-text)] border-[var(--status-warn-border)]'
                                    : 'bg-[var(--status-ok-bg)] text-[var(--status-ok-text)] border-[var(--status-ok-border)]'
                                }`}
                              >
                                {task.priority}
                              </span>
                            </div>

                            {/* Structured Metadata Pills */}
                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-primary)]">
                                {stallLabel}
                              </span>
                              <span className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-muted)] tabular-nums">
                                {task.visitTime || formatDueTime(task.dueDate)}
                              </span>
                              <span className="text-[11px] text-[var(--text-muted)]">
                                {task.taskType} • {task.assignedVet}
                              </span>
                            </div>

                            {task.notes && (
                              <p className="text-[11px] text-[var(--text-muted)] mt-1.5">
                                {task.notes}
                              </p>
                            )}
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* Tab 2: Vaccination Schedule */}
            {activeTab === 'vaccinations' && (
              <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md overflow-hidden">
                <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 flex items-center justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {t.vet.tabVaccinations}
                  </h2>
                  <span className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                    {vaccines.filter((v) => v.isVaccinated).length}/
                    {vaccines.length}
                  </span>
                </div>

                <div className="divide-y divide-[var(--border-subtle)]">
                  {vaccines.map((vac) => (
                    <div
                      key={vac.id}
                      className={`p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition-colors ${
                        vac.isVaccinated ? 'bg-[var(--bg-subtle)]/60' : 'bg-[var(--bg-surface)]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p
                            className={`text-xs font-bold ${
                              vac.isVaccinated
                                ? 'line-through text-[var(--text-muted)]'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {vac.vaccineName}
                          </p>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                              vac.isVaccinated
                                ? 'bg-[var(--status-ok-bg)] text-[var(--status-ok-text)] border-[var(--status-ok-border)]'
                                : 'bg-[var(--status-warn-bg)] text-[var(--status-warn-text)] border-[var(--status-warn-border)]'
                            }`}
                          >
                            {vac.isVaccinated
                              ? t.vet.markedVaccinated
                              : vac.dueDate}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {vac.targetGroup}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {vac.notes}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleVaccine(vac)}
                        className={`shrink-0 rounded-md border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                          vac.isVaccinated
                            ? 'bg-[var(--status-ok-bg)] text-[var(--status-ok-text)] border-[var(--accent)]'
                            : 'bg-[var(--accent)] hover:opacity-90 text-[var(--accent-text)] border-[var(--accent)]'
                        }`}
                      >
                        {vac.isVaccinated
                          ? t.vet.markedVaccinated
                          : t.vet.markVaccinated}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Send Case Summary Preview Modal */}
      {showSummaryModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-summary-title"
          className="fixed inset-0 z-50 bg-stone-900/20 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-4 motion-safe:transition-opacity motion-safe:duration-200 ease-out"
        >
          <div className="w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md shadow-md p-5 space-y-4 motion-safe:transition-all motion-safe:duration-200 ease-out">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.vet.sendCaseSummary}
                </p>
                <h2
                  id="case-summary-title"
                  className="text-sm font-bold text-[var(--text-primary)]"
                >
                  {t.vet.caseSummaryTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSummaryModal(false)}
                className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {t.common.close} ✕
              </button>
            </div>

            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2.5 text-xs">
              <div className="flex justify-between font-semibold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2">
                <span>Ramesh Dairy Farm (Kengeri Rural)</span>
                <span className="tabular-nums">{flaggedAnimals.length}</span>
              </div>

              {flaggedAnimals.map((a) => (
                <div
                  key={a.tagNumber}
                  className="flex items-center justify-between gap-2 tabular-nums"
                >
                  <span className="font-semibold text-[var(--text-primary)]">
                    Tag #{a.tagNumber} ({a.breed}, {a.stall})
                  </span>
                  <span
                    className={
                      a.status === 'Isolated'
                        ? 'text-[var(--status-danger-text)] font-bold'
                        : 'text-[var(--status-warn-text)] font-bold'
                    }
                  >
                    {a.status} • {a.tempF.toFixed(1)}°F • -{a.activityDropPct}%
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowSummaryModal(false)}
                className="flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSummaryModal(false);
                  const msg = `Report dispatched to Dr. S. Kulkarni (${flaggedAnimals.length} cases).`;
                  setConfirmationBanner(msg);
                  showToast(msg);
                }}
                className="flex-1 rounded-md bg-[var(--accent)] hover:opacity-90 text-[var(--accent-text)] py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                {t.vet.confirmSendReport}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

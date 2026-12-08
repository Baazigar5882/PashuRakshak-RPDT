'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import SafeImage from '@/components/SafeImage';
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
  const [activeTab, setActiveTab] = useState<VetTab>('cases');
  const [treatments, setTreatments] = useState<TreatmentTask[]>([]);
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmationBanner, setConfirmationBanner] = useState('');

  // Case Summary Preview Modal
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  // Add reminder form state
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTagNumber, setNewTagNumber] = useState('104');
  const [newTitle, setNewTitle] = useState('');
  const [newTaskType, setNewTaskType] =
    useState<TreatmentTask['taskType']>('Treatment');
  const [newPriority, setNewPriority] = useState<ContagionRisk>('MEDIUM');
  const [savingTask, setSavingTask] = useState(false);

  // Vaccination schedule state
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
        prev.map((t) => (t.id === task.id ? json.treatment : t))
      );
      setConfirmationBanner(
        `Task "${json.treatment.title}" marked as ${
          json.treatment.isCompleted ? 'completed' : 'pending'
        }.`
      );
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
      setConfirmationBanner(
        `Added reminder for Tag #${newTagNumber.trim().replace(/^#/, '')}: ${newTitle.trim()}`
      );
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
    setConfirmationBanner(
      `${item.vaccineName} marked as ${
        nextState ? 'Vaccinated' : 'Pending'
      }.`
    );
  }

  const stallMap = new Map(animals.map((a) => [a.tagNumber, a.stall]));
  const activeCaseTasks = treatments.filter(
    (t) => t.taskType !== 'Vaccination'
  );
  const completedCount = activeCaseTasks.filter((t) => t.isCompleted).length;
  const progressPct =
    activeCaseTasks.length > 0
      ? Math.round((completedCount / activeCaseTasks.length) * 100)
      : 0;

  const flaggedAnimals = animals.filter((a) => a.status !== 'Healthy');

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Header & Breadcrumb */}
        <div className="border-b border-[#D6D3D1] pb-4">
          <div className="flex items-center gap-2 text-xs text-stone-500 mb-1">
            <Link href="/dashboard" className="hover:text-[#1C1917] font-medium">
              Dashboard
            </Link>
            <span>/</span>
            <span className="text-[#1C1917] font-semibold">
              Vet &amp; Treatments
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1C1917]">
            Vet Consultation &amp; Treatment Log
          </h1>
          <p className="text-xs text-stone-600 mt-0.5">
            Coordinate veterinary visits, doses, shed disinfection, and herd
            vaccinations.
          </p>
        </div>

        {confirmationBanner && (
          <div
            role="status"
            className="rounded-md border border-[#166534] bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-[#166534]"
          >
            ✓ {confirmationBanner}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Assigned Vet Card */}
          <aside className="lg:col-span-1 space-y-4">
            <section className="bg-white border border-[#D6D3D1] rounded-md p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Assigned Vet Officer
                </h2>
                <span className="rounded-md border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-[#166534]">
                  On Call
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
                  <p className="text-sm font-bold text-[#1C1917]">
                    Dr. S. Kulkarni
                  </p>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Govt. Vet Officer • Kengeri
                  </p>
                  <p className="text-[11px] font-semibold text-[#B45309] mt-1">
                    Visit: Today at 4:30 PM
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 pt-2 border-t border-[#D6D3D1]">
                <button
                  type="button"
                  onClick={() =>
                    setConfirmationBanner(
                      'Initiating voice call to Dr. S. Kulkarni (+91 98450-77112)...'
                    )
                  }
                  className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] hover:bg-stone-200/70 py-2 px-3 text-xs font-bold text-[#1C1917] transition-colors cursor-pointer"
                >
                  Voice Call (+91 98450-77112)
                </button>
                <button
                  type="button"
                  onClick={() => setShowSummaryModal(true)}
                  className="w-full rounded-md bg-[#166534] hover:bg-[#14532D] py-2 px-3 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  Send Case Summary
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
                    ? 'bg-[#166534] text-white border-[#166534]'
                    : 'bg-white text-[#1C1917] border-[#D6D3D1] hover:bg-[#F4F4F0]'
                }`}
              >
                Active Cases &amp; Treatments
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('vaccinations')}
                className={`rounded-md border py-2.5 px-3 text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === 'vaccinations'
                    ? 'bg-[#166534] text-white border-[#166534]'
                    : 'bg-white text-[#1C1917] border-[#D6D3D1] hover:bg-[#F4F4F0]'
                }`}
              >
                Vaccination Schedule
              </button>
            </div>

            {error && (
              <div className="bg-red-50 border border-[#991B1B] rounded-md p-3 text-xs text-[#991B1B]">
                {error}
              </div>
            )}

            {/* Tab 1: Active Cases & Treatments */}
            {activeTab === 'cases' && (
              <section className="bg-white border border-[#D6D3D1] rounded-md overflow-hidden">
                <div className="px-4 py-3.5 border-b border-[#D6D3D1] bg-[#EAE8E1]/50 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                        Treatment &amp; Disinfection Checklist
                      </h2>
                      <p className="text-xs font-semibold text-[#1C1917] tabular-nums mt-0.5">
                        {completedCount} of {activeCaseTasks.length} completed (
                        {progressPct}%)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddTask((v) => !v)}
                      className="rounded-md border border-[#D6D3D1] bg-white hover:bg-[#F4F4F0] px-3 py-1.5 text-xs font-bold text-[#1C1917] cursor-pointer"
                    >
                      {showAddTask ? 'Cancel' : '+ Add Reminder'}
                    </button>
                  </div>

                  {/* Treatment Completion Progress Bar */}
                  <div className="w-full h-2 bg-white rounded-sm border border-[#D6D3D1] overflow-hidden">
                    <div
                      className="h-full bg-[#166534] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {showAddTask && (
                  <form
                    onSubmit={handleAddReminder}
                    className="p-4 bg-[#F4F4F0] border-b border-[#D6D3D1] space-y-3"
                  >
                    <div className="grid grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-stone-600 mb-1">
                          Tag #
                        </label>
                        <input
                          type="text"
                          required
                          value={newTagNumber}
                          onChange={(e) => setNewTagNumber(e.target.value)}
                          className="w-full rounded-md border border-[#D6D3D1] bg-white px-2.5 py-1.5 text-xs tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-stone-600 mb-1">
                          Type
                        </label>
                        <select
                          value={newTaskType}
                          onChange={(e) =>
                            setNewTaskType(
                              e.target.value as TreatmentTask['taskType']
                            )
                          }
                          className="w-full rounded-md border border-[#D6D3D1] bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="Treatment">Treatment</option>
                          <option value="Isolation Check">
                            Isolation Check
                          </option>
                          <option value="Vet Visit">Vet Visit</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-stone-600 mb-1">
                          Priority
                        </label>
                        <select
                          value={newPriority}
                          onChange={(e) =>
                            setNewPriority(e.target.value as ContagionRisk)
                          }
                          className="w-full rounded-md border border-[#D6D3D1] bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="HIGH">HIGH</option>
                          <option value="MEDIUM">MEDIUM</option>
                          <option value="LOW">LOW</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-stone-600 mb-1">
                        Task / Dose / Disinfection Reminder
                      </label>
                      <input
                        type="text"
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="e.g. Disinfect Stall A-2 with 4% sodium carbonate"
                        className="w-full rounded-md border border-[#D6D3D1] bg-white px-3 py-2 text-xs"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={savingTask}
                      className="w-full rounded-md bg-[#166534] hover:bg-[#14532D] text-white text-xs font-bold py-2 cursor-pointer"
                    >
                      {savingTask ? 'Adding...' : 'Save Reminder Task'}
                    </button>
                  </form>
                )}

                {loading ? (
                  <div className="p-4 text-xs text-stone-500">
                    Loading treatment tasks...
                  </div>
                ) : activeCaseTasks.length === 0 ? (
                  <div className="p-4 text-xs text-stone-500">
                    No active treatment tasks.
                  </div>
                ) : (
                  <div className="divide-y divide-[#D6D3D1]">
                    {activeCaseTasks.map((task) => {
                      const stallLabel =
                        stallMap.get(task.tagNumber) ?? 'Farm Shed';
                      return (
                        <label
                          key={task.id}
                          className={`flex items-start gap-3 p-4 cursor-pointer transition-colors ${
                            task.isCompleted
                              ? 'bg-[#F9F8F6]'
                              : 'bg-white hover:bg-[#F4F4F0]/50'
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
                                    ? 'line-through text-stone-500'
                                    : 'text-[#1C1917]'
                                }`}
                              >
                                Tag #{task.tagNumber} • {task.title}
                              </p>
                              <span
                                className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                                  task.priority === 'HIGH'
                                    ? 'bg-red-50 text-[#991B1B] border-red-300'
                                    : task.priority === 'MEDIUM'
                                    ? 'bg-amber-50 text-[#B45309] border-amber-300'
                                    : 'bg-emerald-50 text-[#166534] border-emerald-300'
                                }`}
                              >
                                {task.priority}
                              </span>
                            </div>

                            {/* Structured Metadata Pills */}
                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2 py-0.5 text-[10px] font-semibold text-[#1C1917]">
                                {stallLabel}
                              </span>
                              <span className="inline-flex items-center rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2 py-0.5 text-[10px] font-semibold text-stone-700 tabular-nums">
                                {formatDueTime(task.dueDate)}
                              </span>
                              <span className="text-[11px] text-stone-500">
                                {task.taskType} • {task.assignedVet}
                              </span>
                            </div>

                            {task.notes && (
                              <p className="text-[11px] text-stone-500 mt-1.5">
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
              <section className="bg-white border border-[#D6D3D1] rounded-md overflow-hidden">
                <div className="px-4 py-3 border-b border-[#D6D3D1] bg-[#EAE8E1]/50 flex items-center justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Herd Vaccination Schedule
                  </h2>
                  <span className="text-xs font-semibold text-stone-600 tabular-nums">
                    {vaccines.filter((v) => v.isVaccinated).length}/
                    {vaccines.length} Done
                  </span>
                </div>

                <div className="divide-y divide-[#D6D3D1]">
                  {vaccines.map((vac) => (
                    <div
                      key={vac.id}
                      className={`p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition-colors ${
                        vac.isVaccinated ? 'bg-[#F9F8F6]' : 'bg-white'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p
                            className={`text-xs font-bold ${
                              vac.isVaccinated
                                ? 'line-through text-stone-500'
                                : 'text-[#1C1917]'
                            }`}
                          >
                            {vac.vaccineName}
                          </p>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                              vac.isVaccinated
                                ? 'bg-emerald-50 text-[#166534] border-emerald-300'
                                : 'bg-amber-50 text-[#B45309] border-amber-300'
                            }`}
                          >
                            {vac.isVaccinated
                              ? 'Vaccinated'
                              : `Due ${vac.dueDate}`}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-600">
                          {vac.targetGroup}
                        </p>
                        <p className="text-[11px] text-stone-500">
                          {vac.notes}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleVaccine(vac)}
                        className={`shrink-0 rounded-md border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                          vac.isVaccinated
                            ? 'bg-emerald-50 text-[#166534] border-[#166534]'
                            : 'bg-[#166534] hover:bg-[#14532D] text-white border-[#166534]'
                        }`}
                      >
                        {vac.isVaccinated
                          ? '✓ Marked Vaccinated'
                          : 'Mark Vaccinated'}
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
          className="fixed inset-0 z-50 bg-stone-900/40 flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-lg bg-white border border-[#D6D3D1] rounded-md p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#D6D3D1] pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  Veterinary Dispatch Preview
                </p>
                <h2
                  id="case-summary-title"
                  className="text-sm font-bold text-[#1C1917]"
                >
                  Case Summary for Dr. S. Kulkarni
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSummaryModal(false)}
                className="text-xs font-semibold text-stone-500 hover:text-[#1C1917] cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <div className="rounded-md border border-[#D6D3D1] bg-[#F4F4F0] p-3.5 space-y-2.5 text-xs">
              <div className="flex justify-between font-semibold text-[#1C1917] border-b border-[#D6D3D1] pb-2">
                <span>Ramesh Dairy Farm (Kengeri Rural)</span>
                <span className="tabular-nums">
                  {flaggedAnimals.length} Flagged Animals
                </span>
              </div>

              {flaggedAnimals.map((a) => (
                <div
                  key={a.tagNumber}
                  className="flex items-center justify-between gap-2 tabular-nums"
                >
                  <span className="font-semibold text-[#1C1917]">
                    Tag #{a.tagNumber} ({a.breed}, {a.stall})
                  </span>
                  <span
                    className={
                      a.status === 'Isolated'
                        ? 'text-[#991B1B] font-bold'
                        : 'text-[#B45309] font-bold'
                    }
                  >
                    {a.status} • {a.tempF.toFixed(1)}°F • -{a.activityDropPct}%
                  </span>
                </div>
              ))}

              <div className="pt-2 border-t border-[#D6D3D1] text-stone-600 tabular-nums">
                Pending Treatment Tasks:{' '}
                <strong className="text-[#1C1917]">
                  {activeCaseTasks.length - completedCount}
                </strong>{' '}
                • Village Outbreak Alert: Lumpy Skin (&lt; 5 km)
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowSummaryModal(false)}
                className="flex-1 rounded-md border border-[#D6D3D1] bg-white py-2.5 text-xs font-semibold text-[#1C1917] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSummaryModal(false);
                  setConfirmationBanner(
                    `Case summary (${flaggedAnimals.length} flagged animals, ${
                      activeCaseTasks.length - completedCount
                    } pending tasks) dispatched to Dr. S. Kulkarni.`
                  );
                }}
                className="flex-1 rounded-md bg-[#166534] hover:bg-[#14532D] py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                Confirm &amp; Send Report
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

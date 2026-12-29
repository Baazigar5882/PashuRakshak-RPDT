'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import DoctorShell from '@/components/DoctorShell';
import { useLanguage } from '@/components/LanguageContext';
import { useToast } from '@/components/ToastContext';
import type { Animal, HealthScan, TreatmentTask } from '@/lib/mockStore';

interface DoctorCasesResponse {
  cases: (HealthScan & { farmName: string; animal: Animal | null })[];
  treatments: TreatmentTask[];
}

export default function DoctorVisitsPage() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [data, setData] = useState<DoctorCasesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');

  async function loadVisits() {
    try {
      const res = await fetch('/api/doctor/cases', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load scheduled visits.');
      const json = (await res.json()) as DoctorCasesResponse;
      setData(json);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load visits.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadVisits();
  }, []);

  async function handleToggleTreatment(task: TreatmentTask) {
    try {
      const res = await fetch('/api/treatments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: task.id, isCompleted: !task.isCompleted }),
      });
      if (!res.ok) throw new Error('Failed to update treatment status.');
      const json = (await res.json()) as { treatment: TreatmentTask };
      setData((prev) =>
        prev
          ? {
              ...prev,
              treatments: prev.treatments.map((item) =>
                item.id === task.id ? json.treatment : item
              ),
            }
          : prev
      );
      const msg = `${json.treatment.title} (${
        json.treatment.isCompleted ? '✓' : 'Pending'
      })`;
      setBanner(msg);
      showToast(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update task.');
    }
  }

  const cases = data?.cases ?? [];
  const treatments = data?.treatments ?? [];

  return (
    <DoctorShell>
      <div className="space-y-6">
        <div className="border-b border-[var(--border-subtle)] pb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t.nav.vetCommand}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] mt-0.5">
            {t.doctor.visitsTitle}
          </h1>
        </div>

        {banner && (
          <div
            role="status"
            className="rounded-md border border-[var(--accent)] bg-[var(--status-ok-bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--status-ok-text)]"
          >
            ✓ {banner}
          </div>
        )}

        {error && (
          <div className="bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] rounded-md p-3 text-xs text-[var(--status-danger-text)]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Scheduled Farm Visits */}
          <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t.doctor.kpiScheduledVisits}
              </h2>
              <span className="text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                {cases.length}
              </span>
            </div>

            {loading ? (
              <div className="p-4 text-xs text-[var(--text-muted)]">
                {t.common.loading}
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {cases.map((c) => (
                  <div key={c.id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[var(--text-primary)] tabular-nums">
                          Tag #{c.tagNumber} • {c.farmName}
                        </p>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">
                          {c.confirmedDisease || c.result.suspectedDisease} •{' '}
                          {c.animal?.stall ?? 'Shed'}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-primary)] tabular-nums">
                        {c.visitTime || 'Pending'}
                      </span>
                    </div>

                    {c.prescribedMedicine && (
                      <p className="text-xs text-[var(--status-ok-text)] font-medium bg-[var(--status-ok-bg)] border border-[var(--status-ok-border)] rounded-md px-2.5 py-1.5">
                        Rx: {c.prescribedMedicine}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="text-[var(--text-muted)] font-medium">
                        {c.visitStatus}
                      </span>
                      <Link
                        href={`/doctor/cases/${c.id}`}
                        className="font-semibold text-[var(--status-ok-text)] hover:underline"
                      >
                        {t.doctor.reviewBtn}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Prescribed Treatment Tracker */}
          <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-md overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t.vet.checklistTitle}
              </h2>
              <span className="text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                {treatments.filter((item) => item.isCompleted).length}/
                {treatments.length}
              </span>
            </div>

            {loading ? (
              <div className="p-4 text-xs text-[var(--text-muted)]">
                {t.common.loading}
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {treatments.map((task) => (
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
                      onChange={() => handleToggleTreatment(task)}
                      className="mt-0.5 h-4 w-4 accent-[#166534]"
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-bold ${
                          task.isCompleted
                            ? 'line-through text-[var(--text-muted)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        Tag #{task.tagNumber} • {task.title}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        {task.taskType} • {task.priority}
                      </p>
                      {task.notes && (
                        <p className="text-[11px] text-[var(--text-muted)] mt-1">
                          {task.notes}
                        </p>
                      )}
                    </div>
                  </label>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </DoctorShell>
  );
}

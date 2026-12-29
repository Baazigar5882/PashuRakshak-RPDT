'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import DoctorShell from '@/components/DoctorShell';
import { useLanguage } from '@/components/LanguageContext';
import type { Animal, HealthScan, TreatmentTask } from '@/lib/mockStore';

interface DoctorCasesResponse {
  cases: (HealthScan & { farmName: string; animal: Animal | null })[];
  treatments: TreatmentTask[];
}

export default function DoctorVisitsPage() {
  const { t } = useLanguage();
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
      setBanner(
        `${json.treatment.title} (${
          json.treatment.isCompleted ? '✓' : 'Pending'
        })`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update task.');
    }
  }

  const cases = data?.cases ?? [];
  const treatments = data?.treatments ?? [];

  return (
    <DoctorShell>
      <div className="space-y-6">
        <div className="border-b border-[#D6D3D1] pb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            {t.nav.vetCommand}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1C1917] mt-0.5">
            {t.doctor.visitsTitle}
          </h1>
        </div>

        {banner && (
          <div
            role="status"
            className="rounded-md border border-[#166534] bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-[#166534]"
          >
            ✓ {banner}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-[#991B1B] rounded-md p-3 text-xs text-[#991B1B]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Scheduled Farm Visits */}
          <section className="bg-white border border-[#D6D3D1] rounded-md overflow-hidden">
            <div className="px-4 py-3 border-b border-[#D6D3D1] bg-[#EAE8E1]/50 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                {t.doctor.kpiScheduledVisits}
              </h2>
              <span className="text-xs font-semibold text-[#1C1917] tabular-nums">
                {cases.length}
              </span>
            </div>

            {loading ? (
              <div className="p-4 text-xs text-stone-500">
                {t.common.loading}
              </div>
            ) : (
              <div className="divide-y divide-[#D6D3D1]">
                {cases.map((c) => (
                  <div key={c.id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#1C1917] tabular-nums">
                          Tag #{c.tagNumber} • {c.farmName}
                        </p>
                        <p className="text-xs text-stone-600 mt-0.5">
                          {c.confirmedDisease || c.result.suspectedDisease} •{' '}
                          {c.animal?.stall ?? 'Shed'}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2 py-0.5 text-[11px] font-semibold text-[#1C1917] tabular-nums">
                        {c.visitTime || 'Pending'}
                      </span>
                    </div>

                    {c.prescribedMedicine && (
                      <p className="text-xs text-[#166534] font-medium bg-emerald-50 border border-emerald-200 rounded-md px-2.5 py-1.5">
                        Rx: {c.prescribedMedicine}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="text-stone-500 font-medium">
                        {c.visitStatus}
                      </span>
                      <Link
                        href={`/doctor/cases/${c.id}`}
                        className="font-semibold text-[#166534] hover:underline"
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
          <section className="bg-white border border-[#D6D3D1] rounded-md overflow-hidden">
            <div className="px-4 py-3 border-b border-[#D6D3D1] bg-[#EAE8E1]/50 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                {t.vet.checklistTitle}
              </h2>
              <span className="text-xs font-semibold text-[#1C1917] tabular-nums">
                {treatments.filter((item) => item.isCompleted).length}/
                {treatments.length}
              </span>
            </div>

            {loading ? (
              <div className="p-4 text-xs text-stone-500">
                {t.common.loading}
              </div>
            ) : (
              <div className="divide-y divide-[#D6D3D1]">
                {treatments.map((task) => (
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
                      onChange={() => handleToggleTreatment(task)}
                      className="mt-0.5 h-4 w-4 accent-[#166534]"
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-bold ${
                          task.isCompleted
                            ? 'line-through text-stone-500'
                            : 'text-[#1C1917]'
                        }`}
                      >
                        Tag #{task.tagNumber} • {task.title}
                      </p>
                      <p className="text-[11px] text-stone-600 mt-0.5">
                        {task.taskType} • {task.priority}
                      </p>
                      {task.notes && (
                        <p className="text-[11px] text-stone-500 mt-1">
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

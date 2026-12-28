'use client';

import React, { useEffect, useState } from 'react';
import DoctorShell from '@/components/DoctorShell';
import type { ContagionRisk } from '@/lib/diseaseEngine';
import type { RegionalAlert } from '@/lib/mockStore';

export default function DoctorAlertsPage() {
  const [alerts, setAlerts] = useState<RegionalAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');

  // Broadcast form
  const [title, setTitle] = useState('');
  const [disease, setDisease] = useState('Lumpy Skin Disease (LSD)');
  const [radiusKm, setRadiusKm] = useState(5);
  const [severity, setSeverity] = useState<ContagionRisk>('HIGH');
  const [affectedVillages, setAffectedVillages] = useState(
    'Kengeri Rural, Kommaghatta, Ramasandra'
  );
  const [advisory, setAdvisory] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function loadAlerts() {
    try {
      const res = await fetch('/api/doctor/alerts', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load regional alerts.');
      const json = (await res.json()) as { alerts: RegionalAlert[] };
      setAlerts(json.alerts);
      setError('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load alerts.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAlerts();
  }, []);

  async function handleBroadcast(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !advisory.trim()) return;

    setSubmitting(true);
    setError('');
    setBanner('');

    try {
      const res = await fetch('/api/doctor/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          disease,
          radiusKm,
          severity,
          affectedVillages,
          advisory,
        }),
      });
      if (!res.ok) throw new Error('Failed to broadcast advisory.');
      setBanner(
        `Preventive advisory "${title.trim()}" broadcast to all dairy farms within ${radiusKm} km of Kengeri Rural.`
      );
      setTitle('');
      setAdvisory('');
      await loadAlerts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to broadcast advisory.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DoctorShell>
      <div className="space-y-6">
        <div className="border-b border-[#D6D3D1] pb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Regional Biosecurity Network
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1C1917] mt-0.5">
            Outbreak Map &amp; Village Alerts
          </h1>
          <p className="text-xs text-stone-600 mt-1">
            Kengeri Rural 5 km radius biosecurity board. Broadcast preventive
            advisories to nearby dairy farms.
          </p>
        </div>

        {banner && (
          <div
            role="status"
            className="rounded-md border border-[#166534] bg-emerald-50 px-4 py-3 text-xs font-semibold text-[#166534]"
          >
            ✓ {banner}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-[#991B1B] rounded-md p-3 text-xs text-[#991B1B]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Broadcast New Preventive Advisory */}
          <form
            onSubmit={handleBroadcast}
            className="lg:col-span-1 bg-white border border-[#D6D3D1] rounded-md p-4 space-y-3.5 h-fit"
          >
            <div className="border-b border-[#D6D3D1] pb-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Broadcast Advisory
              </p>
              <h2 className="text-sm font-bold text-[#1C1917] mt-0.5">
                Issue New Village Alert
              </h2>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-stone-600 mb-1">
                Alert Headline *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Ring Vaccination Camp — Stall A/B"
                className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2.5 py-2 text-xs text-[#1C1917]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold uppercase text-stone-600 mb-1">
                  Disease
                </label>
                <select
                  value={disease}
                  onChange={(e) => setDisease(e.target.value)}
                  className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2 py-2 text-xs text-[#1C1917]"
                >
                  <option value="Lumpy Skin Disease (LSD)">LSD</option>
                  <option value="Foot-and-Mouth Disease (FMD)">FMD</option>
                  <option value="Bovine Mastitis">Mastitis</option>
                  <option value="Bovine Respiratory Disease (BRD)">BRD</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-stone-600 mb-1">
                  Severity
                </label>
                <select
                  value={severity}
                  onChange={(e) =>
                    setSeverity(e.target.value as ContagionRisk)
                  }
                  className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2 py-2 text-xs text-[#1C1917]"
                >
                  <option value="HIGH">HIGH</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="LOW">LOW</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-1">
                <label className="block text-[11px] font-semibold uppercase text-stone-600 mb-1">
                  Radius (km)
                </label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={radiusKm}
                  onChange={(e) =>
                    setRadiusKm(parseInt(e.target.value, 10) || 5)
                  }
                  className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2.5 py-2 text-xs tabular-nums"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] font-semibold uppercase text-stone-600 mb-1">
                  Villages
                </label>
                <input
                  type="text"
                  value={affectedVillages}
                  onChange={(e) => setAffectedVillages(e.target.value)}
                  className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2.5 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-stone-600 mb-1">
                Preventive Advisory Message *
              </label>
              <textarea
                rows={3}
                required
                value={advisory}
                onChange={(e) => setAdvisory(e.target.value)}
                placeholder="Instructions for farmers (quarantine, footbaths, vector spray)..."
                className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-2.5 py-2 text-xs text-[#1C1917]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-[#166534] hover:bg-[#14532D] disabled:opacity-60 text-white font-bold text-xs py-2.5 px-4 transition-colors cursor-pointer"
            >
              {submitting
                ? 'Broadcasting...'
                : 'Broadcast Preventive Advisory'}
            </button>
          </form>

          {/* Right: Active Regional Advisories */}
          <section className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Active Kengeri Cluster Advisories
              </h2>
              <span className="text-xs font-semibold text-stone-600 tabular-nums">
                {alerts.length} Active
              </span>
            </div>

            {loading ? (
              <div className="bg-white border border-[#D6D3D1] rounded-md p-4 text-xs text-stone-500">
                Loading regional outbreak alerts...
              </div>
            ) : (
              <div className="space-y-3">
                {alerts.map((alert) => (
                  <article
                    key={alert.id}
                    className={`bg-white border border-[#D6D3D1] border-l-4 ${
                      alert.severity === 'HIGH'
                        ? 'border-l-[#991B1B]'
                        : alert.severity === 'MEDIUM'
                        ? 'border-l-[#B45309]'
                        : 'border-l-[#166534]'
                    } rounded-md p-4 space-y-2`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-[#1C1917]">
                          {alert.title}
                        </h3>
                        <p className="text-xs text-stone-600 mt-0.5 tabular-nums">
                          {alert.disease} • {alert.radiusKm} km radius •{' '}
                          {alert.affectedVillages}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                          alert.severity === 'HIGH'
                            ? 'bg-red-50 text-[#991B1B] border-red-300'
                            : alert.severity === 'MEDIUM'
                            ? 'bg-amber-50 text-[#B45309] border-amber-300'
                            : 'bg-emerald-50 text-[#166534] border-emerald-300'
                        }`}
                      >
                        {alert.severity}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-[#1C1917]">
                      {alert.advisory}
                    </p>

                    <p className="text-[11px] text-stone-500 tabular-nums pt-1 border-t border-[#D6D3D1]">
                      Issued by {alert.issuedBy} •{' '}
                      {new Date(alert.issuedAt).toLocaleString('en-IN')}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </DoctorShell>
  );
}

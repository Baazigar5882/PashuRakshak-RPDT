'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';
import { useTheme } from '@/components/ThemeContext';
import type { Language } from '@/lib/i18n';

type WorkspaceChoice = 'farmer' | 'doctor' | 'demo';

const LANG_OPTIONS: { id: Language; short: string }[] = [
  { id: 'en', short: 'EN' },
  { id: 'kn', short: 'ಕನ್ನಡ' },
  { id: 'hi', short: 'हिन्दी' },
];

export default function LoginPage() {
  const router = useRouter();
  const { lang, setLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const [workspace, setWorkspace] = useState<WorkspaceChoice>('farmer');
  const [mobile, setMobile] = useState('9845012345');
  const [doctorId, setDoctorId] = useState('KVC-4821');
  const [pin, setPin] = useState('1234');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  const lt = t.login;

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const cleanPin = pin.replace(/\D/g, '');

    if (workspace === 'farmer') {
      const cleanMobile = mobile.replace(/\D/g, '');
      if (cleanMobile.length !== 10) {
        setError(lt.errMobile);
        return;
      }
      if (cleanPin.length !== 4) {
        setError(lt.errPin);
        return;
      }
      setError('');
      router.push('/dashboard');
      return;
    }

    if (workspace === 'doctor') {
      if (doctorId.trim().length < 4) {
        setError(lt.errDoctorId);
        return;
      }
      if (cleanPin.length !== 4) {
        setError(lt.errPin);
        return;
      }
      setError('');
      router.push('/doctor/dashboard');
    }
  }

  return (
    <div className="min-h-screen w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center p-4 md:p-6">
      <div className="max-w-6xl w-full min-h-[600px] grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Card: Workspace Selector & Login Form */}
        <div className="theme-surface rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:p-8 flex flex-col justify-between gap-6 shadow-[0_1px_2px_rgba(28,25,23,0.05)]">
          <div className="space-y-6">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-text)] text-xs font-bold tracking-tight">
                  PR
                </span>
                <div>
                  <span className="text-base font-bold tracking-tight text-[var(--text-primary)]">
                    {lt.portalTitle}
                  </span>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Kengeri Rural Cluster
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Switch Theme Button */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:border-[var(--accent)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-primary)] active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 cursor-pointer"
                  title="Switch Theme"
                >
                  {theme === 'alabaster' ? (
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-3.5 w-3.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 11.5A6.5 6.5 0 018.5 3.5a6.5 6.5 0 108 8z" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-3.5 w-3.5">
                      <circle cx="10" cy="10" r="3.5" />
                      <path strokeLinecap="round" d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M15.7 4.3l-1.4 1.4M5.7 14.3l-1.4 1.4" />
                    </svg>
                  )}
                  <span>{theme === 'alabaster' ? 'Slate Field' : 'Alabaster'}</span>
                </button>

                {/* Language Switcher */}
                <div className="flex items-center gap-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5">
                  {LANG_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setLang(option.id);
                        setError('');
                      }}
                      className={`rounded px-2 py-1 text-[11px] font-semibold active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 cursor-pointer ${
                        lang === option.id
                          ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {option.short}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Heading */}
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                Choose your workspace.
              </h1>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {lt.portalSubtitle}
              </p>
            </div>

            {/* 3 Interactive Workspace Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => {
                  setWorkspace('farmer');
                  setError('');
                }}
                className={`text-left rounded-xl border p-3.5 flex flex-col justify-between gap-3 active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 cursor-pointer ${
                  workspace === 'farmer'
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent)]'
                }`}
              >
                <div>
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    {lt.farmerTab}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1 leading-relaxed">
                    Monitor cattle, run scans &amp; track isolation.
                  </p>
                </div>
                <span className="text-[11px] font-bold text-[var(--accent)]">
                  Continue →
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setWorkspace('doctor');
                  setError('');
                }}
                className={`text-left rounded-xl border p-3.5 flex flex-col justify-between gap-3 active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 cursor-pointer ${
                  workspace === 'doctor'
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent)]'
                }`}
              >
                <div>
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    {lt.doctorTab}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1 leading-relaxed">
                    Review flagged cases &amp; prescribe treatments.
                  </p>
                </div>
                <span className="text-[11px] font-bold text-[var(--accent)]">
                  Continue →
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setWorkspace('demo');
                  setError('');
                }}
                className={`text-left rounded-xl border p-3.5 flex flex-col justify-between gap-3 active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 cursor-pointer ${
                  workspace === 'demo'
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent)]'
                }`}
              >
                <div>
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    Quick Demo Access
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1 leading-relaxed">
                    Jump directly into Ramesh Dairy Farm or Dr. Kulkarni.
                  </p>
                </div>
                <span className="text-[11px] font-bold text-[var(--accent)]">
                  Launch →
                </span>
              </button>
            </div>

            {/* Revealed Workspace Login Form or Quick Demo Panel */}
            {workspace === 'demo' ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-3 animate-page-enter">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Instant Sandbox Access (Pre-loaded with Demo Herd &amp; Cases)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => router.push('/dashboard')}
                    className="rounded-md bg-[var(--accent)] text-[var(--accent-text)] font-bold text-xs py-2.5 px-4 active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 cursor-pointer"
                  >
                    {lt.demoFarmerButton}
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push('/doctor/dashboard')}
                    className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-[var(--text-primary)] font-bold text-xs py-2.5 px-4 active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 cursor-pointer"
                  >
                    {lt.demoDoctorButton}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleLogin}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-3.5 animate-page-enter"
              >
                <div>
                  <h2 className="text-sm font-bold text-[var(--text-primary)]">
                    {workspace === 'farmer'
                      ? lt.farmerHeading
                      : lt.doctorHeading}
                  </h2>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {workspace === 'farmer'
                      ? lt.farmerSubheading
                      : lt.doctorSubheading}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {workspace === 'farmer' ? (
                    <div>
                      <label
                        htmlFor="mobile-input"
                        className="block text-[11px] font-semibold text-[var(--text-primary)] mb-1"
                      >
                        {lt.mobileLabel}
                      </label>
                      <div className="flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden focus-within:border-[var(--accent)]">
                        <span className="inline-flex items-center px-2.5 bg-[var(--bg-subtle)] border-r border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                          +91
                        </span>
                        <input
                          id="mobile-input"
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={mobile}
                          onChange={(e) =>
                            setMobile(e.target.value.replace(/\D/g, ''))
                          }
                          placeholder={lt.mobilePlaceholder}
                          className="flex-1 min-w-0 px-2.5 py-2 text-xs text-[var(--text-primary)] bg-transparent tabular-nums focus:outline-none"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="doctor-id-input"
                        className="block text-[11px] font-semibold text-[var(--text-primary)] mb-1"
                      >
                        {lt.doctorIdLabel}
                      </label>
                      <input
                        id="doctor-id-input"
                        type="text"
                        value={doctorId}
                        onChange={(e) => setDoctorId(e.target.value)}
                        placeholder={lt.doctorIdPlaceholder}
                        className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="pin-input"
                      className="block text-[11px] font-semibold text-[var(--text-primary)] mb-1"
                    >
                      {lt.pinLabel}
                    </label>
                    <div className="flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden focus-within:border-[var(--accent)]">
                      <input
                        id="pin-input"
                        type={showPin ? 'text' : 'password'}
                        inputMode="numeric"
                        maxLength={4}
                        value={pin}
                        onChange={(e) =>
                          setPin(e.target.value.replace(/\D/g, ''))
                        }
                        placeholder={lt.pinPlaceholder}
                        className="flex-1 min-w-0 px-2.5 py-2 text-xs text-[var(--text-primary)] bg-transparent tracking-widest tabular-nums focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPin((prev) => !prev)}
                        className="px-2.5 bg-[var(--bg-subtle)] border-l border-[var(--border-subtle)] text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        {showPin ? lt.hidePin : lt.showPin}
                      </button>
                    </div>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-md border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] px-3 py-2 text-xs font-medium text-[var(--status-danger-text)]"
                  >
                    {error}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <button
                    type="submit"
                    className="flex-1 rounded-md bg-[var(--accent)] text-[var(--accent-text)] font-bold text-xs py-2.5 px-4 active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 cursor-pointer"
                  >
                    {workspace === 'farmer'
                      ? lt.farmerSignInButton
                      : lt.doctorSignInButton}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      router.push(
                        workspace === 'farmer'
                          ? '/dashboard'
                          : '/doctor/dashboard'
                      )
                    }
                    className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-[var(--text-primary)] font-semibold text-xs py-2.5 px-3.5 active:scale-[0.98] motion-safe:transition-all motion-safe:duration-150 cursor-pointer"
                  >
                    {workspace === 'farmer'
                      ? lt.demoFarmerButton
                      : lt.demoDoctorButton}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Live Farm / Doctor Status Summary */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-sm bg-[var(--accent)]" />
              <p className="text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                {workspace === 'doctor' ? lt.doctorSummary : lt.farmSummary}
              </p>
            </div>
            <span className="text-[11px] text-[var(--text-muted)] hidden sm:inline">
              {workspace === 'doctor' ? lt.doctorNote : lt.offlineNote}
            </span>
          </div>
        </div>

        {/* Right Card: Editorial Brand Panel */}
        <div className="theme-surface relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-8 md:p-10 flex flex-col justify-between min-h-[420px]">
          {/* Oversized Concentric Circular SVG Rings */}
          <svg
            viewBox="0 0 500 500"
            className="pointer-events-none absolute -right-24 -bottom-24 h-[460px] w-[460px] opacity-10"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <circle cx="250" cy="250" r="90" stroke="var(--accent)" strokeWidth="2" />
            <circle cx="250" cy="250" r="145" stroke="var(--accent)" strokeWidth="2" />
            <circle cx="250" cy="250" r="200" stroke="var(--accent)" strokeWidth="2" />
            <circle cx="250" cy="250" r="245" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="6 6" />
          </svg>

          <div className="relative z-10">
            <span
              className="block text-5xl font-serif leading-none text-[var(--accent)] select-none mb-4"
              aria-hidden="true"
            >
              “
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.15] text-[var(--text-primary)]">
              Early detection.
              <br />
              Faster quarantine.
              <br />
              <span className="text-[var(--accent)]">Healthier herds.</span>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-[var(--text-muted)]">
              Designed for rural dairy operations and government veterinary
              blocks—combining collar fever telemetry, visual lesion triage, and
              instant quarantine protocols.
            </p>
          </div>

          <div className="relative z-10 pt-8 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
            <span>REAL-TIME ALERTS</span>
            <span>•</span>
            <span>BIOSECURITY FIRST</span>
            <span>•</span>
            <span>VET CONNECTED</span>
          </div>
        </div>
      </div>
    </div>
  );
}

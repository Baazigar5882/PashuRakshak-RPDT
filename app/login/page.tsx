'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/components/LanguageContext';

type PortalRole = 'farmer' | 'doctor';

export default function LoginPage() {
  const router = useRouter();
  const { lang, setLang, t } = useLanguage();
  const [role, setRole] = useState<PortalRole>('farmer');
  const [mobile, setMobile] = useState('9845012345');
  const [doctorId, setDoctorId] = useState('KVC-4821');
  const [pin, setPin] = useState('1234');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  const lt = t.login;
  const bullets = role === 'farmer' ? lt.farmerBullets : lt.doctorBullets;

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const cleanPin = pin.replace(/\D/g, '');

    if (role === 'farmer') {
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

  function handleDemoAccess() {
    setError('');
    if (role === 'doctor') {
      router.push('/doctor/dashboard');
    } else {
      router.push('/dashboard');
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F4F0] text-[#1C1917] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 rounded-md border border-[#D6D3D1] bg-white overflow-hidden">
          {/* Left Panel: Warm Sand/Stone Briefing */}
          <div className="bg-[#EAE8E1] border-b md:border-b-0 md:border-r border-[#D6D3D1] p-6 md:p-8 flex flex-col justify-between gap-6">
            <div>
              {/* Crisp Custom SVG Emblem */}
              <div className="flex items-center gap-3 mb-5">
                <div className="h-12 w-12 shrink-0 rounded-md border border-[#D6D3D1] bg-white flex items-center justify-center">
                  <svg
                    viewBox="0 0 40 40"
                    className="h-8 w-8"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M20 4L6 10V19C6 27.5 11.9 35.2 20 37.5C28.1 35.2 34 27.5 34 19V10L20 4Z"
                      stroke="#166534"
                      strokeWidth="2"
                      fill="#F4F4F0"
                    />
                    <path
                      d="M14 21C14 17.5 16.5 15 20 15C23.5 15 26 17.5 26 21V25H14V21Z"
                      stroke="#1C1917"
                      strokeWidth="1.75"
                    />
                    <path
                      d="M14 17L11 14M26 17L29 14"
                      stroke="#1C1917"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                    <circle cx="17.5" cy="20" r="1" fill="#1C1917" />
                    <circle cx="22.5" cy="20" r="1" fill="#1C1917" />
                    <path
                      d="M18 23.5H22"
                      stroke="#166534"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-[#1C1917]">
                    {lt.portalTitle}
                  </h1>
                  <p className="text-xs text-stone-600 mt-0.5">
                    {lt.portalSubtitle}
                  </p>
                </div>
              </div>

              {/* 3 Key Capabilities */}
              <div className="space-y-3 mt-6">
                {bullets.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 rounded-md border border-[#D6D3D1] bg-[#F4F4F0] px-3.5 py-2.5"
                  >
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#166534] text-white text-[11px] font-bold">
                      ✓
                    </span>
                    <p className="text-sm font-medium text-[#1C1917]">{item}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Farm / Doctor Status Summary */}
            <div className="rounded-md border border-[#D6D3D1] bg-white px-3.5 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#166534]" />
                <p className="text-xs font-semibold text-[#1C1917] tabular-nums">
                  {role === 'farmer' ? lt.farmSummary : lt.doctorSummary}
                </p>
              </div>
              <p className="text-[11px] text-stone-500 mt-1">
                {role === 'farmer' ? lt.offlineNote : lt.doctorNote}
              </p>
            </div>
          </div>

          {/* Right Panel: Clean White Login Form */}
          <div className="p-6 md:p-8 flex flex-col justify-between gap-5">
            <div>
              {/* 2-Tab Role Toggle */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-md border border-[#D6D3D1] bg-[#F4F4F0] mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setRole('farmer');
                    setError('');
                  }}
                  className={`py-2 px-3 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                    role === 'farmer'
                      ? 'bg-[#166534] text-white'
                      : 'text-[#1C1917] hover:bg-white/70'
                  }`}
                >
                  {lt.farmerTab}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRole('doctor');
                    setError('');
                  }}
                  className={`py-2 px-3 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                    role === 'doctor'
                      ? 'bg-[#166534] text-white'
                      : 'text-[#1C1917] hover:bg-white/70'
                  }`}
                >
                  {lt.doctorTab}
                </button>
              </div>

              {/* Language Selector Tabs */}
              <div className="mb-5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500 mb-2">
                  {lt.languageLabel}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'en', label: 'English' },
                      { id: 'kn', label: 'ಕನ್ನಡ' },
                      { id: 'hi', label: 'हिन्दी' },
                    ] as const
                  ).map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setLang(option.id);
                        setError('');
                      }}
                      className={`py-1.5 px-3 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
                        lang === option.id
                          ? 'bg-[#166534] text-white border-[#166534]'
                          : 'bg-[#F4F4F0] text-[#1C1917] border-[#D6D3D1] hover:bg-stone-200/60'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <h2 className="text-lg font-bold tracking-tight text-[#1C1917]">
                  {role === 'farmer' ? lt.farmerHeading : lt.doctorHeading}
                </h2>
                <p className="text-xs text-stone-600 mt-1">
                  {role === 'farmer'
                    ? lt.farmerSubheading
                    : lt.doctorSubheading}
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                {role === 'farmer' ? (
                  <div>
                    <label
                      htmlFor="mobile-input"
                      className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                    >
                      {lt.mobileLabel}
                    </label>
                    <div className="flex rounded-md border border-[#D6D3D1] bg-white overflow-hidden focus-within:border-[#166534]">
                      <span className="inline-flex items-center px-3 bg-[#F4F4F0] border-r border-[#D6D3D1] text-xs font-semibold text-stone-700 tabular-nums">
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
                        className="flex-1 px-3 py-2.5 text-sm text-[#1C1917] tabular-nums focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="doctor-id-input"
                      className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                    >
                      {lt.doctorIdLabel}
                    </label>
                    <input
                      id="doctor-id-input"
                      type="text"
                      value={doctorId}
                      onChange={(e) => setDoctorId(e.target.value)}
                      placeholder={lt.doctorIdPlaceholder}
                      className="w-full rounded-md border border-[#D6D3D1] bg-white px-3 py-2.5 text-sm text-[#1C1917] focus:outline-none focus:border-[#166534]"
                    />
                  </div>
                )}

                {/* 4-Digit PIN with Show/Hide Toggle */}
                <div>
                  <label
                    htmlFor="pin-input"
                    className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                  >
                    {lt.pinLabel}
                  </label>
                  <div className="flex rounded-md border border-[#D6D3D1] bg-white overflow-hidden focus-within:border-[#166534]">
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
                      className="flex-1 px-3 py-2.5 text-sm text-[#1C1917] tracking-widest tabular-nums focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin((prev) => !prev)}
                      className="px-3 bg-[#F4F4F0] border-l border-[#D6D3D1] text-xs font-semibold text-stone-700 hover:bg-stone-200/70 transition-colors cursor-pointer"
                    >
                      {showPin ? lt.hidePin : lt.showPin}
                    </button>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-md border border-[#991B1B] bg-red-50 px-3 py-2 text-xs font-medium text-[#991B1B]"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-md bg-[#166534] hover:bg-[#14532D] text-white font-semibold text-sm py-2.5 px-4 transition-colors cursor-pointer"
                >
                  {role === 'farmer'
                    ? lt.farmerSignInButton
                    : lt.doctorSignInButton}
                </button>
              </form>
            </div>

            <div className="pt-4 border-t border-[#D6D3D1]">
              <button
                type="button"
                onClick={handleDemoAccess}
                className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] hover:bg-stone-200/70 text-[#1C1917] font-semibold text-xs py-2.5 px-4 transition-colors cursor-pointer"
              >
                {role === 'farmer' ? lt.demoFarmerButton : lt.demoDoctorButton}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

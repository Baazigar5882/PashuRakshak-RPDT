'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

type Language = 'en' | 'kn' | 'hi';
type PortalRole = 'farmer' | 'doctor';

const TRANSLATIONS: Record<
  Language,
  {
    portalTitle: string;
    portalSubtitle: string;
    farmerTab: string;
    doctorTab: string;
    farmerBullets: [string, string, string];
    doctorBullets: [string, string, string];
    farmSummary: string;
    doctorSummary: string;
    farmerHeading: string;
    farmerSubheading: string;
    doctorHeading: string;
    doctorSubheading: string;
    languageLabel: string;
    mobileLabel: string;
    mobilePlaceholder: string;
    doctorIdLabel: string;
    doctorIdPlaceholder: string;
    pinLabel: string;
    pinPlaceholder: string;
    showPin: string;
    hidePin: string;
    farmerSignInButton: string;
    doctorSignInButton: string;
    demoFarmerButton: string;
    demoDoctorButton: string;
    offlineNote: string;
    doctorNote: string;
    errMobile: string;
    errDoctorId: string;
    errPin: string;
  }
> = {
  en: {
    portalTitle: 'PashuRakshak',
    portalSubtitle: 'Livestock Early Detection & Herd Biosecurity Operations',
    farmerTab: 'Farmer Portal',
    doctorTab: 'Vet Doctor Portal',
    farmerBullets: [
      'Early Fever & Lesion Detection',
      'Instant Stall Quarantine',
      'Govt. Vet Dispatch',
    ],
    doctorBullets: [
      'Live Escalated Farm Case Queue',
      'Remote Diagnosis & Rx Dosage Push',
      '5 km Village Outbreak Advisory Board',
    ],
    farmSummary: 'Ramesh Dairy Farm • Kengeri Rural • 6 Tagged Cattle',
    doctorSummary: 'Dr. S. Kulkarni • Govt. Vet Officer • Kengeri Cluster',
    farmerHeading: 'Sign in to your farm',
    farmerSubheading: 'Enter your registered mobile number and 4-digit PIN.',
    doctorHeading: 'Veterinary Officer Sign In',
    doctorSubheading:
      'Enter your Vet License ID or registered phone and 4-digit PIN.',
    languageLabel: 'Portal Language',
    mobileLabel: 'Mobile Number',
    mobilePlaceholder: '98450 12345',
    doctorIdLabel: 'Vet License ID / Phone',
    doctorIdPlaceholder: 'KVC-4821 or 9845077112',
    pinLabel: '4-Digit Security PIN',
    pinPlaceholder: '••••',
    showPin: 'Show',
    hidePin: 'Hide',
    farmerSignInButton: 'Sign In to Farm Portal',
    doctorSignInButton: 'Sign In to Vet Portal',
    demoFarmerButton: 'One-Click Demo Farm Login (Ramesh Dairy)',
    demoDoctorButton: 'One-Click Demo Doctor Login (Dr. S. Kulkarni)',
    offlineNote: 'Offline-capable local farm registry • Kengeri Rural Cluster',
    doctorNote: 'Synced with Kengeri Rural dairy farms & govt. dispensary',
    errMobile: 'Please enter a valid 10-digit mobile number.',
    errDoctorId: 'Please enter your Vet License ID or 10-digit phone number.',
    errPin: 'Please enter a valid 4-digit numeric PIN.',
  },
  kn: {
    portalTitle: 'ಪಶುರಕ್ಷಕ್ (PashuRakshak)',
    portalSubtitle: 'ಜಾನುವಾರು ರೋಗ ಮುಂಚಿತ ಪತ್ತೆ ಮತ್ತು ಕೊಟ್ಟಿಗೆ ಜೈವಿಕ ಸುರಕ್ಷತೆ',
    farmerTab: 'ರೈತ ಪೋರ್ಟಲ್',
    doctorTab: 'ಪಶುವೈದ್ಯ ಪೋರ್ಟಲ್',
    farmerBullets: [
      'ಮುಂಚಿತ ಜ್ವರ ಮತ್ತು ಚರ್ಮದ ಗಡ್ಡೆ ಪತ್ತೆ',
      'ತಕ್ಷಣದ ಕೊಟ್ಟಿಗೆ ಪ್ರತ್ಯೇಕತೆ (Quarantine)',
      'ಸರ್ಕಾರಿ ಪಶುವೈದ್ಯರ ತಕ್ಷಣದ ಭೇಟಿ',
    ],
    doctorBullets: [
      'ರೈತರ ತುರ್ತು ಪ್ರಕರಣಗಳ ಪಟ್ಟಿ',
      'ರೋಗ ದೃಢೀಕರಣ ಮತ್ತು ಔಷಧಿ ಶಿಫಾರಸು',
      '5 ಕಿ.ಮೀ ಗ್ರಾಮೀಣ ರೋಗ ಎಚ್ಚರಿಕೆ ಪ್ರಸಾರ',
    ],
    farmSummary: 'ರಮೇಶ್ ಡೈರಿ ಫಾರ್ಮ್ • ಕೆಂಗೇರಿ ಗ್ರಾಮಾಂತರ • 6 ಟ್ಯಾಗ್ ಮಾಡಿದ ಜಾನುವಾರುಗಳು',
    doctorSummary: 'ಡಾ. ಎಸ್. ಕುಲಕರ್ಣಿ • ಸರ್ಕಾರಿ ಪಶುವೈದ್ಯಾಧಿಕಾರಿ • ಕೆಂಗೇರಿ',
    farmerHeading: 'ಫಾರ್ಮ್ ಪೋರ್ಟಲ್‌ಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ',
    farmerSubheading: 'ನಿಮ್ಮ ನೋಂದಾಯಿತ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು 4-ಅಂಕಿಯ ಪಿನ್ ನಮೂದಿಸಿ.',
    doctorHeading: 'ಪಶುವೈದ್ಯರ ಪೋರ್ಟಲ್ ಲಾಗಿನ್',
    doctorSubheading: 'ನಿಮ್ಮ ಪಶುವೈದ್ಯ ಪರವಾನಗಿ ಸಂಖ್ಯೆ / ಫೋನ್ ಮತ್ತು 4-ಅಂಕಿಯ ಪಿನ್ ನಮೂದಿಸಿ.',
    languageLabel: 'ಭಾಷೆ ಆಯ್ಕೆ',
    mobileLabel: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
    mobilePlaceholder: '98450 12345',
    doctorIdLabel: 'ಪಶುವೈದ್ಯ ಪರವಾನಗಿ ಸಂಖ್ಯೆ / ಫೋನ್',
    doctorIdPlaceholder: 'KVC-4821 ಅಥವಾ 9845077112',
    pinLabel: '4-ಅಂಕಿಯ ಪಿನ್ (PIN)',
    pinPlaceholder: '••••',
    showPin: 'ತೋರಿಸಿ',
    hidePin: 'ಮರೆಮಾಡಿ',
    farmerSignInButton: 'ಫಾರ್ಮ್ ಪೋರ್ಟಲ್‌ಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ',
    doctorSignInButton: 'ವೈದ್ಯರ ಪೋರ್ಟಲ್‌ಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ',
    demoFarmerButton: 'ಒನ್-ಕ್ಲಿಕ್ ಡೆಮೊ ಫಾರ್ಮ್ ಲಾಗಿನ್ (ರಮೇಶ್ ಡೈರಿ)',
    demoDoctorButton: 'ಒನ್-ಕ್ಲಿಕ್ ಡೆಮೊ ವೈದ್ಯರ ಲಾಗಿನ್ (ಡಾ. ಎಸ್. ಕುಲಕರ್ಣಿ)',
    offlineNote: 'ಆಫ್‌ಲೈನ್‌ನಲ್ಲೂ ಕಾರ್ಯನಿರ್ವಹಿಸುವ ಸ್ಥಳೀಯ ಡೈರಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    doctorNote: 'ಕೆಂಗೇರಿ ಗ್ರಾಮಾಂತರ ಡೈರಿ ಫಾರ್ಮ್‌ಗಳೊಂದಿಗೆ ಸಂಪರ್ಕಿತವಾಗಿದೆ',
    errMobile: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ 10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.',
    errDoctorId: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ಪರವಾನಗಿ ಸಂಖ್ಯೆ ಅಥವಾ ಫೋನ್ ನಮೂದಿಸಿ.',
    errPin: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ 4-ಅಂಕಿಯ ಪಿನ್ ನಮೂದಿಸಿ.',
  },
  hi: {
    portalTitle: 'पशुरक्षक (PashuRakshak)',
    portalSubtitle: 'पशु रोग प्रारंभिक पहचान एवं डेयरी जैव-सुरक्षा प्रणाली',
    farmerTab: 'किसान पोर्टल',
    doctorTab: 'पशु चिकित्सक पोर्टल',
    farmerBullets: [
      'प्रारंभिक बुखार और त्वचा के लक्षणों की पहचान',
      'तत्काल बाड़ा क्वारंटीन (Isolation)',
      'सरकारी पशु चिकित्सक की त्वरित सहायता',
    ],
    doctorBullets: [
      'फार्मों से प्राप्त आपातकालीन केस सूची',
      'रिमोट निदान एवं दवा की खुराक का सुझाव',
      '5 किमी ग्राम स्तरीय रोग चेतावनी प्रसारण',
    ],
    farmSummary: 'रमेश डेयरी फार्म • केंगेरी ग्रामीण • 6 टैग किए गए पशु',
    doctorSummary: 'डॉ. एस. कुलकर्णी • सरकारी पशु चिकित्सा अधिकारी • केंगेरी',
    farmerHeading: 'फार्म पोर्टल में साइन इन करें',
    farmerSubheading: 'अपना पंजीकृत मोबाइल नंबर और 4-अंकीय पिन दर्ज करें।',
    doctorHeading: 'पशु चिकित्सक साइन इन',
    doctorSubheading: 'अपना वेटरनरी लाइसेंस आईडी / फोन और 4-अंकीय पिन दर्ज करें।',
    languageLabel: 'भाषा चुनें',
    mobileLabel: 'मोबाइल नंबर',
    mobilePlaceholder: '98450 12345',
    doctorIdLabel: 'वेट लाइसेंस आईडी / फोन',
    doctorIdPlaceholder: 'KVC-4821 या 9845077112',
    pinLabel: '4-अंकीय सुरक्षा पिन (PIN)',
    pinPlaceholder: '••••',
    showPin: 'दिखाएं',
    hidePin: 'छुपाएं',
    farmerSignInButton: 'फार्म पोर्टल में साइन इन करें',
    doctorSignInButton: 'चिकित्सक पोर्टल में साइन इन करें',
    demoFarmerButton: 'वन-क्लिक डेमो फार्म लॉगिन (रमेश डेयरी)',
    demoDoctorButton: 'वन-क्लिक डेमो डॉक्टर लॉगिन (डॉ. एस. कुलकर्णी)',
    offlineNote: 'स्थानीय कैश के साथ ऑफ़लाइन-सक्षम डेयरी पोर्टल',
    doctorNote: 'केंगेरी ग्रामीण डेयरी फार्मों और सरकारी डिस्पेंसरी से जुड़ा हुआ',
    errMobile: 'कृपया एक मान्य 10-अंकीय मोबाइल नंबर दर्ज करें।',
    errDoctorId: 'कृपया अपना वेट लाइसेंस आईडी या फोन नंबर दर्ज करें।',
    errPin: 'कृपया एक मान्य 4-अंकीय पिन दर्ज करें।',
  },
};

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<PortalRole>('farmer');
  const [lang, setLang] = useState<Language>('en');
  const [mobile, setMobile] = useState('9845012345');
  const [doctorId, setDoctorId] = useState('KVC-4821');
  const [pin, setPin] = useState('1234');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  const t = TRANSLATIONS[lang];
  const bullets = role === 'farmer' ? t.farmerBullets : t.doctorBullets;

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const cleanPin = pin.replace(/\D/g, '');

    if (role === 'farmer') {
      const cleanMobile = mobile.replace(/\D/g, '');
      if (cleanMobile.length !== 10) {
        setError(t.errMobile);
        return;
      }
      if (cleanPin.length !== 4) {
        setError(t.errPin);
        return;
      }
      setError('');
      router.push('/dashboard');
      return;
    }

    if (doctorId.trim().length < 4) {
      setError(t.errDoctorId);
      return;
    }
    if (cleanPin.length !== 4) {
      setError(t.errPin);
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
                    {t.portalTitle}
                  </h1>
                  <p className="text-xs text-stone-600 mt-0.5">
                    {t.portalSubtitle}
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
                  {role === 'farmer' ? t.farmSummary : t.doctorSummary}
                </p>
              </div>
              <p className="text-[11px] text-stone-500 mt-1">
                {role === 'farmer' ? t.offlineNote : t.doctorNote}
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
                  {t.farmerTab}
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
                  {t.doctorTab}
                </button>
              </div>

              {/* Language Selector Tabs */}
              <div className="mb-5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500 mb-2">
                  {t.languageLabel}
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
                  {role === 'farmer' ? t.farmerHeading : t.doctorHeading}
                </h2>
                <p className="text-xs text-stone-600 mt-1">
                  {role === 'farmer' ? t.farmerSubheading : t.doctorSubheading}
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                {role === 'farmer' ? (
                  <div>
                    <label
                      htmlFor="mobile-input"
                      className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                    >
                      {t.mobileLabel}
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
                        placeholder={t.mobilePlaceholder}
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
                      {t.doctorIdLabel}
                    </label>
                    <input
                      id="doctor-id-input"
                      type="text"
                      value={doctorId}
                      onChange={(e) => setDoctorId(e.target.value)}
                      placeholder={t.doctorIdPlaceholder}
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
                    {t.pinLabel}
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
                      placeholder={t.pinPlaceholder}
                      className="flex-1 px-3 py-2.5 text-sm text-[#1C1917] tracking-widest tabular-nums focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin((prev) => !prev)}
                      className="px-3 bg-[#F4F4F0] border-l border-[#D6D3D1] text-xs font-semibold text-stone-700 hover:bg-stone-200/70 transition-colors cursor-pointer"
                    >
                      {showPin ? t.hidePin : t.showPin}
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
                    ? t.farmerSignInButton
                    : t.doctorSignInButton}
                </button>
              </form>
            </div>

            <div className="pt-4 border-t border-[#D6D3D1]">
              <button
                type="button"
                onClick={handleDemoAccess}
                className="w-full rounded-md border border-[#D6D3D1] bg-[#F4F4F0] hover:bg-stone-200/70 text-[#1C1917] font-semibold text-xs py-2.5 px-4 transition-colors cursor-pointer"
              >
                {role === 'farmer' ? t.demoFarmerButton : t.demoDoctorButton}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

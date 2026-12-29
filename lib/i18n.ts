export type Language = 'en' | 'kn' | 'hi';

export interface TranslationDictionary {
  common: {
    appName: string;
    offlineReady: string;
    synced: string;
    cancel: string;
    save: string;
    close: string;
    loading: string;
    back: string;
    statusHealthy: string;
    statusAtRisk: string;
    statusIsolated: string;
    riskLow: string;
    riskMedium: string;
    riskHigh: string;
  };
  login: {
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
  };
  nav: {
    operations: string;
    vetCommand: string;
    dashboard: string;
    symptomScanner: string;
    herdRegistry: string;
    vetTreatments: string;
    caseQueue: string;
    farmsHerds: string;
    prescriptionsVisits: string;
    outbreakAlerts: string;
    mobileHome: string;
    mobileScan: string;
    mobileHerd: string;
    mobileVet: string;
    mobileCases: string;
    mobileFarms: string;
    mobileVisits: string;
    mobileAlerts: string;
    switchFarmSignOut: string;
    switchRoleSignOut: string;
    switchRoleShort: string;
    weatherLabel: string;
    weatherLocation: string;
    lastSensorSync: string;
    vetPortalLabel: string;
  };
  dashboard: {
    overviewLabel: string;
    greeting: string;
    checkSickAnimal: string;
    outbreakAlertTitle: string;
    outbreakAlertBody: string;
    healthy: string;
    healthySub: string;
    atRisk: string;
    atRiskSub: string;
    isolated: string;
    isolatedSub: string;
    recentAlerts: string;
    active: string;
    openScanner: string;
    quickOperations: string;
    herdDirectory: string;
    callGovtVet: string;
    biosecurityNoteTitle: string;
    biosecurityNoteBody: string;
  };
  scan: {
    title: string;
    subtitle: string;
    selectAnimal: string;
    photoEvidenceBox: string;
    chooseLocalFile: string;
    observedSymptoms: string;
    selectedCount: string;
    symptoms: Record<string, string>;
    collarTelemetry: string;
    editableNote: string;
    bodyTemp: string;
    activityDrop: string;
    runEarlyDiagnosis: string;
    runningTriage: string;
  };
  diagnosis: {
    quarantinePlanBanner: string;
    contagionRiskSuffix: string;
    suspectedCondition: string;
    triageConfidence: string;
    telemetryGauges: string;
    reportedSymptoms: string;
    recommendedProtocol: string;
    isolationChecklist: string;
    markIsolated: string;
    markedIsolated: string;
    nearbyWarning: string;
    broadcastAlert: string;
    sendReportBookVet: string;
    copySummary: string;
    printSheet: string;
  };
  herd: {
    title: string;
    filterAll: string;
    filterHealthy: string;
    filterAtRisk: string;
    filterIsolated: string;
    searchPlaceholder: string;
    registerNewAnimal: string;
    colAnimal: string;
    colSpecies: string;
    colStall: string;
    colTemp: string;
    colActivity: string;
    colStatus: string;
    colAction: string;
    profileBtn: string;
    runNewScan: string;
    pastScanHistory: string;
    updateStatus: string;
  };
  vet: {
    title: string;
    subtitle: string;
    assignedVetOfficer: string;
    onCall: string;
    voiceCall: string;
    sendCaseSummary: string;
    tabActiveCases: string;
    tabVaccinations: string;
    checklistTitle: string;
    addReminder: string;
    completedLabel: string;
    markVaccinated: string;
    markedVaccinated: string;
    caseSummaryTitle: string;
    confirmSendReport: string;
  };
  doctor: {
    queueLabel: string;
    title: string;
    subtitle: string;
    outbreakBoardBtn: string;
    kpiHighRisk: string;
    kpiPendingReviews: string;
    kpiScheduledVisits: string;
    kpiRecovered: string;
    allCases: string;
    pendingReview: string;
    searchPlaceholder: string;
    reviewBtn: string;
    caseReviewBanner: string;
    farmerReportTitle: string;
    vetDecisionLabel: string;
    confirmOverrideLabel: string;
    herdIsolationLabel: string;
    workflowStatusLabel: string;
    visitTimeLabel: string;
    prescribedMedLabel: string;
    clinicalNotesLabel: string;
    confirmAndPushBtn: string;
    farmsTitle: string;
    visitsTitle: string;
    alertsTitle: string;
    issueAlertBtn: string;
    broadcastAdvisoryBtn: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  en: {
    common: {
      appName: 'PashuRakshak',
      offlineReady: 'Offline Ready',
      synced: 'Synced',
      cancel: 'Cancel',
      save: 'Save',
      close: 'Close',
      loading: 'Loading...',
      back: 'Back',
      statusHealthy: 'Healthy',
      statusAtRisk: 'At Risk',
      statusIsolated: 'Isolated',
      riskLow: 'LOW',
      riskMedium: 'MEDIUM',
      riskHigh: 'HIGH',
    },
    login: {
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
    nav: {
      operations: 'Operations',
      vetCommand: 'Veterinary Command',
      dashboard: 'Dashboard',
      symptomScanner: 'Symptom Scanner',
      herdRegistry: 'Herd Registry',
      vetTreatments: 'Vet & Treatments',
      caseQueue: 'Case Queue',
      farmsHerds: 'Farms & Herds',
      prescriptionsVisits: 'Prescriptions & Visits',
      outbreakAlerts: 'Outbreak Alerts',
      mobileHome: 'Home',
      mobileScan: 'Scan',
      mobileHerd: 'Herd',
      mobileVet: 'Vet',
      mobileCases: 'Cases',
      mobileFarms: 'Farms',
      mobileVisits: 'Visits',
      mobileAlerts: 'Alerts',
      switchFarmSignOut: 'Switch Farm / Sign Out',
      switchRoleSignOut: 'Switch Role / Sign Out',
      switchRoleShort: 'Switch Role',
      weatherLabel: '28°C • Moderate Humidity',
      weatherLocation: 'Kengeri Rural Weather',
      lastSensorSync: 'Last sensor sync: 2 mins ago',
      vetPortalLabel: 'Vet Portal',
    },
    dashboard: {
      overviewLabel: 'Farm Operations Overview',
      greeting: 'Namaste, Ramesh',
      checkSickAnimal: 'Check Sick Animal / Symptom Scanner',
      outbreakAlertTitle: 'Village Outbreak Alert:',
      outbreakAlertBody:
        'Lumpy Skin reported within 5 km. Keep isolation sheds screened and monitor cattle fever daily.',
      healthy: 'Healthy',
      healthySub: 'Normal body temp & activity',
      atRisk: 'At Risk',
      atRiskSub: 'Requires symptom scan & triage',
      isolated: 'Isolated',
      isolatedSub: 'Quarantined in Isolation Shed',
      recentAlerts: 'Recent Sensor & Health Alerts',
      active: 'Active',
      openScanner: 'Open Scanner →',
      quickOperations: 'Quick Operations',
      herdDirectory: 'Herd Directory',
      callGovtVet: 'Call Govt. Vet',
      biosecurityNoteTitle: 'Shed Biosecurity Note',
      biosecurityNoteBody:
        "Keep Isolation Shed footbaths refreshed with 4% sodium carbonate and milk Stall A-2 / B-1 animals last until Dr. Kulkarni's 4:30 PM inspection.",
    },
    scan: {
      title: 'Symptom & Photo Scan',
      subtitle:
        'Select a tagged animal, attach lesion/visual evidence, and log smart collar vitals for immediate triage.',
      selectAnimal: '1. Select Tagged Animal',
      photoEvidenceBox: '2. Photo Evidence Box',
      chooseLocalFile: 'Choose Local File',
      observedSymptoms: '3. Observed Symptoms',
      selectedCount: 'selected',
      symptoms: {
        'High Fever': 'High Fever',
        'Skin Lumps': 'Skin Lumps',
        'Mouth Drool': 'Mouth Drool',
        Limping: 'Limping',
        'Low Milk': 'Low Milk',
        Coughing: 'Coughing',
        'Udder Swelling': 'Udder Swelling',
        'Nasal Discharge': 'Nasal Discharge',
      },
      collarTelemetry: '4. Smart Collar Telemetry',
      editableNote: 'Editable for testing',
      bodyTemp: 'Body Temp (°F)',
      activityDrop: 'Activity Drop (%)',
      runEarlyDiagnosis: 'Run Early Diagnosis',
      runningTriage: 'Running Triage Engine...',
    },
    diagnosis: {
      quarantinePlanBanner: 'EARLY DETECTION & QUARANTINE PLAN',
      contagionRiskSuffix: 'CONTAGION RISK',
      suspectedCondition: 'Suspected Condition',
      triageConfidence: 'Triage Confidence',
      telemetryGauges: 'Telemetry Gauges',
      reportedSymptoms: 'Reported Symptoms:',
      recommendedProtocol: 'Recommended Veterinary Protocol',
      isolationChecklist: 'Immediate Prevention & Isolation Checklist',
      markIsolated: 'Mark Animal as Isolated',
      markedIsolated: '✓ Animal Marked as Isolated (Isolation Shed)',
      nearbyWarning: 'Nearby Stall Exposure Warning',
      broadcastAlert: 'Broadcast Alert to Local Farms',
      sendReportBookVet: 'Send Report & Book Vet',
      copySummary: 'Copy Summary',
      printSheet: 'Print Sheet',
    },
    herd: {
      title: 'Herd Registry',
      filterAll: 'All',
      filterHealthy: 'Healthy',
      filterAtRisk: 'At Risk',
      filterIsolated: 'Isolated',
      searchPlaceholder:
        'Search by ear tag (e.g. 104, 112), name, or stall...',
      registerNewAnimal: '+ Register New Animal',
      colAnimal: 'Animal',
      colSpecies: 'Species / Breed',
      colStall: 'Stall',
      colTemp: 'Temp (vs 101.5°F)',
      colActivity: 'Activity',
      colStatus: 'Status',
      colAction: 'Action',
      profileBtn: 'Profile →',
      runNewScan: 'Run New Scan →',
      pastScanHistory: 'Past Health Scan History',
      updateStatus: 'Update Health / Quarantine Status',
    },
    vet: {
      title: 'Vet Consultation & Treatment Log',
      subtitle:
        'Coordinate veterinary visits, doses, shed disinfection, and herd vaccinations.',
      assignedVetOfficer: 'Assigned Vet Officer',
      onCall: 'On Call',
      voiceCall: 'Voice Call (+91 98450-77112)',
      sendCaseSummary: 'Send Case Summary',
      tabActiveCases: 'Active Cases & Treatments',
      tabVaccinations: 'Vaccination Schedule',
      checklistTitle: 'Treatment & Disinfection Checklist',
      addReminder: '+ Add Reminder',
      completedLabel: 'completed',
      markVaccinated: 'Mark Vaccinated',
      markedVaccinated: '✓ Marked Vaccinated',
      caseSummaryTitle: 'Case Summary for Dr. S. Kulkarni',
      confirmSendReport: 'Confirm & Send Report',
    },
    doctor: {
      queueLabel: 'Veterinary Triage Queue',
      title: 'Dr. S. Kulkarni — Case Queue',
      subtitle:
        'Review escalated farm scans, confirm diagnoses, and push treatment prescriptions directly to dairy farmers.',
      outbreakBoardBtn: 'Outbreak Advisory Board →',
      kpiHighRisk: 'High Risk Cases',
      kpiPendingReviews: 'Pending Reviews',
      kpiScheduledVisits: 'Scheduled Visits Today',
      kpiRecovered: 'Recovered / Cleared',
      allCases: 'All Cases',
      pendingReview: 'Pending Review',
      searchPlaceholder:
        'Search by Tag #, suspected disease, species, or farm...',
      reviewBtn: 'Review →',
      caseReviewBanner: 'CASE REVIEW & PRESCRIPTION SHEET',
      farmerReportTitle: 'Farmer-Submitted Visual & Telemetry Report',
      vetDecisionLabel: 'Veterinary Officer Decision',
      confirmOverrideLabel: 'Confirm or Override Diagnosis',
      herdIsolationLabel: 'Herd Isolation Status',
      workflowStatusLabel: 'Case Workflow Status',
      visitTimeLabel: 'Scheduled Farm Visit Time',
      prescribedMedLabel: 'Prescribed Medicine & Dosage (Synced to Farmer /vet)',
      clinicalNotesLabel: 'Clinical Notes & Biosecurity Instructions',
      confirmAndPushBtn: 'Confirm Diagnosis & Push to Farmer',
      farmsTitle: 'Farms & Herds',
      visitsTitle: 'Prescriptions & Visits',
      alertsTitle: 'Outbreak Map & Village Alerts',
      issueAlertBtn: 'Issue New Village Alert',
      broadcastAdvisoryBtn: 'Broadcast Preventive Advisory',
    },
  },
  kn: {
    common: {
      appName: 'ಪಶುರಕ್ಷಕ್',
      offlineReady: 'ಆಫ್‌ಲೈನ್ ಸಿದ್ಧ',
      synced: 'ಸಿಂಕ್ ಆಗಿದೆ',
      cancel: 'ರದ್ದುಮಾಡಿ',
      save: 'ಉಳಿಸಿ',
      close: 'ಮುಚ್ಚಿ',
      loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
      back: 'ಹಿಂದೆ',
      statusHealthy: 'ಆರೋಗ್ಯಕರ',
      statusAtRisk: 'ಅಪಾಯದಲ್ಲಿದೆ',
      statusIsolated: 'ಪ್ರತ್ಯೇಕಿಸಲಾಗಿದೆ',
      riskLow: 'ಕಡಿಮೆ',
      riskMedium: 'ಮಧ್ಯಮ',
      riskHigh: 'ಹೆಚ್ಚು',
    },
    login: {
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
      farmSummary: 'ರಮೇಶ್ ಡೈರಿ ಫಾರ್ಮ್ • ಕೆಂಗೇರಿ ಗ್ರಾಮಾಂತರ • 6 ಟ್ಯಾಗ್ ಜಾನುವಾರುಗಳು',
      doctorSummary: 'ಡಾ. ಎಸ್. ಕುಲಕರ್ಣಿ • ಸರ್ಕಾರಿ ಪಶುವೈದ್ಯಾಧಿಕಾರಿ • ಕೆಂಗೇರಿ',
      farmerHeading: 'ಫಾರ್ಮ್ ಪೋರ್ಟಲ್‌ಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ',
      farmerSubheading: 'ನಿಮ್ಮ ನೋಂದಾಯಿತ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು 4-ಅಂಕಿಯ ಪಿನ್ ನಮೂದಿಸಿ.',
      doctorHeading: 'ಪಶುವೈದ್ಯರ ಪೋರ್ಟಲ್ ಲಾಗಿನ್',
      doctorSubheading: 'ನಿಮ್ಮ ಪರವಾನಗಿ ಸಂಖ್ಯೆ / ಫೋನ್ ಮತ್ತು 4-ಅಂಕಿಯ ಪಿನ್ ನಮೂದಿಸಿ.',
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
    nav: {
      operations: 'ಕಾರ್ಯಾಚರಣೆಗಳು',
      vetCommand: 'ಪಶುವೈದ್ಯಕೀಯ ನಿಯಂತ್ರಣ',
      dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      symptomScanner: 'ರೋಗಲಕ್ಷಣ ಸ್ಕ್ಯಾನರ್',
      herdRegistry: 'ಜಾನುವಾರು ಪಟ್ಟಿ',
      vetTreatments: 'ವೈದ್ಯರು ಮತ್ತು ಚಿಕಿತ್ಸೆ',
      caseQueue: 'ಪ್ರಕರಣಗಳ ಪಟ್ಟಿ',
      farmsHerds: 'ಫಾರ್ಮ್‌ಗಳು ಮತ್ತು ಜಾನುವಾರು',
      prescriptionsVisits: 'ಔಷಧಿ ಮತ್ತು ಭೇಟಿಗಳು',
      outbreakAlerts: 'ರೋಗ ಎಚ್ಚರಿಕೆಗಳು',
      mobileHome: 'ಮುಖಪುಟ',
      mobileScan: 'ಸ್ಕ್ಯಾನ್',
      mobileHerd: 'ಜಾನುವಾರು',
      mobileVet: 'ವೈದ್ಯರು',
      mobileCases: 'ಪ್ರಕರಣ',
      mobileFarms: 'ಫಾರ್ಮ್',
      mobileVisits: 'ಭೇಟಿ',
      mobileAlerts: 'ಎಚ್ಚರಿಕೆ',
      switchFarmSignOut: 'ಫಾರ್ಮ್ ಬದಲಿಸಿ / ಸೈನ್ ಔಟ್',
      switchRoleSignOut: 'ಪಾತ್ರ ಬದಲಿಸಿ / ಸೈನ್ ಔಟ್',
      switchRoleShort: 'ಬದಲಿಸಿ',
      weatherLabel: '28°C • ಮಧ್ಯಮ ತೇವಾಂಶ',
      weatherLocation: 'ಕೆಂಗೇರಿ ಗ್ರಾಮಾಂತರ ಹವಾಮಾನ',
      lastSensorSync: 'ಕೊನೆಯ ಸೆನ್ಸರ್ ಸಿಂಕ್: 2 ನಿಮಿಷಗಳ ಹಿಂದೆ',
      vetPortalLabel: 'ವೈದ್ಯರ ಪೋರ್ಟಲ್',
    },
    dashboard: {
      overviewLabel: 'ಫಾರ್ಮ್ ಕಾರ್ಯಾಚರಣೆ ಸಾರಾಂಶ',
      greeting: 'ನಮಸ್ಕಾರ, ರಮೇಶ್',
      checkSickAnimal: 'ಅನಾರೋಗ್ಯ ಪಶು ಪರೀಕ್ಷೆ / ಸ್ಕ್ಯಾನರ್',
      outbreakAlertTitle: 'ಗ್ರಾಮೀಣ ರೋಗ ಎಚ್ಚರಿಕೆ:',
      outbreakAlertBody:
        '5 ಕಿ.ಮೀ ಒಳಗೆ ಚರ್ಮಗಂಟು ರೋಗ (Lumpy Skin) ವರದಿಯಾಗಿದೆ. ಪ್ರತ್ಯೇಕ ಕೊಟ್ಟಿಗೆಯನ್ನು ಪರದೆ ಹಾಕಿ ಮತ್ತು ಪ್ರತಿದಿನ ಜ್ವರ ಪರೀಕ್ಷಿಸಿ.',
      healthy: 'ಆರೋಗ್ಯಕರ',
      healthySub: 'ಸಾಮಾನ್ಯ ತಾಪಮಾನ ಮತ್ತು ಚಟುವಟಿಕೆ',
      atRisk: 'ಅಪಾಯದಲ್ಲಿದೆ',
      atRiskSub: 'ರೋಗಲಕ್ಷಣ ಪರೀಕ್ಷೆ ಅಗತ್ಯವಿದೆ',
      isolated: 'ಪ್ರತ್ಯೇಕಿಸಲಾಗಿದೆ',
      isolatedSub: 'ಪ್ರತ್ಯೇಕ ಕೊಟ್ಟಿಗೆಯಲ್ಲಿ ಇರಿಸಲಾಗಿದೆ',
      recentAlerts: 'ಇತ್ತೀಚಿನ ಸೆನ್ಸರ್ ಮತ್ತು ಆರೋಗ್ಯ ಎಚ್ಚರಿಕೆಗಳು',
      active: 'ಸಕ್ರಿಯ',
      openScanner: 'ಸ್ಕ್ಯಾನರ್ ತೆರೆಯಿರಿ →',
      quickOperations: 'ತ್ವರಿತ ಕ್ರಮಗಳು',
      herdDirectory: 'ಜಾನುವಾರು ಪಟ್ಟಿ',
      callGovtVet: 'ಸರ್ಕಾರಿ ವೈದ್ಯರಿಗೆ ಕರೆ ಮಾಡಿ',
      biosecurityNoteTitle: 'ಕೊಟ್ಟಿಗೆ ಜೈವಿಕ ಸುರಕ್ಷತೆ ಸೂಚನೆ',
      biosecurityNoteBody:
        'ಪ್ರತ್ಯೇಕ ಕೊಟ್ಟಿಗೆಯ ಪ್ರವೇಶದ್ವಾರದಲ್ಲಿ 4% ಸೋಡಿಯಂ ಕಾರ್ಬೋನೇಟ್ ಪಾದದ ಸ್ನಾನವನ್ನು ಇರಿಸಿ ಮತ್ತು ಡಾ. ಕುಲಕರ್ಣಿ ಭೇಟಿಯವರೆಗೆ ಸ್ಟಾಲ್ A-2 / B-1 ಹಸುಗಳನ್ನು ಕೊನೆಯಲ್ಲಿ ಹಾಲು ಕರೆಯಿರಿ.',
    },
    scan: {
      title: 'ರೋಗಲಕ್ಷಣ ಮತ್ತು ಫೋಟೋ ಸ್ಕ್ಯಾನ್',
      subtitle:
        'ಟ್ಯಾಗ್ ಮಾಡಿದ ಜಾನುವಾರನ್ನು ಆಯ್ಕೆಮಾಡಿ, ಫೋಟೋ ಲಗತ್ತಿಸಿ ಮತ್ತು ಸ್ಮಾರ್ಟ್ ಕಾಲರ್ ಮಾಪನಗಳನ್ನು ದಾಖಲಿಸಿ.',
      selectAnimal: '1. ಟ್ಯಾಗ್ ಮಾಡಿದ ಜಾನುವಾರು ಆಯ್ಕೆಮಾಡಿ',
      photoEvidenceBox: '2. ಫೋಟೋ ಸಾಕ್ಷ್ಯ ಪೆಟ್ಟಿಗೆ',
      chooseLocalFile: 'ಸ್ಥಳೀಯ ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ',
      observedSymptoms: '3. ಕಂಡುಬಂದ ರೋಗಲಕ್ಷಣಗಳು',
      selectedCount: 'ಆಯ್ಕೆಯಾಗಿದೆ',
      symptoms: {
        'High Fever': 'ತೀವ್ರ ಜ್ವರ',
        'Skin Lumps': 'ಚರ್ಮದ ಗಡ್ಡೆಗಳು',
        'Mouth Drool': 'ಬಾಯಲ್ಲಿ ಜೊಲ್ಲು',
        Limping: 'ಕುಂಟುವುದು',
        'Low Milk': 'ಹಾಲು ಕಡಿಮೆಯಾಗುವುದು',
        Coughing: 'ಕೆಮ್ಮು',
        'Udder Swelling': 'ಕೆಚ್ಚಲು ಬಾವು',
        'Nasal Discharge': 'ಮೂಗಿನಿಂದ ಸ್ರಾವ',
      },
      collarTelemetry: '4. ಸ್ಮಾರ್ಟ್ ಕಾಲರ್ ಟೆಲಿಮೆಟ್ರಿ',
      editableNote: 'ಪರೀಕ್ಷೆಗಾಗಿ ಬದಲಾಯಿಸಬಹುದು',
      bodyTemp: 'ದೇಹದ ತಾಪಮಾನ (°F)',
      activityDrop: 'ಚಟುವಟಿಕೆ ಇಳಿಕೆ (%)',
      runEarlyDiagnosis: 'ಮುಂಚಿತ ರೋಗನಿರ್ಣಯ ನಡೆಸಿ',
      runningTriage: 'ಪರೀಕ್ಷೆ ನಡೆಯುತ್ತಿದೆ...',
    },
    diagnosis: {
      quarantinePlanBanner: 'ಮುಂಚಿತ ಪತ್ತೆ ಮತ್ತು ಪ್ರತ್ಯೇಕತೆ ಯೋಜನೆ',
      contagionRiskSuffix: 'ಸೋಂಕು ಅಪಾಯ',
      suspectedCondition: 'ಶಂಕಿತ ರೋಗ',
      triageConfidence: 'ರೋಗನಿರ್ಣಯ ವಿಶ್ವಾಸಾರ್ಹತೆ',
      telemetryGauges: 'ಟೆಲಿಮೆಟ್ರಿ ಮಾಪಕಗಳು',
      reportedSymptoms: 'ವರದಿಯಾದ ರೋಗಲಕ್ಷಣಗಳು:',
      recommendedProtocol: 'ಶಿಫಾರಸು ಮಾಡಿದ ಪಶುವೈದ್ಯಕೀಯ ಕ್ರಮ',
      isolationChecklist: 'ತಕ್ಷಣದ ತಡೆಗಟ್ಟುವಿಕೆ ಮತ್ತು ಪ್ರತ್ಯೇಕತೆ ಪಟ್ಟಿ',
      markIsolated: 'ಜಾನುವಾರನ್ನು ಪ್ರತ್ಯೇಕಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ',
      markedIsolated: '✓ ಪ್ರತ್ಯೇಕ ಕೊಟ್ಟಿಗೆಗೆ ಸ್ಥಳಾಂತರಿಸಲಾಗಿದೆ',
      nearbyWarning: 'ಪಕ್ಕದ ಸ್ಟಾಲ್ ಸೋಂಕು ಎಚ್ಚರಿಕೆ',
      broadcastAlert: 'ಸ್ಥಳೀಯ ಫಾರ್ಮ್‌ಗಳಿಗೆ ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಿ',
      sendReportBookVet: 'ವರದಿ ಕಳುಹಿಸಿ ಮತ್ತು ವೈದ್ಯರನ್ನು ಬುಕ್ ಮಾಡಿ',
      copySummary: 'ಸಾರಾಂಶ ನಕಲಿಸಿ',
      printSheet: 'ಮುದ್ರಿಸಿ',
    },
    herd: {
      title: 'ಜಾನುವಾರು ಪಟ್ಟಿ',
      filterAll: 'ಎಲ್ಲಾ',
      filterHealthy: 'ಆರೋಗ್ಯಕರ',
      filterAtRisk: 'ಅಪಾಯದಲ್ಲಿದೆ',
      filterIsolated: 'ಪ್ರತ್ಯೇಕಿಸಲಾಗಿದೆ',
      searchPlaceholder: 'ಕಿವಿ ಟ್ಯಾಗ್ (ಉದಾ. 104, 112), ಹೆಸರು ಅಥವಾ ಸ್ಟಾಲ್ ಹುಡುಕಿ...',
      registerNewAnimal: '+ ಹೊಸ ಜಾನುವಾರು ನೋಂದಾಯಿಸಿ',
      colAnimal: 'ಜಾನುವಾರು',
      colSpecies: 'ತಳಿ / ಪ್ರಭೇದ',
      colStall: 'ಸ್ಟಾಲ್',
      colTemp: 'ತಾಪಮಾನ (101.5°F ಗೆ)',
      colActivity: 'ಚಟುವಟಿಕೆ',
      colStatus: 'ಸ್ಥಿತಿ',
      colAction: 'ಕ್ರಿಯೆ',
      profileBtn: 'ವಿವರ →',
      runNewScan: 'ಹೊಸ ಸ್ಕ್ಯಾನ್ ನಡೆಸಿ →',
      pastScanHistory: 'ಹಿಂದಿನ ಆರೋಗ್ಯ ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸ',
      updateStatus: 'ಆರೋಗ್ಯ / ಪ್ರತ್ಯೇಕತೆ ಸ್ಥಿತಿ ನವೀಕರಿಸಿ',
    },
    vet: {
      title: 'ಪಶುವೈದ್ಯ ಸಮಾಲೋಚನೆ ಮತ್ತು ಚಿಕಿತ್ಸೆ ಲಾಗ್',
      subtitle: 'ವೈದ್ಯರ ಭೇಟಿ, ಔಷಧಿ ಪ್ರಮಾಣ, ಕೊಟ್ಟಿಗೆ ಶುದ್ಧೀಕರಣ ಮತ್ತು ಲಸಿಕೆ ನಿರ್ವಹಿಸಿ.',
      assignedVetOfficer: 'ನಿಯೋಜಿತ ಪಶುವೈದ್ಯಾಧಿಕಾರಿ',
      onCall: 'ಲಭ್ಯವಿದ್ದಾರೆ',
      voiceCall: 'ಕರೆ ಮಾಡಿ (+91 98450-77112)',
      sendCaseSummary: 'ಪ್ರಕರಣ ಸಾರಾಂಶ ಕಳುಹಿಸಿ',
      tabActiveCases: 'ಸಕ್ರಿಯ ಪ್ರಕರಣಗಳು ಮತ್ತು ಚಿಕಿತ್ಸೆ',
      tabVaccinations: 'ಲಸಿಕೆ ವೇಳಾಪಟ್ಟಿ',
      checklistTitle: 'ಚಿಕಿತ್ಸೆ ಮತ್ತು ಶುದ್ಧೀಕರಣ ಪಟ್ಟಿ',
      addReminder: '+ ಜ್ಞಾಪನೆ ಸೇರಿಸಿ',
      completedLabel: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
      markVaccinated: 'ಲಸಿಕೆ ಹಾಕಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ',
      markedVaccinated: '✓ ಲಸಿಕೆ ಹಾಕಲಾಗಿದೆ',
      caseSummaryTitle: 'ಡಾ. ಎಸ್. ಕುಲಕರ್ಣಿ ಅವರಿಗೆ ಪ್ರಕರಣ ಸಾರಾಂಶ',
      confirmSendReport: 'ದೃಢೀಕರಿಸಿ ಮತ್ತು ವರದಿ ಕಳುಹಿಸಿ',
    },
    doctor: {
      queueLabel: 'ಪಶುವೈದ್ಯಕೀಯ ಟ್ರಯಾಜ್ ಪಟ್ಟಿ',
      title: 'ಡಾ. ಎಸ್. ಕುಲಕರ್ಣಿ — ಪ್ರಕರಣಗಳ ಪಟ್ಟಿ',
      subtitle: 'ರೈತರ ಸ್ಕ್ಯಾನ್ ವರದಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ರೋಗ ದೃಢೀಕರಿಸಿ ಮತ್ತು ಚಿಕಿತ್ಸೆ ಶಿಫಾರಸು ಕಳುಹಿಸಿ.',
      outbreakBoardBtn: 'ರೋಗ ಎಚ್ಚರಿಕೆ ಫಲಕ →',
      kpiHighRisk: 'ಹೆಚ್ಚಿನ ಅಪಾಯದ ಪ್ರಕರಣಗಳು',
      kpiPendingReviews: 'ಪರಿಶೀಲನೆ ಬಾಕಿ ಇದೆ',
      kpiScheduledVisits: 'ಇಂದಿನ ನಿಗದಿತ ಭೇಟಿಗಳು',
      kpiRecovered: 'ಚೇತರಿಸಿಕೊಂಡಿವೆ',
      allCases: 'ಎಲ್ಲಾ ಪ್ರಕರಣಗಳು',
      pendingReview: 'ಪರಿಶೀಲನೆ ಬಾಕಿ',
      searchPlaceholder: 'ಟ್ಯಾಗ್ #, ರೋಗ, ತಳಿ ಅಥವಾ ಫಾರ್ಮ್ ಹುಡುಕಿ...',
      reviewBtn: 'ಪರಿಶೀಲಿಸಿ →',
      caseReviewBanner: 'ಪ್ರಕರಣ ಪರಿಶೀಲನೆ ಮತ್ತು ಔಷಧಿ ಚೀಟಿ',
      farmerReportTitle: 'ರೈತರು ಸಲ್ಲಿಸಿದ ದೃಶ್ಯ ಮತ್ತು ಟೆಲಿಮೆಟ್ರಿ ವರದಿ',
      vetDecisionLabel: 'ಪಶುವೈದ್ಯಾಧಿಕಾರಿ ನಿರ್ಧಾರ',
      confirmOverrideLabel: 'ರೋಗನಿರ್ಣಯ ದೃಢೀಕರಿಸಿ ಅಥವಾ ಬದಲಿಸಿ',
      herdIsolationLabel: 'ಪ್ರತ್ಯೇಕತೆ ಸ್ಥಿತಿ',
      workflowStatusLabel: 'ಪ್ರಕರಣದ ಸ್ಥಿತಿ',
      visitTimeLabel: 'ನಿಗದಿತ ಫಾರ್ಮ್ ಭೇಟಿ ಸಮಯ',
      prescribedMedLabel: 'ಶಿಫಾರಸು ಮಾಡಿದ ಔಷಧಿ ಮತ್ತು ಪ್ರಮಾಣ',
      clinicalNotesLabel: 'ವೈದ್ಯಕೀಯ ಟಿಪ್ಪಣಿ ಮತ್ತು ಜೈವಿಕ ಸುರಕ್ಷತೆ ಸೂಚನೆಗಳು',
      confirmAndPushBtn: 'ರೋಗನಿರ್ಣಯ ದೃಢೀಕರಿಸಿ ಮತ್ತು ರೈತರಿಗೆ ಕಳುಹಿಸಿ',
      farmsTitle: 'ಫಾರ್ಮ್‌ಗಳು ಮತ್ತು ಜಾನುವಾರು',
      visitsTitle: 'ಔಷಧಿ ಚೀಟಿ ಮತ್ತು ಭೇಟಿಗಳು',
      alertsTitle: 'ರೋಗ ಹರಡುವಿಕೆ ಮತ್ತು ಗ್ರಾಮ ಎಚ್ಚರಿಕೆಗಳು',
      issueAlertBtn: 'ಹೊಸ ಗ್ರಾಮ ಎಚ್ಚರಿಕೆ ಪ್ರಕಟಿಸಿ',
      broadcastAdvisoryBtn: 'ಮುನ್ನೆಚ್ಚರಿಕೆ ಸೂಚನೆ ಪ್ರಸಾರ ಮಾಡಿ',
    },
  },
  hi: {
    common: {
      appName: 'पशुरक्षक',
      offlineReady: 'ऑफ़लाइन तैयार',
      synced: 'सिंक किया गया',
      cancel: 'रद्द करें',
      save: 'सहेजें',
      close: 'बंद करें',
      loading: 'लोड हो रहा है...',
      back: 'वापस',
      statusHealthy: 'स्वस्थ',
      statusAtRisk: 'जोखिम में',
      statusIsolated: 'अलग रखा गया',
      riskLow: 'कम',
      riskMedium: 'मध्यम',
      riskHigh: 'उच्च',
    },
    login: {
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
    nav: {
      operations: 'संचालन',
      vetCommand: 'पशु चिकित्सा केंद्र',
      dashboard: 'डैशबोर्ड',
      symptomScanner: 'लक्षण स्कैनर',
      herdRegistry: 'पशु रजिस्ट्री',
      vetTreatments: 'डॉक्टर और उपचार',
      caseQueue: 'केस कतार',
      farmsHerds: 'फार्म और पशुधन',
      prescriptionsVisits: 'नुस्खे और दौरे',
      outbreakAlerts: 'प्रकोप चेतावनी',
      mobileHome: 'होम',
      mobileScan: 'स्कैन',
      mobileHerd: 'पशुधन',
      mobileVet: 'डॉक्टर',
      mobileCases: 'केस',
      mobileFarms: 'फार्म',
      mobileVisits: 'दौरे',
      mobileAlerts: 'चेतावनी',
      switchFarmSignOut: 'फार्म बदलें / साइन आउट',
      switchRoleSignOut: 'भूमिका बदलें / साइन आउट',
      switchRoleShort: 'भूमिका बदलें',
      weatherLabel: '28°C • मध्यम आर्द्रता',
      weatherLocation: 'केंगेरी ग्रामीण मौसम',
      lastSensorSync: 'अंतिम सेंसर सिंक: 2 मिनट पहले',
      vetPortalLabel: 'चिकित्सक पोर्टल',
    },
    dashboard: {
      overviewLabel: 'फार्म संचालन सारांश',
      greeting: 'नमस्ते, रमेश',
      checkSickAnimal: 'बीमार पशु की जांच / लक्षण स्कैनर',
      outbreakAlertTitle: 'ग्राम प्रकोप चेतावनी:',
      outbreakAlertBody:
        '5 किमी के भीतर लम्पी स्किन रोग की सूचना मिली है। आइसोलेशन शेड पर जाली लगाएं और प्रतिदिन बुखार की जांच करें।',
      healthy: 'स्वस्थ',
      healthySub: 'सामान्य तापमान और गतिविधि',
      atRisk: 'जोखिम में',
      atRiskSub: 'लक्षण स्कैन और जांच आवश्यक',
      isolated: 'अलग रखा गया',
      isolatedSub: 'आइसोलेशन शेड में क्वारंटीन',
      recentAlerts: 'हालिया सेंसर और स्वास्थ्य चेतावनियां',
      active: 'सक्रिय',
      openScanner: 'स्कैनर खोलें →',
      quickOperations: 'त्वरित कार्य',
      herdDirectory: 'पशु रजिस्ट्री',
      callGovtVet: 'सरकारी डॉक्टर को कॉल करें',
      biosecurityNoteTitle: 'शेड जैव-सुरक्षा नोट',
      biosecurityNoteBody:
        'आइसोलेशन शेड के फुटबाथ में 4% सोडियम कार्बोनेट ताजा रखें और डॉ. कुलकर्णी की 4:30 PM जांच तक स्टॉल A-2 / B-1 के पशुओं का दूध सबसे अंत में निकालें।',
    },
    scan: {
      title: 'लक्षण और फोटो स्कैन',
      subtitle:
        'टैग किए गए पशु का चयन करें, फोटो संलग्न करें और त्वरित जांच के लिए स्मार्ट कॉलर डेटा दर्ज करें।',
      selectAnimal: '1. टैग किया गया पशु चुनें',
      photoEvidenceBox: '2. फोटो साक्ष्य बॉक्स',
      chooseLocalFile: 'स्थानीय फ़ाइल चुनें',
      observedSymptoms: '3. देखे गए लक्षण',
      selectedCount: 'चयनित',
      symptoms: {
        'High Fever': 'तेज़ बुखार',
        'Skin Lumps': 'त्वचा पर गांठें',
        'Mouth Drool': 'मुंह से लार',
        Limping: 'लंगड़ाना',
        'Low Milk': 'दूध में कमी',
        Coughing: 'खांसी',
        'Udder Swelling': 'थन में सूजन',
        'Nasal Discharge': 'नाक से स्राव',
      },
      collarTelemetry: '4. स्मार्ट कॉलर टेलीमेट्री',
      editableNote: 'परीक्षण के लिए संपादन योग्य',
      bodyTemp: 'शरीर का तापमान (°F)',
      activityDrop: 'गतिविधि में गिरावट (%)',
      runEarlyDiagnosis: 'प्रारंभिक निदान चलाएं',
      runningTriage: 'जांच चल रही है...',
    },
    diagnosis: {
      quarantinePlanBanner: 'प्रारंभिक पहचान और क्वारंटीन योजना',
      contagionRiskSuffix: 'संक्रमण जोखिम',
      suspectedCondition: 'संभावित रोग',
      triageConfidence: 'निदान विश्वास स्तर',
      telemetryGauges: 'टेलीमेट्री गेज',
      reportedSymptoms: 'दर्ज लक्षण:',
      recommendedProtocol: 'अनुशंसित पशु चिकित्सा प्रोटोकॉल',
      isolationChecklist: 'तत्काल रोकथाम और आइसोलेशन चेकलिस्ट',
      markIsolated: 'पशु को आइसोलेटेड चिह्नित करें',
      markedIsolated: '✓ पशु को आइसोलेशन शेड में स्थानांतरित किया गया',
      nearbyWarning: 'पास के स्टॉल संक्रमण चेतावनी',
      broadcastAlert: 'आसपास के फार्मों को अलर्ट भेजें',
      sendReportBookVet: 'रिपोर्ट भेजें और डॉक्टर बुक करें',
      copySummary: 'सारांश कॉपी करें',
      printSheet: 'प्रिंट करें',
    },
    herd: {
      title: 'पशु रजिस्ट्री',
      filterAll: 'सभी',
      filterHealthy: 'स्वस्थ',
      filterAtRisk: 'जोखिम में',
      filterIsolated: 'अलग रखा गया',
      searchPlaceholder: 'ईयर टैग (जैसे 104, 112), नाम या स्टॉल से खोजें...',
      registerNewAnimal: '+ नया पशु पंजीकृत करें',
      colAnimal: 'पशु',
      colSpecies: 'नस्ल / प्रजाति',
      colStall: 'स्टॉल',
      colTemp: 'तापमान (101.5°F से)',
      colActivity: 'गतिविधि',
      colStatus: 'स्थिति',
      colAction: 'कार्रवाई',
      profileBtn: 'प्रोफ़ाइल →',
      runNewScan: 'नया स्कैन चलाएं →',
      pastScanHistory: 'पिछला स्वास्थ्य स्कैन इतिहास',
      updateStatus: 'स्वास्थ्य / क्वारंटीन स्थिति अपडेट करें',
    },
    vet: {
      title: 'पशु चिकित्सक परामर्श और उपचार लॉग',
      subtitle: 'डॉक्टर के दौरे, दवा की खुराक, शेड की सफाई और टीकाकरण का समन्वय करें।',
      assignedVetOfficer: 'नियुक्त पशु चिकित्सा अधिकारी',
      onCall: 'कॉल पर उपलब्ध',
      voiceCall: 'वॉइस कॉल (+91 98450-77112)',
      sendCaseSummary: 'केस सारांश भेजें',
      tabActiveCases: 'सक्रिय मामले और उपचार',
      tabVaccinations: 'टीकाकरण अनुसूची',
      checklistTitle: 'उपचार और कीटाणुशोधन चेकलिस्ट',
      addReminder: '+ रिमाइंडर जोड़ें',
      completedLabel: 'पूर्ण',
      markVaccinated: 'टीकाकृत चिह्नित करें',
      markedVaccinated: '✓ टीकाकृत चिह्नित',
      caseSummaryTitle: 'डॉ. एस. कुलकर्णी के लिए केस सारांश',
      confirmSendReport: 'पुष्टि करें और रिपोर्ट भेजें',
    },
    doctor: {
      queueLabel: 'पशु चिकित्सा ट्राइएज कतार',
      title: 'डॉ. एस. कुलकर्णी — केस कतार',
      subtitle: 'फार्म से प्राप्त स्कैन की समीक्षा करें, निदान की पुष्टि करें और किसानों को उपचार नुस्खे भेजें।',
      outbreakBoardBtn: 'प्रकोप सलाहकार बोर्ड →',
      kpiHighRisk: 'उच्च जोखिम मामले',
      kpiPendingReviews: 'समीक्षा लंबित',
      kpiScheduledVisits: 'आज के निर्धारित दौरे',
      kpiRecovered: 'स्वस्थ / ठीक हुए',
      allCases: 'सभी मामले',
      pendingReview: 'समीक्षा लंबित',
      searchPlaceholder: 'टैग #, संभावित रोग, नस्ल या फार्म से खोजें...',
      reviewBtn: 'समीक्षा करें →',
      caseReviewBanner: 'केस समीक्षा एवं नुस्खा पत्र',
      farmerReportTitle: 'किसान द्वारा प्रस्तुत दृश्य एवं टेलीमेट्री रिपोर्ट',
      vetDecisionLabel: 'पशु चिकित्सा अधिकारी निर्णय',
      confirmOverrideLabel: 'निदान की पुष्टि करें या बदलें',
      herdIsolationLabel: 'पशु आइसोलेशन स्थिति',
      workflowStatusLabel: 'केस कार्यप्रवाह स्थिति',
      visitTimeLabel: 'निर्धारित फार्म दौरे का समय',
      prescribedMedLabel: 'निर्धारित दवा और खुराक (किसान के /vet पर सिंक)',
      clinicalNotesLabel: 'चिकित्सीय नोट्स एवं जैव-सुरक्षा निर्देश',
      confirmAndPushBtn: 'निदान की पुष्टि करें और किसान को भेजें',
      farmsTitle: 'फार्म और पशुधन',
      visitsTitle: 'नुस्खे और दौरे',
      alertsTitle: 'प्रकोप मानचित्र और ग्राम चेतावनियां',
      issueAlertBtn: 'नई ग्राम चेतावनी जारी करें',
      broadcastAdvisoryBtn: 'निवारक सलाह प्रसारित करें',
    },
  },
};

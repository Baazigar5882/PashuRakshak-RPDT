import { ContagionRisk, DiseaseEvaluationResult, evaluateAnimalHealth } from './diseaseEngine';

export type AnimalStatus = 'Healthy' | 'At Risk' | 'Isolated';

export interface FarmProfile {
  name: string;
  village: string;
  herdSize: number;
}

export interface Animal {
  tagNumber: string;
  name: string;
  species: string;
  breed: string;
  stall: string;
  status: AnimalStatus;
  tempF: number;
  activityDropPct: number;
  imagePath: string;
  lastCheckedAt: string;
}

export interface HealthScan {
  id: string;
  tagNumber: string;
  tempF: number;
  activityDropPct: number;
  symptoms: string[];
  imagePath: string;
  createdAt: string;
  result: DiseaseEvaluationResult;
}

export interface TreatmentTask {
  id: string;
  tagNumber: string;
  title: string;
  taskType: 'Treatment' | 'Vaccination' | 'Vet Visit' | 'Isolation Check';
  assignedVet: string;
  vetImagePath: string;
  dueDate: string;
  priority: ContagionRisk;
  isCompleted: boolean;
  notes?: string;
}

interface MockDatabase {
  farmProfile: FarmProfile;
  animals: Animal[];
  scans: HealthScan[];
  treatments: TreatmentTask[];
}

const globalForStore = globalThis as unknown as {
  __pashuRakshakStore?: MockDatabase;
};

function createInitialDatabase(): MockDatabase {
  const now = new Date();
  const hoursAgo = (h: number) =>
    new Date(now.getTime() - h * 60 * 60 * 1000).toISOString();

  const scan104Result = evaluateAnimalHealth({
    species: 'Holstein Cow',
    tempF: 104.2,
    activityDropPct: 38,
    symptoms: ['Skin Lumps', 'High Fever', 'Low Milk'],
  });

  const scan112Result = evaluateAnimalHealth({
    species: 'Murrah Buffalo',
    tempF: 102.9,
    activityDropPct: 26,
    symptoms: ['Coughing', 'Nasal Discharge'],
  });

  const scan108Result = evaluateAnimalHealth({
    species: 'Jersey Cow',
    tempF: 103.8,
    activityDropPct: 45,
    symptoms: ['Mouth Drool', 'Limping', 'High Fever'],
  });

  return {
    farmProfile: {
      name: 'Ramesh Dairy Farm',
      village: 'Kengeri Rural, Bengaluru',
      herdSize: 6,
    },
    animals: [
      {
        tagNumber: '101',
        name: 'Gauri',
        species: 'Cow',
        breed: 'Holstein Cow',
        stall: 'Stall A-1',
        status: 'Healthy',
        tempF: 101.4,
        activityDropPct: 4,
        imagePath: '/images/animals/tag-101.jpg',
        lastCheckedAt: hoursAgo(3),
      },
      {
        tagNumber: '102',
        name: 'Lakshmi',
        species: 'Cow',
        breed: 'Gir Cow',
        stall: 'Stall A-3',
        status: 'Healthy',
        tempF: 101.2,
        activityDropPct: 2,
        imagePath: '/images/animals/tag-102.jpg',
        lastCheckedAt: hoursAgo(4),
      },
      {
        tagNumber: '103',
        name: 'Kaveri',
        species: 'Buffalo',
        breed: 'Murrah Buffalo',
        stall: 'Stall B-2',
        status: 'Healthy',
        tempF: 101.0,
        activityDropPct: 5,
        imagePath: '/images/animals/tag-103.jpg',
        lastCheckedAt: hoursAgo(5),
      },
      {
        tagNumber: '104',
        name: 'Nandini',
        species: 'Cow',
        breed: 'Holstein Cow',
        stall: 'Stall A-2',
        status: 'At Risk',
        tempF: 104.2,
        activityDropPct: 38,
        imagePath: '/images/animals/tag-104.jpg',
        lastCheckedAt: hoursAgo(1),
      },
      {
        tagNumber: '108',
        name: 'Kamadhenu',
        species: 'Cow',
        breed: 'Jersey Cow',
        stall: 'Isolation Shed',
        status: 'Isolated',
        tempF: 103.8,
        activityDropPct: 45,
        imagePath: '/images/animals/tag-108.jpg',
        lastCheckedAt: hoursAgo(2),
      },
      {
        tagNumber: '112',
        name: 'Bhadra',
        species: 'Buffalo',
        breed: 'Murrah Buffalo',
        stall: 'Stall B-1',
        status: 'At Risk',
        tempF: 102.9,
        activityDropPct: 26,
        imagePath: '/images/animals/tag-112.jpg',
        lastCheckedAt: hoursAgo(2),
      },
    ],
    scans: [
      {
        id: 'scan-104-init',
        tagNumber: '104',
        tempF: 104.2,
        activityDropPct: 38,
        symptoms: ['Skin Lumps', 'High Fever', 'Low Milk'],
        imagePath: '/images/scans/scan-104.jpg',
        createdAt: hoursAgo(1),
        result: scan104Result,
      },
      {
        id: 'scan-112-init',
        tagNumber: '112',
        tempF: 102.9,
        activityDropPct: 26,
        symptoms: ['Coughing', 'Nasal Discharge'],
        imagePath: '/images/scans/scan-112.jpg',
        createdAt: hoursAgo(2),
        result: scan112Result,
      },
      {
        id: 'scan-108-init',
        tagNumber: '108',
        tempF: 103.8,
        activityDropPct: 45,
        symptoms: ['Mouth Drool', 'Limping', 'High Fever'],
        imagePath: '/images/scans/scan-108.jpg',
        createdAt: hoursAgo(6),
        result: scan108Result,
      },
    ],
    treatments: [
      {
        id: 'trt-104-1',
        tagNumber: '104',
        title: 'LSD Isolation & Antipyretic Therapy',
        taskType: 'Treatment',
        assignedVet: 'Dr. S. Kulkarni',
        vetImagePath: '/images/vets/dr-kulkarni.jpg',
        dueDate: new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString(),
        priority: 'HIGH',
        isCompleted: false,
        notes: 'Verify skin nodule progression and apply vector repellent.',
      },
      {
        id: 'trt-108-1',
        tagNumber: '108',
        title: 'FMD Oral & Hoof Antiseptic Dressing',
        taskType: 'Isolation Check',
        assignedVet: 'Dr. S. Kulkarni',
        vetImagePath: '/images/vets/dr-kulkarni.jpg',
        dueDate: new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString(),
        priority: 'HIGH',
        isCompleted: false,
        notes: 'Maintain footbath concentration at Isolation Shed entry.',
      },
      {
        id: 'trt-112-1',
        tagNumber: '112',
        title: 'BRD Respiratory Auscultation & Follow-up',
        taskType: 'Vet Visit',
        assignedVet: 'Dr. S. Kulkarni',
        vetImagePath: '/images/vets/dr-kulkarni.jpg',
        dueDate: new Date(now.getTime() + 12 * 60 * 60 * 1000).toISOString(),
        priority: 'MEDIUM',
        isCompleted: false,
        notes: 'Check lung sounds and nasal discharge severity.',
      },
      {
        id: 'trt-101-1',
        tagNumber: '101',
        title: 'Ring Vaccination — Lumpy Skin Disease Booster',
        taskType: 'Vaccination',
        assignedVet: 'Dr. S. Kulkarni',
        vetImagePath: '/images/vets/dr-kulkarni.jpg',
        dueDate: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
        priority: 'LOW',
        isCompleted: true,
        notes: 'Completed preventive booster for Stall A-1.',
      },
    ],
  };
}

export function getStore(): MockDatabase {
  if (!globalForStore.__pashuRakshakStore) {
    globalForStore.__pashuRakshakStore = createInitialDatabase();
  }
  return globalForStore.__pashuRakshakStore;
}

export function getHerdSummary() {
  const store = getStore();
  const total = store.animals.length;
  const healthy = store.animals.filter((a) => a.status === 'Healthy').length;
  const atRisk = store.animals.filter((a) => a.status === 'At Risk').length;
  const isolated = store.animals.filter((a) => a.status === 'Isolated').length;

  return {
    total,
    healthy,
    atRisk,
    isolated,
  };
}

import { NextRequest, NextResponse } from 'next/server';
import { evaluateAnimalHealth } from '@/lib/diseaseEngine';
import { getHerdSummary, getStore, HealthScan, TreatmentTask } from '@/lib/mockStore';

interface ScanRequestBody {
  tagNumber: string;
  tempF: number;
  activityDropPct: number;
  symptoms: string[];
  imagePath?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<ScanRequestBody>;

    if (
      !body.tagNumber ||
      typeof body.tempF !== 'number' ||
      typeof body.activityDropPct !== 'number' ||
      !Array.isArray(body.symptoms)
    ) {
      return NextResponse.json(
        {
          error:
            'tagNumber (string), tempF (number), activityDropPct (number), and symptoms (string[]) are required.',
        },
        { status: 400 }
      );
    }

    const cleanTag = String(body.tagNumber).trim().replace(/^#/, '');
    const store = getStore();
    const animal = store.animals.find((a) => a.tagNumber === cleanTag);

    if (!animal) {
      return NextResponse.json(
        { error: `Animal with Tag #${cleanTag} not found.` },
        { status: 404 }
      );
    }

    const result = evaluateAnimalHealth({
      species: animal.breed || animal.species,
      tempF: body.tempF,
      activityDropPct: body.activityDropPct,
      symptoms: body.symptoms,
    });

    const scanId = `scan-${cleanTag}-${Date.now()}`;
    const createdAt = new Date().toISOString();

    const savedScan: HealthScan = {
      id: scanId,
      tagNumber: cleanTag,
      tempF: body.tempF,
      activityDropPct: body.activityDropPct,
      symptoms: body.symptoms,
      imagePath: body.imagePath?.trim() || `/images/scans/scan-${cleanTag}.jpg`,
      createdAt,
      result,
      assignedVet: 'Dr. S. Kulkarni',
      visitStatus: 'Pending Review',
    };

    store.scans.unshift(savedScan);

    // Update animal vitals and escalate status if contagion risk is MEDIUM or HIGH
    animal.tempF = body.tempF;
    animal.activityDropPct = body.activityDropPct;
    animal.lastCheckedAt = createdAt;

    if (
      (result.contagionRisk === 'MEDIUM' || result.contagionRisk === 'HIGH') &&
      animal.status !== 'Isolated'
    ) {
      animal.status = 'At Risk';
    }

    let createdTask: TreatmentTask | null = null;
    if (result.contagionRisk === 'MEDIUM' || result.contagionRisk === 'HIGH') {
      createdTask = {
        id: `trt-${cleanTag}-${Date.now()}`,
        tagNumber: cleanTag,
        title: `${result.suspectedDisease} — Triage & Isolation Protocol`,
        taskType: result.contagionRisk === 'HIGH' ? 'Isolation Check' : 'Treatment',
        assignedVet: 'Dr. S. Kulkarni',
        vetImagePath: '/images/vets/dr-kulkarni.jpg',
        dueDate: new Date(
          Date.now() + (result.contagionRisk === 'HIGH' ? 2 : 6) * 60 * 60 * 1000
        ).toISOString(),
        priority: result.contagionRisk,
        isCompleted: false,
        notes: result.recommendedTreatment,
      };
      store.treatments.unshift(createdTask);
    }

    return NextResponse.json(
      {
        scanId,
        scan: savedScan,
        result,
        animal,
        createdTask,
        summary: getHerdSummary(),
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }
}

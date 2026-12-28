import { NextRequest, NextResponse } from 'next/server';
import { ContagionRisk } from '@/lib/diseaseEngine';
import { AnimalStatus, getStore, TreatmentTask, VisitStatus } from '@/lib/mockStore';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const cleanId = decodeURIComponent(id).trim();
  const store = getStore();

  const scan = store.scans.find((s) => s.id === cleanId);
  if (!scan) {
    return NextResponse.json(
      { error: `Case ${cleanId} not found.` },
      { status: 404 }
    );
  }

  const animal =
    store.animals.find((a) => a.tagNumber === scan.tagNumber) ?? null;

  const nearbyAnimals = animal
    ? store.animals.filter(
        (a) =>
          a.tagNumber !== animal.tagNumber &&
          a.status !== 'Isolated' &&
          (a.stall.split('-')[0] === animal.stall.split('-')[0] ||
            a.stall !== 'Isolation Shed')
      )
    : [];

  const relatedTreatments = store.treatments.filter(
    (t) => t.tagNumber === scan.tagNumber
  );

  return NextResponse.json({
    caseItem: {
      ...scan,
      farmName: store.farmProfile.name,
      village: store.farmProfile.village,
      animal,
    },
    nearbyAnimals,
    relatedTreatments,
  });
}

interface DoctorPatchBody {
  confirmedDisease?: string;
  doctorNotes?: string;
  prescribedMedicine?: string;
  visitTime?: string;
  visitStatus?: VisitStatus;
  animalStatus?: AnimalStatus;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const cleanId = decodeURIComponent(id).trim();
    const store = getStore();

    const scan = store.scans.find((s) => s.id === cleanId);
    if (!scan) {
      return NextResponse.json(
        { error: `Case ${cleanId} not found.` },
        { status: 404 }
      );
    }

    const body = (await request.json()) as DoctorPatchBody;
    const animal =
      store.animals.find((a) => a.tagNumber === scan.tagNumber) ?? null;

    if (body.confirmedDisease !== undefined && body.confirmedDisease.trim()) {
      const diseaseName = body.confirmedDisease.trim();
      scan.confirmedDisease = diseaseName;
      scan.result.suspectedDisease = diseaseName;

      if (diseaseName === 'Cleared / Healthy') {
        scan.result.contagionRisk = 'LOW';
      } else if (
        diseaseName.includes('Lumpy Skin') ||
        diseaseName.includes('Foot-and-Mouth')
      ) {
        scan.result.contagionRisk = 'HIGH';
      } else if (
        diseaseName.includes('Mastitis') ||
        diseaseName.includes('BRD')
      ) {
        scan.result.contagionRisk = 'MEDIUM';
      } else if (diseaseName.includes('Heat Stress')) {
        scan.result.contagionRisk = 'LOW';
      }
    }

    if (body.doctorNotes !== undefined) {
      scan.doctorNotes = body.doctorNotes.trim();
    }
    if (body.prescribedMedicine !== undefined) {
      scan.prescribedMedicine = body.prescribedMedicine.trim();
    }
    if (body.visitTime !== undefined) {
      scan.visitTime = body.visitTime.trim();
    }

    const validVisitStatuses: VisitStatus[] = [
      'Pending Review',
      'Visit Scheduled',
      'Confirmed & Treated',
    ];
    if (body.visitStatus && validVisitStatuses.includes(body.visitStatus)) {
      scan.visitStatus = body.visitStatus;
    } else {
      scan.visitStatus = 'Confirmed & Treated';
    }

    scan.assignedVet = 'Dr. S. Kulkarni';

    // Update animal status in herd store
    if (animal) {
      const validAnimalStatuses: AnimalStatus[] = [
        'Healthy',
        'At Risk',
        'Isolated',
      ];
      if (
        body.animalStatus &&
        validAnimalStatuses.includes(body.animalStatus)
      ) {
        animal.status = body.animalStatus;
        if (body.animalStatus === 'Isolated') {
          animal.stall = 'Isolation Shed';
        }
      } else if (scan.confirmedDisease === 'Cleared / Healthy') {
        animal.status = 'Healthy';
      } else if (scan.result.contagionRisk === 'HIGH') {
        animal.status = 'Isolated';
        animal.stall = 'Isolation Shed';
      } else if (scan.result.contagionRisk === 'MEDIUM') {
        if (animal.status !== 'Isolated') {
          animal.status = 'At Risk';
        }
      }
      animal.lastCheckedAt = new Date().toISOString();
    }

    // Automatically create or update corresponding treatment task on Farmer's /vet screen
    const existingTask = store.treatments.find(
      (t) => t.tagNumber === scan.tagNumber && !t.isCompleted
    );

    const priority: ContagionRisk = scan.result.contagionRisk;
    const diseaseTitle =
      scan.confirmedDisease || scan.result.suspectedDisease;
    const taskTitle = scan.prescribedMedicine
      ? `${diseaseTitle} — Rx: ${scan.prescribedMedicine}`
      : `${diseaseTitle} — Vet Confirmed Protocol`;

    const combinedNotes = [
      scan.doctorNotes ? `Dr. Kulkarni: ${scan.doctorNotes}` : '',
      scan.visitTime ? `Visit: ${scan.visitTime}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    let syncedTask: TreatmentTask;
    if (existingTask) {
      existingTask.title = taskTitle;
      existingTask.priority = priority;
      existingTask.assignedVet = 'Dr. S. Kulkarni';
      existingTask.prescribedMedicine = scan.prescribedMedicine;
      existingTask.visitTime = scan.visitTime;
      existingTask.notes = combinedNotes || existingTask.notes;
      if (scan.confirmedDisease === 'Cleared / Healthy') {
        existingTask.isCompleted = true;
      }
      syncedTask = existingTask;
    } else {
      syncedTask = {
        id: `trt-doc-${scan.tagNumber}-${Date.now()}`,
        tagNumber: scan.tagNumber,
        title: taskTitle,
        taskType: scan.visitTime ? 'Vet Visit' : 'Treatment',
        assignedVet: 'Dr. S. Kulkarni',
        vetImagePath: '/images/vets/dr-kulkarni.jpg',
        dueDate: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
        priority,
        isCompleted: scan.confirmedDisease === 'Cleared / Healthy',
        notes: combinedNotes || scan.result.recommendedTreatment,
        prescribedMedicine: scan.prescribedMedicine,
        visitTime: scan.visitTime,
      };
      store.treatments.unshift(syncedTask);
    }

    return NextResponse.json({
      caseItem: {
        ...scan,
        farmName: store.farmProfile.name,
        village: store.farmProfile.village,
        animal,
      },
      syncedTask,
    });
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }
}

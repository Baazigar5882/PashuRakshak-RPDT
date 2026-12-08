import { NextRequest, NextResponse } from 'next/server';
import { ContagionRisk } from '@/lib/diseaseEngine';
import { getStore, TreatmentTask } from '@/lib/mockStore';

export async function GET(request: NextRequest) {
  const store = getStore();
  const tagParam = request.nextUrl.searchParams.get('tagNumber');

  const treatments = tagParam
    ? store.treatments.filter(
        (t) => t.tagNumber === tagParam.trim().replace(/^#/, '')
      )
    : store.treatments;

  return NextResponse.json({
    treatments,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      tagNumber?: string;
      title?: string;
      taskType?: TreatmentTask['taskType'];
      assignedVet?: string;
      dueDate?: string;
      priority?: ContagionRisk;
      notes?: string;
    };

    if (!body.tagNumber || !body.title) {
      return NextResponse.json(
        { error: 'tagNumber and title are required.' },
        { status: 400 }
      );
    }

    const cleanTag = String(body.tagNumber).trim().replace(/^#/, '');
    const store = getStore();

    const validTypes: TreatmentTask['taskType'][] = [
      'Treatment',
      'Vaccination',
      'Vet Visit',
      'Isolation Check',
    ];
    const resolvedType: TreatmentTask['taskType'] =
      body.taskType && validTypes.includes(body.taskType)
        ? body.taskType
        : 'Vet Visit';

    const validPriorities: ContagionRisk[] = ['LOW', 'MEDIUM', 'HIGH'];
    const resolvedPriority: ContagionRisk =
      body.priority && validPriorities.includes(body.priority)
        ? body.priority
        : 'MEDIUM';

    const newTask: TreatmentTask = {
      id: `trt-${cleanTag}-${Date.now()}`,
      tagNumber: cleanTag,
      title: body.title.trim(),
      taskType: resolvedType,
      assignedVet: body.assignedVet?.trim() || 'Dr. S. Kulkarni',
      vetImagePath: '/images/vets/dr-kulkarni.jpg',
      dueDate:
        body.dueDate || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      priority: resolvedPriority,
      isCompleted: false,
      notes: body.notes?.trim(),
    };

    store.treatments.unshift(newTask);

    return NextResponse.json({ treatment: newTask }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      id?: string;
      isCompleted?: boolean;
    };

    if (!body.id) {
      return NextResponse.json(
        { error: 'Task id is required.' },
        { status: 400 }
      );
    }

    const store = getStore();
    const task = store.treatments.find((t) => t.id === body.id);

    if (!task) {
      return NextResponse.json(
        { error: `Treatment task ${body.id} not found.` },
        { status: 404 }
      );
    }

    task.isCompleted =
      typeof body.isCompleted === 'boolean' ? body.isCompleted : !task.isCompleted;

    return NextResponse.json({ treatment: task });
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }
}

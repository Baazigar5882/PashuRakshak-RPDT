import { NextRequest, NextResponse } from 'next/server';
import { AnimalStatus, getHerdSummary, getStore } from '@/lib/mockStore';

interface RouteContext {
  params: Promise<{ tag: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { tag } = await context.params;
  const cleanTag = decodeURIComponent(tag).trim().replace(/^#/, '');
  const store = getStore();

  const animal = store.animals.find((a) => a.tagNumber === cleanTag);
  if (!animal) {
    return NextResponse.json(
      { error: `Animal with Tag #${cleanTag} not found.` },
      { status: 404 }
    );
  }

  const scans = store.scans.filter((s) => s.tagNumber === cleanTag);
  const treatments = store.treatments.filter((t) => t.tagNumber === cleanTag);

  return NextResponse.json({
    animal,
    scans,
    treatments,
  });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { tag } = await context.params;
    const cleanTag = decodeURIComponent(tag).trim().replace(/^#/, '');
    const store = getStore();

    const animal = store.animals.find((a) => a.tagNumber === cleanTag);
    if (!animal) {
      return NextResponse.json(
        { error: `Animal with Tag #${cleanTag} not found.` },
        { status: 404 }
      );
    }

    const body = (await request.json()) as {
      status?: AnimalStatus;
      stall?: string;
      tempF?: number;
      activityDropPct?: number;
    };

    const validStatuses: AnimalStatus[] = ['Healthy', 'At Risk', 'Isolated'];
    if (body.status !== undefined) {
      if (!validStatuses.includes(body.status)) {
        return NextResponse.json(
          { error: 'status must be Healthy, At Risk, or Isolated.' },
          { status: 400 }
        );
      }
      animal.status = body.status;
      if (body.status === 'Isolated' && !body.stall) {
        animal.stall = 'Isolation Shed';
      }
    }

    if (body.stall !== undefined && body.stall.trim().length > 0) {
      animal.stall = body.stall.trim();
    }
    if (typeof body.tempF === 'number' && !Number.isNaN(body.tempF)) {
      animal.tempF = body.tempF;
    }
    if (
      typeof body.activityDropPct === 'number' &&
      !Number.isNaN(body.activityDropPct)
    ) {
      animal.activityDropPct = body.activityDropPct;
    }

    animal.lastCheckedAt = new Date().toISOString();

    return NextResponse.json({
      animal,
      summary: getHerdSummary(),
    });
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { Animal, AnimalStatus, getHerdSummary, getStore } from '@/lib/mockStore';

export async function GET() {
  const store = getStore();
  return NextResponse.json({
    farmProfile: store.farmProfile,
    summary: getHerdSummary(),
    animals: store.animals,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      tagNumber,
      name,
      species,
      breed,
      stall,
      status = 'Healthy',
      tempF = 101.2,
      activityDropPct = 0,
      imagePath,
    } = body as Partial<Animal>;

    if (!tagNumber || !species || !stall) {
      return NextResponse.json(
        { error: 'tagNumber, species, and stall are required.' },
        { status: 400 }
      );
    }

    const cleanTag = String(tagNumber).trim().replace(/^#/, '');
    const store = getStore();

    if (store.animals.some((a) => a.tagNumber === cleanTag)) {
      return NextResponse.json(
        { error: `Animal with Tag #${cleanTag} already exists.` },
        { status: 409 }
      );
    }

    const validStatuses: AnimalStatus[] = ['Healthy', 'At Risk', 'Isolated'];
    const resolvedStatus: AnimalStatus = validStatuses.includes(status as AnimalStatus)
      ? (status as AnimalStatus)
      : 'Healthy';

    const newAnimal: Animal = {
      tagNumber: cleanTag,
      name: name?.trim() || `Tag #${cleanTag}`,
      species: species.trim(),
      breed: breed?.trim() || species.trim(),
      stall: stall.trim(),
      status: resolvedStatus,
      tempF: Number(tempF),
      activityDropPct: Number(activityDropPct),
      imagePath: imagePath?.trim() || `/images/animals/tag-${cleanTag}.jpg`,
      lastCheckedAt: new Date().toISOString(),
    };

    store.animals.push(newAnimal);
    store.farmProfile.herdSize = store.animals.length;

    return NextResponse.json(
      {
        animal: newAnimal,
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

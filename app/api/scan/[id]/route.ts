import { NextRequest, NextResponse } from 'next/server';
import { getStore } from '@/lib/mockStore';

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
      { error: `Scan ${cleanId} not found.` },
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

  return NextResponse.json({
    scan,
    animal,
    nearbyAnimals,
  });
}

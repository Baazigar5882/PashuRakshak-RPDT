import { NextRequest, NextResponse } from 'next/server';
import { ContagionRisk } from '@/lib/diseaseEngine';
import { getStore, RegionalAlert } from '@/lib/mockStore';

export async function GET() {
  const store = getStore();
  return NextResponse.json({
    alerts: store.regionalAlerts,
    farmProfile: store.farmProfile,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<RegionalAlert>;

    if (!body.title || !body.disease || !body.advisory) {
      return NextResponse.json(
        { error: 'title, disease, and advisory are required.' },
        { status: 400 }
      );
    }

    const validSeverities: ContagionRisk[] = ['LOW', 'MEDIUM', 'HIGH'];
    const severity: ContagionRisk =
      body.severity && validSeverities.includes(body.severity)
        ? body.severity
        : 'HIGH';

    const newAlert: RegionalAlert = {
      id: `alert-${Date.now()}`,
      title: body.title.trim(),
      disease: body.disease.trim(),
      radiusKm: Number(body.radiusKm) || 5,
      severity,
      affectedVillages:
        body.affectedVillages?.trim() || 'Kengeri Rural & Surrounding 5 km',
      advisory: body.advisory.trim(),
      issuedBy: 'Dr. S. Kulkarni (Govt. Vet Officer)',
      issuedAt: new Date().toISOString(),
    };

    const store = getStore();
    store.regionalAlerts.unshift(newAlert);

    return NextResponse.json({ alert: newAlert }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }
}

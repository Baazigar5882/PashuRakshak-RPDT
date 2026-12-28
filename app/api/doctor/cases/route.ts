import { NextResponse } from 'next/server';
import { getHerdSummary, getStore } from '@/lib/mockStore';

export async function GET() {
  const store = getStore();
  const herdSummary = getHerdSummary();

  const cases = store.scans.map((scan) => {
    const animal =
      store.animals.find((a) => a.tagNumber === scan.tagNumber) ?? null;
    return {
      ...scan,
      farmName: store.farmProfile.name,
      village: store.farmProfile.village,
      animal,
    };
  });

  const highRiskCount = cases.filter(
    (c) => c.result.contagionRisk === 'HIGH' && c.animal?.status !== 'Healthy'
  ).length;

  const pendingReviewsCount = cases.filter(
    (c) => c.visitStatus === 'Pending Review'
  ).length;

  const scheduledVisitsTodayCount = cases.filter(
    (c) => c.visitStatus === 'Visit Scheduled'
  ).length;

  const recoveredCount = store.animals.filter(
    (a) => a.status === 'Healthy'
  ).length;

  return NextResponse.json({
    kpis: {
      highRiskCount,
      pendingReviewsCount,
      scheduledVisitsTodayCount,
      recoveredCount,
    },
    farmProfile: store.farmProfile,
    herdSummary,
    cases,
    animals: store.animals,
    treatments: store.treatments,
    regionalAlerts: store.regionalAlerts,
  });
}

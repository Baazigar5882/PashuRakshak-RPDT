export type ContagionRisk = 'LOW' | 'MEDIUM' | 'HIGH';

export interface DiseaseEvaluationInput {
  species: string;
  tempF: number;
  activityDropPct: number;
  symptoms: string[];
}

export interface DiseaseEvaluationResult {
  suspectedDisease: string;
  confidencePct: number;
  contagionRisk: ContagionRisk;
  summary: string;
  isolationSteps: string[];
  exposedWarning: string;
  recommendedTreatment: string;
}

interface ConditionCandidate {
  id: string;
  name: string;
  score: number;
  contagionRisk: ContagionRisk;
  buildResult: (input: DiseaseEvaluationInput, confidencePct: number) => DiseaseEvaluationResult;
}

const INFECTIOUS_LESION_SYMPTOMS = new Set([
  'skin lumps',
  'mouth drool',
  'limping',
  'udder swelling',
  'coughing',
  'nasal discharge',
]);

function normalizeSymptoms(symptoms: string[]): Set<string> {
  return new Set(
    symptoms
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length > 0)
  );
}

function clampConfidence(score: number): number {
  return Math.max(25, Math.min(98, Math.round(score)));
}

/**
 * Rule-based veterinary triage engine scoring livestock vitals and symptoms
 * against 5 common conditions: LSD, FMD, Bovine Mastitis, BRD, and Heat Stress.
 */
export function evaluateAnimalHealth(
  input: DiseaseEvaluationInput
): DiseaseEvaluationResult {
  const normalized = normalizeSymptoms(input.symptoms);
  const has = (symptom: string) => normalized.has(symptom.toLowerCase());
  const speciesLabel = input.species || 'Livestock';

  const hasInfectiousLesions = Array.from(normalized).some((s) =>
    INFECTIOUS_LESION_SYMPTOMS.has(s)
  );

  // Baseline healthy check when vitals are normal and no symptoms are reported
  if (
    input.tempF < 102.0 &&
    input.activityDropPct < 15 &&
    normalized.size === 0
  ) {
    return {
      suspectedDisease: 'Healthy / Normal Baseline',
      confidencePct: 92,
      contagionRisk: 'LOW',
      summary: `${speciesLabel} vitals (${input.tempF.toFixed(1)}°F, ${input.activityDropPct}% activity drop) are within normal range with no clinical symptoms reported.`,
      isolationSteps: [
        'No isolation required; continue routine herd monitoring.',
        'Maintain standard clean water and balanced feed schedule.',
      ],
      exposedWarning: 'No herd exposure risk detected.',
      recommendedTreatment:
        'Continue preventive vaccination schedule and daily temperature checks.',
    };
  }

  // 1. Lumpy Skin Disease (LSD)
  let lsdScore = 0;
  if (has('Skin Lumps')) lsdScore += 45;
  if (has('High Fever')) lsdScore += 20;
  if (has('Low Milk')) lsdScore += 15;
  if (input.tempF >= 103.5) lsdScore += 20;

  // 2. Foot-and-Mouth Disease (FMD)
  let fmdScore = 0;
  if (has('Mouth Drool')) fmdScore += 35;
  if (has('Limping')) fmdScore += 35;
  if (has('High Fever')) fmdScore += 15;
  if (has('Low Milk')) fmdScore += 15;
  if (input.tempF >= 103.0 && (has('Mouth Drool') || has('Limping'))) {
    fmdScore += 10;
  }

  // 3. Bovine Mastitis
  let mastitisScore = 0;
  if (has('Udder Swelling')) mastitisScore += 50;
  if (has('Low Milk')) mastitisScore += 30;
  if (has('High Fever')) mastitisScore += 20;
  if (input.tempF >= 102.5 && has('Udder Swelling')) {
    mastitisScore += 10;
  }

  // 4. Bovine Respiratory Disease (BRD)
  let brdScore = 0;
  if (has('Coughing')) brdScore += 30;
  if (has('Nasal Discharge')) brdScore += 30;
  if (has('High Fever')) brdScore += 20;
  if (input.activityDropPct >= 25) brdScore += 20;

  // 5. Heat Stress / Mild Dehydration (elevated temp without infectious lesions)
  let heatStressScore = 0;
  if (!hasInfectiousLesions) {
    if (input.tempF >= 102.0) heatStressScore += 40;
    if (input.tempF >= 103.0) heatStressScore += 15;
    if (has('High Fever')) heatStressScore += 15;
    if (has('Low Milk')) heatStressScore += 10;
    if (input.activityDropPct >= 15) heatStressScore += 15;
  }

  const candidates: ConditionCandidate[] = [
    {
      id: 'lsd',
      name: 'Lumpy Skin Disease (LSD)',
      score: lsdScore,
      contagionRisk: 'HIGH',
      buildResult: (inp, confidencePct) => ({
        suspectedDisease: 'Lumpy Skin Disease (LSD)',
        confidencePct,
        contagionRisk: 'HIGH',
        summary: `High suspicion of Lumpy Skin Disease in ${inp.species} (${inp.tempF.toFixed(1)}°F, ${inp.activityDropPct}% activity drop) based on nodular skin presentation and febrile response.`,
        isolationSteps: [
          'Move animal immediately to a screened, vector-proof Isolation Shed.',
          'Apply insect/tick repellent around shed perimeter to block biting flies and mosquitoes.',
          'Restrict shared milking equipment, buckets, and handler footwear.',
        ],
        exposedWarning:
          'Adjacent stall animals are at HIGH vector-borne transmission risk. Inspect neighboring cattle for early skin nodules and fever.',
        recommendedTreatment:
          'Administer veterinary-prescribed antipyretics, broad-spectrum secondary-infection antibiotics, topical antiseptic wound spray, and ring-vaccinate unaffected herd.',
      }),
    },
    {
      id: 'fmd',
      name: 'Foot-and-Mouth Disease (FMD)',
      score: fmdScore,
      contagionRisk: 'HIGH',
      buildResult: (inp, confidencePct) => ({
        suspectedDisease: 'Foot-and-Mouth Disease (FMD)',
        confidencePct,
        contagionRisk: 'HIGH',
        summary: `Strong indicators of Foot-and-Mouth Disease in ${inp.species} (${inp.tempF.toFixed(1)}°F) with oral/hoof involvement and sharp drop in activity (${inp.activityDropPct}%).`,
        isolationSteps: [
          'Quarantine animal immediately in an isolated stall with separate air/drainage.',
          'Place 4% sodium carbonate or citric acid footbaths at shed entry and exit.',
          'Halt all animal movement, milk pooling, and external farm visitors.',
        ],
        exposedWarning:
          'CRITICAL: FMD spreads rapidly via aerosols and fomites. All herd mates in the same shed require immediate temperature screening.',
        recommendedTreatment:
          'Provide soft feed, oral antiseptic mouthwashes (potassium permanganate), hoof dressing, anti-inflammatory support, and notify local veterinary officer.',
      }),
    },
    {
      id: 'mastitis',
      name: 'Bovine Mastitis',
      score: mastitisScore,
      contagionRisk: 'MEDIUM',
      buildResult: (inp, confidencePct) => ({
        suspectedDisease: 'Bovine Mastitis',
        confidencePct,
        contagionRisk: 'MEDIUM',
        summary: `Clinical signs point to Bovine Mastitis in ${inp.species} (${inp.tempF.toFixed(1)}°F) with udder inflammation and reduced milk yield.`,
        isolationSteps: [
          'Milk the affected animal last using dedicated, sanitized teat cups.',
          'Discard milk from infected quarters safely away from calf feeding.',
          'Keep bedding dry, clean, and freshly limed.',
        ],
        exposedWarning:
          'MEDIUM risk of contagious spread during milking. Sanitize milking cluster and handler gloves between animals.',
        recommendedTreatment:
          'Perform California Mastitis Test (CMT), administer intramammary antibiotic infusion as prescribed by vet, and apply warm/cold udder compress.',
      }),
    },
    {
      id: 'brd',
      name: 'Bovine Respiratory Disease (BRD)',
      score: brdScore,
      contagionRisk: brdScore >= 80 ? 'HIGH' : 'MEDIUM',
      buildResult: (inp, confidencePct) => ({
        suspectedDisease: 'Bovine Respiratory Disease (BRD)',
        confidencePct,
        contagionRisk: brdScore >= 80 ? 'HIGH' : 'MEDIUM',
        summary: `Respiratory distress pattern detected in ${inp.species} (${inp.tempF.toFixed(1)}°F, ${inp.activityDropPct}% activity drop) with upper/lower airway symptoms.`,
        isolationSteps: [
          'Separate animal into a well-ventilated, draft-free recovery pen.',
          'Avoid crowding and minimize dust or ammonia buildup in stalls.',
          'Monitor respiratory rate and rectal temperature every 6 hours.',
        ],
        exposedWarning:
          'Moderate aerosol transmission risk to neighboring stalls. Check herd mates for nasal discharge or coughing.',
        recommendedTreatment:
          'Veterinary auscultation required; administer prescribed respiratory antibiotic therapy, NSAIDs for fever, and electrolyte hydration.',
      }),
    },
    {
      id: 'heat_stress',
      name: 'Heat Stress / Mild Dehydration',
      score: heatStressScore,
      contagionRisk: 'LOW',
      buildResult: (inp, confidencePct) => ({
        suspectedDisease: 'Heat Stress / Mild Dehydration',
        confidencePct,
        contagionRisk: 'LOW',
        summary: `Elevated body temperature (${inp.tempF.toFixed(1)}°F) and ${inp.activityDropPct}% activity drop without infectious lesions suggest Heat Stress or mild dehydration.`,
        isolationSteps: [
          'Move animal to shaded, well-ventilated area with active fan/mist cooling.',
          'Provide immediate access to cool, clean drinking water.',
          'Re-check temperature in 4 hours to rule out emerging infection.',
        ],
        exposedWarning:
          'LOW contagion risk (non-infectious), though environmental heat may affect other lactating animals in the same shed.',
        recommendedTreatment:
          'Administer oral electrolytes and mineral mixture, mist body with cool water, and shift feeding to cooler hours.',
      }),
    },
  ];

  candidates.sort((a, b) => b.score - a.score);
  const top = candidates[0];

  if (top.score === 0) {
    return candidates[4].buildResult(input, 45);
  }

  return top.buildResult(input, clampConfidence(top.score));
}

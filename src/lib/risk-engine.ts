import { Asset, RiskAssessment, RiskFactor, RiskLevel } from '@/types';

export function calculateAssetRisk(asset: Partial<Asset>, maintenanceOverdueDays = 0, incidentCount = 0): RiskAssessment {
  const factors: RiskFactor[] = [];
  let score = 0;

  // 1. Condition factor (Max 35 pts)
  const condition = asset.condition || 'GOOD';
  if (condition === 'CRITICAL') {
    factors.push({
      factor: 'Critical Physical Condition',
      impact: 'CRITICAL',
      scoreContribution: 35,
      details: 'Severe structural or operational distress detected during latest field inspection.',
      recommendation: 'Immediate emergency rehabilitation or temporary suspension of service required.'
    });
    score += 35;
  } else if (condition === 'POOR') {
    factors.push({
      factor: 'Deteriorated Condition (Poor)',
      impact: 'HIGH',
      scoreContribution: 25,
      details: 'Multiple wear indicators, surface degradation, or telemetry anomalies.',
      recommendation: 'Issue high-priority work order for preventative maintenance or component overhaul.'
    });
    score += 25;
  } else if (condition === 'FAIR') {
    factors.push({
      factor: 'Moderate Wear & Tear (Fair)',
      impact: 'MEDIUM',
      scoreContribution: 12,
      details: 'Standard service degradation within tolerable operating margins.',
      recommendation: 'Maintain regular scheduled quarterly surveillance.'
    });
    score += 12;
  } else {
    factors.push({
      factor: 'Sound Structural Integrity (Good/Excellent)',
      impact: 'LOW',
      scoreContribution: 2,
      details: 'Asset operates within original design specifications.',
      recommendation: 'Continue standard routine monitoring.'
    });
    score += 2;
  }

  // 2. Criticality factor (Max 25 pts)
  const criticality = asset.criticality || 'MEDIUM';
  if (criticality === 'CRITICAL') {
    factors.push({
      factor: 'High Strategic Criticality',
      impact: 'CRITICAL',
      scoreContribution: 25,
      details: 'Vital public infrastructure corridor; failure causes widespread civil or economic disruption.',
      recommendation: 'Enforce redundant safeguards and zero-latency approval workflows.'
    });
    score += 25;
  } else if (criticality === 'HIGH') {
    factors.push({
      factor: 'Primary Arterial Criticality',
      impact: 'HIGH',
      scoreContribution: 18,
      details: 'Heavy daily public throughput or essential utility service.',
      recommendation: 'Priority triage in departmental maintenance queues.'
    });
    score += 18;
  } else if (criticality === 'MEDIUM') {
    factors.push({
      factor: 'Standard Regional Criticality',
      impact: 'MEDIUM',
      scoreContribution: 10,
      details: 'Alternative bypass routes or backup feeder systems available.',
      recommendation: 'Standard SLA applies for issue resolution.'
    });
    score += 10;
  } else {
    factors.push({
      factor: 'Low Criticality Feeder',
      impact: 'LOW',
      scoreContribution: 4,
      details: 'Localized utility or feeder asset with minimal ripple effects.',
      recommendation: 'Batch with routine geographic maintenance runs.'
    });
    score += 4;
  }

  // 3. Asset Age & Warranty (Max 20 pts)
  const installYear = asset.installationDate ? new Date(asset.installationDate).getFullYear() : 2020;
  const currentYear = 2026;
  const ageYears = Math.max(0, currentYear - installYear);

  if (ageYears > 15) {
    factors.push({
      factor: `Advanced Operational Age (${ageYears} Years)`,
      impact: 'HIGH',
      scoreContribution: 20,
      details: `Asset has been in continuous service for ${ageYears} years, approaching design life threshold.`,
      recommendation: 'Perform non-destructive structural test and evaluate life extension/reconstruction plan.'
    });
    score += 20;
  } else if (ageYears > 8) {
    factors.push({
      factor: `Mid-Life Operating Phase (${ageYears} Years)`,
      impact: 'MEDIUM',
      scoreContribution: 10,
      details: `In mid-service life. Component wear requires regular preventative maintenance.`,
      recommendation: 'Verify waterproofing, joint seals, and wear parts.'
    });
    score += 10;
  } else {
    factors.push({
      factor: `Modern Commissioning Age (${ageYears} Years)`,
      impact: 'LOW',
      scoreContribution: 3,
      details: 'Asset constructed under modern engineering specifications.',
      recommendation: 'Ensure contractor defect liability clauses are enforced.'
    });
    score += 3;
  }

  // 4. Overdue Maintenance / Inspection (Max 20 pts)
  if (maintenanceOverdueDays > 60) {
    factors.push({
      factor: `Severe Maintenance Backlog (${maintenanceOverdueDays} days overdue)`,
      impact: 'CRITICAL',
      scoreContribution: 20,
      details: 'Mandatory surveillance interval exceeded by over 2 months.',
      recommendation: 'Assign field engineer immediately for expedited site inspection.'
    });
    score += 20;
  } else if (maintenanceOverdueDays > 0) {
    factors.push({
      factor: `Overdue Inspection (${maintenanceOverdueDays} days)`,
      impact: 'MEDIUM',
      scoreContribution: 10,
      details: 'Surveillance check scheduled date has passed.',
      recommendation: 'Reschedule within next 7 operational days.'
    });
    score += 10;
  }

  // Determine Level
  let overallRisk: RiskLevel = 'LOW';
  if (score >= 70) overallRisk = 'CRITICAL';
  else if (score >= 48) overallRisk = 'HIGH';
  else if (score >= 25) overallRisk = 'MEDIUM';
  else overallRisk = 'LOW';

  return {
    entityId: asset.id || 'unknown',
    entityType: 'ASSET',
    overallRisk,
    totalScore: Math.min(100, score),
    factors,
    lastAssessedAt: new Date().toISOString(),
    assessedBy: 'Rule-Based Algorithmic Risk Engine v1.2'
  };
}

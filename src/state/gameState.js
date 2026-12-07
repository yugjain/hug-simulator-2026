import { COPY } from '../content/copy.js';

const STORAGE_KEY = 'hug_sim_2026_records_v2';

export function createInitialTelemetry() {
  return {
    startedAt: Date.now(),
    attemptsByModule: { 1: 0, 2: 0, 3: 0 },
    failuresByModule: { 1: 0, 2: 0, 3: 0 },
    completedModules: { 1: false, 2: false, 3: false },
    backTapCount: 0,
    spaceViolations: 0,
    wrestlingIncidents: 0,
    exitErrors: 0
  };
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/**
 * Compute fictional QA technique metrics focused strictly on Yug's mechanics.
 */
export function computeFinalAssessment(telemetry) {
  const totalFailures = Object.values(telemetry.failuresByModule).reduce((a, b) => a + b, 0);

  const warmth = clamp(Math.round(92 - telemetry.backTapCount * 10 - telemetry.exitErrors * 6 - totalFailures * 3), 25, 100);
  const coordination = clamp(Math.round(94 - telemetry.wrestlingIncidents * 14 - telemetry.failuresByModule[2] * 6), 25, 100);
  const awareness = clamp(Math.round(94 - telemetry.spaceViolations * 14 - telemetry.exitErrors * 8 - telemetry.failuresByModule[1] * 5), 25, 100);
  const awkwardness = clamp(Math.round(6 + totalFailures * 12 + telemetry.backTapCount * 16), 0, 100);

  const finalScore = clamp(
    Math.round((warmth * 0.28) + (coordination * 0.26) + (awareness * 0.26) + ((100 - awkwardness) * 0.20)),
    15,
    100
  );

  let commentary = '';
  if (telemetry.backTapCount === 0 && totalFailures === 0) {
    commentary = 'Zero back-tapping incidents recorded. Subject refrained from treating an embrace like a Q3 vendor handoff. Independent field verification with Bakti recommended.';
  } else if (telemetry.backTapCount > 0) {
    commentary = `Detected ${telemetry.backTapCount} involuntary back-tap event(s). Corporate handshake muscle memory remains persistent under pressure, though final restraint passed.`;
  } else if (totalFailures <= 2) {
    commentary = 'Minor calibration stumbles observed during training, but final protocol execution passed QA thresholds without corporate synergy.';
  } else {
    commentary = 'Subject required multiple firmware resets to avoid wrestling postures and premature steps, yet ultimately achieved provisional compliance.';
  }

  return {
    warmth,
    coordination,
    awareness,
    awkwardness,
    backTapCount: telemetry.backTapCount,
    totalFailures,
    finalScore,
    commentary
  };
}

export function evaluateAchievements(telemetry) {
  const unlocked = [];
  if (telemetry.completedModules[1] && telemetry.failuresByModule[1] === 0) {
    unlocked.push('personal-space-engineer');
  }
  if (telemetry.completedModules[2] && telemetry.failuresByModule[2] === 0) {
    unlocked.push('arm-placement-specialist');
  }
  if (telemetry.completedModules[3]) {
    unlocked.push('corporate-survivor');
    unlocked.push('hugging-without-incident');
  }
  if (telemetry.completedModules[3] && telemetry.backTapCount === 0) {
    unlocked.push('back-tap-free');
  }
  return unlocked;
}

export function generateCertificateId(score, seed = Date.now()) {
  const code = String(Math.abs(seed) % 900 + 100);
  return `YIS-HUG-2026-${score}-${code}`;
}

export function loadPersistedRecords() {
  if (typeof localStorage === 'undefined') {
    return { bestScore: 0, runsCompleted: 0, unlockedIds: [], lastCertId: null };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { bestScore: 0, runsCompleted: 0, unlockedIds: [], lastCertId: null };
    const parsed = JSON.parse(raw);
    return {
      bestScore: Number(parsed.bestScore) || 0,
      runsCompleted: Number(parsed.runsCompleted) || 0,
      unlockedIds: Array.isArray(parsed.unlockedIds) ? parsed.unlockedIds : [],
      lastCertId: parsed.lastCertId || null
    };
  } catch {
    return { bestScore: 0, runsCompleted: 0, unlockedIds: [], lastCertId: null };
  }
}

export function saveRunRecord(assessment, unlockedIds, certId) {
  const current = loadPersistedRecords();
  const mergedBadges = Array.from(new Set([...current.unlockedIds, ...unlockedIds]));
  const updated = {
    bestScore: Math.max(current.bestScore, assessment.finalScore),
    runsCompleted: current.runsCompleted + 1,
    unlockedIds: mergedBadges,
    lastCertId: certId
  };
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  }
  return updated;
}

export function getAchievementDetails(ids) {
  return COPY.achievements.map((a) => ({
    ...a,
    unlocked: ids.includes(a.id)
  }));
}

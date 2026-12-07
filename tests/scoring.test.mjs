import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeFinalAssessment,
  createInitialTelemetry,
  evaluateAchievements,
  generateCertificateId
} from '../src/state/gameState.js';

test('perfect 3-module run yields high score and all 5 achievements', () => {
  const t = createInitialTelemetry();
  t.completedModules = { 1: true, 2: true, 3: true };

  const assessment = computeFinalAssessment(t);
  assert.equal(assessment.backTapCount, 0);
  assert.ok(assessment.finalScore >= 90);
  assert.ok(assessment.awkwardness <= 10);

  const badges = evaluateAchievements(t);
  assert.deepEqual(badges, [
    'personal-space-engineer',
    'arm-placement-specialist',
    'corporate-survivor',
    'hugging-without-incident',
    'back-tap-free'
  ]);
});

test('back-tapping and failures reduce score and lock Back-Tap Free', () => {
  const t = createInitialTelemetry();
  t.completedModules = { 1: true, 2: true, 3: true };
  t.failuresByModule = { 1: 1, 2: 1, 3: 1 };
  t.backTapCount = 1;
  t.spaceViolations = 1;
  t.wrestlingIncidents = 1;

  const assessment = computeFinalAssessment(t);
  assert.equal(assessment.backTapCount, 1);
  assert.ok(assessment.awkwardness >= 50);
  assert.ok(assessment.finalScore < 80);

  const badges = evaluateAchievements(t);
  assert.ok(!badges.includes('back-tap-free'));
  assert.ok(!badges.includes('personal-space-engineer'));
  assert.ok(!badges.includes('arm-placement-specialist'));
  assert.ok(badges.includes('corporate-survivor'));
  assert.ok(badges.includes('hugging-without-incident'));
});

test('certificate ID follows YIS-HUG-2026 format', () => {
  const id = generateCertificateId(94, 456);
  assert.match(id, /^YIS-HUG-2026-94-\d{3}$/);
});

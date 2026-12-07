import { SvgStage } from './art/svgStage.js';
import { synth } from './audio/synth.js';
import { COPY } from './content/copy.js';
import { Module1Approach } from './levels/module1Approach.js';
import { Module2Arms } from './levels/module2Arms.js';
import { Module3RestraintExit } from './levels/module3RestraintExit.js';
import {
  computeFinalAssessment,
  createInitialTelemetry,
  evaluateAchievements,
  generateCertificateId,
  saveRunRecord
} from './state/gameState.js';
import {
  clearScreenOverlay,
  renderChangelogHtml,
  showCompletionScreen,
  showLoadingScreen,
  showRecordsScreen,
  showTitleScreen
} from './ui/screens.js';

const svgEl = document.getElementById('sim-stage');
const stage = new SvgStage(svgEl);

const moduleView = document.getElementById('module-view');
const modKicker = document.getElementById('mod-kicker');
const modTitle = document.getElementById('mod-title');
const modProgressFill = document.getElementById('mod-progress-fill');
const vfStatus = document.getElementById('vf-status');

const assessmentCard = document.getElementById('assessment-card');
const assessInstruction = document.getElementById('assess-instruction');
const assessReadout = document.getElementById('assess-readout');
const assessFeedback = document.getElementById('assess-feedback');
const actionRow = document.getElementById('action-row');

const screenOverlay = document.getElementById('screen-overlay');
const btnMute = document.getElementById('btn-mute');
const btnPatchNotes = document.getElementById('btn-patch-notes');
const patchModal = document.getElementById('patch-modal');
const patchModalBody = document.getElementById('patch-modal-body');
const btnClosePatch = document.getElementById('btn-close-patch');

const toastEl = document.getElementById('achievement-toast');
const toastNameEl = document.getElementById('toast-name');

let telemetry = createInitialTelemetry();
let activeModule = null;
let activeIndex = 0; // 0..2
let toastQueue = [];
let toastTimer = 0;
let unlockedThisRun = new Set();
let keyBindings = {};

function updateMuteButton() {
  const muted = synth.isMuted();
  btnMute.setAttribute('aria-pressed', String(muted));
  btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
}

function openPatchModal() {
  synth.unlock();
  synth.blip();
  patchModalBody.innerHTML = renderChangelogHtml();
  patchModal.classList.remove('hidden');
}

function closePatchModal() {
  synth.blip();
  patchModal.classList.add('hidden');
}

btnMute.addEventListener('click', () => {
  synth.toggleMute();
  updateMuteButton();
});
btnPatchNotes.addEventListener('click', openPatchModal);
btnClosePatch.addEventListener('click', closePatchModal);
patchModal.addEventListener('click', (e) => {
  if (e.target === patchModal) closePatchModal();
});

function maybeUnlockBadge(id) {
  if (unlockedThisRun.has(id)) return;
  unlockedThisRun.add(id);
  const meta = COPY.achievements.find((a) => a.id === id);
  if (meta) {
    synth.achievement();
    toastQueue.push(meta.name);
  }
}

function renderActiveModule() {
  if (!activeModule) return;
  const vm = activeModule.getViewModel();

  vfStatus.textContent = vm.vfStatus;
  vfStatus.classList.toggle('alert', Boolean(vm.vfAlert));
  stage.render(vm.stageState);

  assessReadout.innerHTML = vm.readoutHtml;

  assessmentCard.classList.remove('pass', 'fail');
  if (vm.status === 'pass') {
    assessmentCard.classList.add('pass');
    assessFeedback.textContent = vm.feedback;
    assessFeedback.className = 'assess-feedback pass';
    assessFeedback.classList.remove('hidden');
  } else if (vm.status === 'fail') {
    assessmentCard.classList.add('fail');
    assessFeedback.textContent = vm.feedback;
    assessFeedback.className = 'assess-feedback fail';
    assessFeedback.classList.remove('hidden');
  } else {
    assessFeedback.classList.add('hidden');
  }

  keyBindings = {};
  actionRow.innerHTML = '';

  if (vm.status === 'fail') {
    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'btn-alert';
    retryBtn.innerHTML = `<span>Try Again</span><span class="btn-sub">Space / Enter</span>`;
    const doRetry = () => {
      synth.unlock();
      synth.blip();
      launchModule(activeIndex);
    };
    retryBtn.addEventListener('click', doRetry);
    keyBindings.Space = doRetry;
    keyBindings.Enter = doRetry;
    actionRow.appendChild(retryBtn);
    return;
  }

  if (vm.status === 'pass') {
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn-primary';
    const isFinal = activeIndex === 2;
    nextBtn.innerHTML = `<span>${isFinal ? 'View Final Assessment' : 'Next Module'}</span><span class="btn-sub">Space / Enter</span>`;
    const doNext = () => {
      synth.unlock();
      synth.blip();
      if (isFinal) {
        finishRun();
      } else {
        startModuleWithLoader(activeIndex + 1);
      }
    };
    nextBtn.addEventListener('click', doNext);
    keyBindings.Space = doNext;
    keyBindings.Enter = doNext;
    actionRow.appendChild(nextBtn);
    return;
  }

  for (const act of vm.actions) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = `act-${act.id}`;
    btn.className = act.kind === 'primary' ? 'btn-primary' : act.kind === 'trap' ? 'btn-trap' : 'btn-secondary';
    btn.innerHTML = `<span>${act.label}</span><span class="btn-sub">${act.sub}</span>`;
    const trigger = () => {
      synth.unlock();
      activeModule.handleAction(act.id);
    };
    btn.addEventListener('click', trigger);
    if (act.key) keyBindings[act.key] = trigger;
    actionRow.appendChild(btn);
  }
}

function goTitle() {
  activeModule = null;
  moduleView.classList.add('hidden');
  keyBindings = {};

  showTitleScreen(screenOverlay, {
    onBegin: () => {
      synth.unlock();
      synth.blip();
      telemetry = createInitialTelemetry();
      unlockedThisRun = new Set();
      startModuleWithLoader(0);
    },
    onOpenPatch: openPatchModal,
    onOpenRecords: () => {
      synth.unlock();
      synth.blip();
      showRecordsScreen(screenOverlay, { onBack: goTitle });
    }
  });
}

function startModuleWithLoader(idx) {
  activeModule = null;
  moduleView.classList.add('hidden');
  const msg = COPY.loadingMessages[idx % COPY.loadingMessages.length];
  showLoadingScreen(screenOverlay, msg, () => {
    launchModule(idx);
  });
}

function launchModule(idx) {
  clearScreenOverlay(screenOverlay);
  activeIndex = idx;
  const modNum = idx + 1;
  telemetry.attemptsByModule[modNum] += 1;

  const meta = COPY.modules[idx];
  modKicker.textContent = meta.code;
  modTitle.textContent = meta.title;
  modProgressFill.style.width = `${Math.round((modNum / 3) * 100)}%`;
  assessInstruction.textContent = meta.instruction;
  moduleView.classList.remove('hidden');

  const callbacks = {
    synth,
    onRefresh: renderActiveModule,
    onPass: () => {
      telemetry.completedModules[modNum] = true;
      if (modNum === 1 && telemetry.failuresByModule[1] === 0) maybeUnlockBadge('personal-space-engineer');
      if (modNum === 2 && telemetry.failuresByModule[2] === 0) maybeUnlockBadge('arm-placement-specialist');
      if (modNum === 3) {
        maybeUnlockBadge('corporate-survivor');
        maybeUnlockBadge('hugging-without-incident');
        if (telemetry.backTapCount === 0) maybeUnlockBadge('back-tap-free');
      }
      renderActiveModule();
    },
    onFail: (reason = {}) => {
      telemetry.failuresByModule[modNum] += 1;
      if (reason.corporateTap) telemetry.backTapCount += 1;
      if (reason.spaceViolation) telemetry.spaceViolations += 1;
      if (reason.wrestling) telemetry.wrestlingIncidents += 1;
      if (reason.exitError) telemetry.exitErrors += 1;
      renderActiveModule();
    }
  };

  const Classes = [Module1Approach, Module2Arms, Module3RestraintExit];
  activeModule = new Classes[idx](callbacks);
  renderActiveModule();
}

function finishRun() {
  activeModule = null;
  moduleView.classList.add('hidden');
  keyBindings = {};

  const assessment = computeFinalAssessment(telemetry);
  const unlockedIds = evaluateAchievements(telemetry);
  const certId = generateCertificateId(assessment.finalScore);
  saveRunRecord(assessment, unlockedIds, certId);
  synth.fanfare();

  showCompletionScreen(screenOverlay, assessment, unlockedIds, certId, {
    onReplay: () => {
      synth.blip();
      telemetry = createInitialTelemetry();
      unlockedThisRun = new Set();
      startModuleWithLoader(0);
    }
  });
}

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const fn = keyBindings[e.code];
  if (fn) {
    e.preventDefault();
    fn();
  }
});

let lastTs = performance.now();
function loop(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;

  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) toastEl.classList.add('hidden');
  } else if (toastQueue.length > 0) {
    toastNameEl.textContent = toastQueue.shift();
    toastEl.classList.remove('hidden');
    toastTimer = 2.6;
  }

  if (activeModule) {
    activeModule.update(dt);
  }

  requestAnimationFrame(loop);
}

updateMuteButton();
goTitle();
requestAnimationFrame(loop);

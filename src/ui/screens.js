import { getHeroIllustrationSvg } from '../art/svgStage.js';
import { COPY } from '../content/copy.js';
import { getAchievementDetails, loadPersistedRecords } from '../state/gameState.js';
import { downloadCertificatePng, renderCertificateDataUrl } from './certificate.js';

export function renderChangelogHtml() {
  const v11 = COPY.changelog.v11.map((item) => `<li>${item}</li>`).join('');
  const v10 = COPY.changelog.v10.map((item) => `<li>${item}</li>`).join('');
  const issues = COPY.changelog.issues
    .map(
      (iss) => `
      <div class="issue-card">
        <div class="issue-id">${iss.id}</div>
        <div class="issue-desc">${iss.title}</div>
        <div style="font-size:12px; color:var(--text-sage); margin-top:2px;">${iss.status}</div>
      </div>`
    )
    .join('');

  return `
    <div class="changelog-block">
      <div class="patch-ver">Version 1.1</div>
      <ul class="patch-items">${v11}</ul>
    </div>
    <div class="changelog-block">
      <div class="patch-ver" style="color: var(--text-sage);">Version 1.0</div>
      <ul class="patch-items" style="color: var(--text-sage);">${v10}</ul>
    </div>
    <div class="changelog-block">
      <div class="patch-ver">Version 1.2</div>
      <div style="color: var(--text-ivory);">${COPY.changelog.v12}</div>
    </div>
    <div>
      <div class="patch-ver" style="margin-bottom:8px;">Issue Tracker</div>
      <div class="issue-grid">${issues}</div>
    </div>
  `;
}

export function showTitleScreen(container, handlers) {
  const records = loadPersistedRecords();
  const rowsHtml = COPY.dossier
    .map(
      (r) => `
      <div class="profile-row ${r.divided ? 'divided' : ''}">
        <span class="profile-key">${r.key}</span>
        <span class="profile-val ${r.tone}">${r.value}</span>
      </div>`
    )
    .join('');

  container.classList.remove('empty');
  container.innerHTML = `
    <div class="screen-inner">
      <div class="hero-header">
        <h1 class="hero-title">${COPY.title}</h1>
        <p class="hero-subtitle">${COPY.subtitle}</p>
      </div>

      <div class="hero-visual">
        ${getHeroIllustrationSvg()}
      </div>

      <div class="profile-card">
        <div class="card-kicker">PLAYER PROFILE</div>
        ${rowsHtml}
      </div>

      <p class="feedback-caption">${COPY.subtext}</p>

      <div class="action-stack">
        <button type="button" id="btn-begin" class="btn-primary">Begin Training</button>
        <div class="action-row">
          <button type="button" id="btn-open-patch" class="btn-secondary">View Known Issues</button>
          <button type="button" id="btn-open-records" class="btn-secondary">
            Records${records.bestScore ? ` (${records.bestScore})` : ''}
          </button>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#btn-begin').addEventListener('click', handlers.onBegin);
  container.querySelector('#btn-open-patch').addEventListener('click', handlers.onOpenPatch);
  container.querySelector('#btn-open-records').addEventListener('click', handlers.onOpenRecords);
}

export function showRecordsScreen(container, handlers) {
  const records = loadPersistedRecords();
  const badges = getAchievementDetails(records.unlockedIds);

  container.classList.remove('empty');
  container.innerHTML = `
    <div class="screen-inner">
      <div class="hero-header">
        <h2 class="hero-title" style="font-size:22px;">Local QA Telemetry</h2>
        <p class="hero-subtitle" style="font-size:12px;">Persisted Session History</p>
      </div>

      <div class="metrics-grid">
        <div class="metric-tile">
          <span class="metric-k">Best Score</span>
          <span class="metric-v tabular">${records.bestScore}</span>
        </div>
        <div class="metric-tile">
          <span class="metric-k">Runs</span>
          <span class="metric-v tabular">${records.runsCompleted}</span>
        </div>
      </div>

      <div class="profile-card">
        <div class="card-kicker">ACHIEVEMENTS</div>
        <div class="badge-pills">
          ${badges
            .map(
              (b) => `<span class="badge-pill ${b.unlocked ? '' : 'locked'}">${b.name}</span>`
            )
            .join('')}
        </div>
      </div>

      <div class="action-stack">
        <button type="button" id="btn-records-back" class="btn-secondary">Back</button>
      </div>
    </div>
  `;

  container.querySelector('#btn-records-back').addEventListener('click', handlers.onBack);
}

export function showLoadingScreen(container, message, onDone) {
  container.classList.remove('empty');
  container.innerHTML = `
    <div class="loading-center">
      <div class="status-badge">Preparing Simulation</div>
      <div class="progress-track"><div class="progress-fill" id="load-fill"></div></div>
      <div class="loading-text">${message}</div>
    </div>
  `;
  const fill = container.querySelector('#load-fill');
  requestAnimationFrame(() => {
    if (fill) fill.style.width = '100%';
  });
  setTimeout(onDone, 780);
}

export function showCompletionScreen(container, assessment, unlockedIds, certId, handlers) {
  const certUrl = renderCertificateDataUrl(assessment, certId);
  const badges = getAchievementDetails(unlockedIds);
  let activeTab = 'assessment';

  const render = () => {
    const isCert = activeTab === 'certificate';
    container.classList.remove('empty');
    container.innerHTML = `
      <div class="screen-inner">
        <div class="segmented-tabs" role="tablist">
          <button type="button" id="tab-assess" class="seg-btn ${!isCert ? 'active' : ''}" role="tab" aria-selected="${!isCert}">
            Assessment (${assessment.finalScore})
          </button>
          <button type="button" id="tab-cert" class="seg-btn ${isCert ? 'active' : ''}" role="tab" aria-selected="${isCert}">
            Certificate
          </button>
        </div>

        ${
          !isCert
            ? `
          <div class="metrics-grid">
            <div class="metric-tile"><span class="metric-k">Warmth</span><span class="metric-v tabular">${assessment.warmth}</span></div>
            <div class="metric-tile"><span class="metric-k">Coordination</span><span class="metric-v tabular">${assessment.coordination}</span></div>
            <div class="metric-tile"><span class="metric-k">Awareness</span><span class="metric-v tabular">${assessment.awareness}</span></div>
            <div class="metric-tile"><span class="metric-k">Awkwardness</span><span class="metric-v tabular">${assessment.awkwardness}</span></div>
            <div class="metric-tile wide">
              <span class="metric-k">Back-Tap Count</span>
              <span class="metric-v tabular" style="color:${assessment.backTapCount === 0 ? 'var(--accent-sage)' : 'var(--accent-alert)'};">
                ${assessment.backTapCount}
              </span>
            </div>
          </div>

          <div class="commentary-panel">${assessment.commentary}</div>

          <div class="badge-pills">
            ${badges
              .map(
                (b) => `<span class="badge-pill ${b.unlocked ? '' : 'locked'}">${b.name}</span>`
              )
              .join('')}
          </div>

          <div class="action-stack">
            <button type="button" id="btn-go-cert" class="btn-primary">View Official Certificate</button>
          </div>
          `
            : `
          <div class="cert-frame">
            <img src="${certUrl}" alt="Certified Hug Practitioner Certificate for Yug Jain" class="cert-img" />
          </div>

          <div class="action-stack">
            <div class="action-row">
              <button type="button" id="btn-dl-cert" class="btn-primary">Download PNG</button>
              <button type="button" id="btn-replay" class="btn-secondary">Replay</button>
            </div>
          </div>
          `
        }
      </div>
    `;

    container.querySelector('#tab-assess').addEventListener('click', () => {
      activeTab = 'assessment';
      render();
    });
    container.querySelector('#tab-cert').addEventListener('click', () => {
      activeTab = 'certificate';
      render();
    });

    if (!isCert) {
      container.querySelector('#btn-go-cert').addEventListener('click', () => {
        activeTab = 'certificate';
        render();
      });
    } else {
      container.querySelector('#btn-dl-cert').addEventListener('click', () => {
        downloadCertificatePng(certUrl, certId);
      });
      container.querySelector('#btn-replay').addEventListener('click', handlers.onReplay);
    }
  };

  render();
}

export function clearScreenOverlay(container) {
  container.innerHTML = '';
  container.classList.add('empty');
}

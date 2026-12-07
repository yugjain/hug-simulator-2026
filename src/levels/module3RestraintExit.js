export class Module3RestraintExit {
  constructor(callbacks) {
    this.cb = callbacks;
    this.init();
  }

  init() {
    this.elapsed = 0;
    this.readyTime = 7.5;
    this.maxTime = 12.0;
    this.readyToRelease = false;
    this.status = 'playing'; // playing | pass | fail
    this.failType = '';
    this.feedback = '';
    this.lastPct = -1;
  }

  update(dt) {
    if (this.status !== 'playing') return;

    const prev = this.elapsed;
    this.elapsed += dt;

    if (prev < this.readyTime && this.elapsed >= this.readyTime) {
      this.readyToRelease = true;
      this.cb.synth.invite();
      this.cb.onRefresh();
    }

    if (this.elapsed >= this.maxTime) {
      this.failType = 'linger';
      this.status = 'fail';
      this.feedback = 'Shutdown sequence unsuccessful. System hang: lingered past exit cue.';
      this.cb.synth.fail();
      this.cb.onFail({ exitError: true });
      return;
    }

    const pct = Math.min(99, Math.floor((this.elapsed / this.readyTime) * 99));
    if (pct !== this.lastPct) {
      this.lastPct = pct;
      this.cb.onRefresh();
    }
  }

  handleAction(type) {
    if (this.status !== 'playing') return;

    if (type === 'pat') {
      this.failType = 'pat';
      this.status = 'fail';
      this.feedback = "You've accidentally initiated a corporate networking event.";
      this.cb.synth.pat();
      setTimeout(() => this.cb.synth.fail(), 240);
      this.cb.onFail({ corporateTap: true });
      return;
    }

    if (type === 'release') {
      if (!this.readyToRelease) {
        this.failType = 'early';
        this.status = 'fail';
        this.feedback = 'Shutdown sequence unsuccessful. Abrupt early disengagement.';
        this.cb.synth.fail();
        this.cb.onFail({ exitError: true });
        return;
      }

      this.status = 'pass';
      this.feedback = 'Critical defect eliminated. Graceful disengagement achieved.';
      this.cb.synth.levelPass();
      this.cb.onPass({});
    }
  }

  getViewModel() {
    const pct = Math.min(99, Math.floor((this.elapsed / this.readyTime) * 99));

    let vfStatus = 'Bakti is comfortable';
    let vfAlert = false;
    if (this.status === 'fail') {
      vfStatus = this.failType === 'pat' ? 'Networking event triggered' : 'Shutdown error';
      vfAlert = true;
    } else if (this.status === 'pass') {
      vfStatus = 'Clean disengagement';
    } else if (this.readyToRelease) {
      vfStatus = 'Bakti is ready to release';
    }

    let impulseLabel = 'Restrained';
    if (pct >= 80) impulseLabel = 'Corporate muscle memory surging';
    else if (pct >= 45) impulseLabel = 'Hand twitching';

    const readoutHtml = `
      <div class="readout-row">
        <span class="readout-k">Back-tapping impulse</span>
        <span class="readout-v tabular ${pct >= 75 ? 'alert' : ''}">${pct}% · ${impulseLabel}</span>
      </div>
      <div class="impulse-track">
        <div class="impulse-fill ${pct >= 75 ? 'high' : ''}" style="width: ${pct}%"></div>
      </div>
    `;

    const actions = this.status === 'playing'
      ? [
          { id: 'pat', label: 'Back Pat', sub: 'P (Do Not Press)', kind: 'trap', key: 'KeyP' },
          { id: 'release', label: 'Release Hug', sub: 'Space', kind: 'primary', key: 'Space' }
        ]
      : [];

    let yugPose = 'hug';
    let baktiPose = this.readyToRelease ? 'release' : 'hug';
    let yugX = 162;
    let baktiX = 200;

    if (this.status === 'pass') {
      yugPose = 'idle';
      baktiPose = 'stepback';
      yugX = 136;
      baktiX = 224;
    } else if (this.status === 'fail') {
      if (this.failType === 'pat') {
        yugPose = 'corporate';
        baktiPose = 'unimpressed';
        yugX = 142;
        baktiX = 218;
      } else {
        yugPose = 'recoil';
        baktiPose = 'unimpressed';
        yugX = 128;
        baktiX = 218;
      }
    }

    return {
      vfStatus,
      vfAlert,
      readoutHtml,
      status: this.status,
      feedback: this.feedback,
      actions,
      stageState: {
        yugX,
        yugPose,
        baktiX,
        baktiPose
      }
    };
  }
}

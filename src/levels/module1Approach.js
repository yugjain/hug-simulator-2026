export class Module1Approach {
  constructor(callbacks) {
    this.cb = callbacks;
    this.init();
  }

  init() {
    this.elapsed = 0;
    this.steps = 0;
    this.lastStepAt = -1;
    this.cueReady = false;
    this.status = 'playing'; // playing | pass | fail
    this.feedback = '';
  }

  update(dt) {
    if (this.status !== 'playing') return;
    const prev = this.elapsed;
    this.elapsed += dt;
    if (prev < 2.2 && this.elapsed >= 2.2) {
      this.cueReady = true;
      this.cb.synth.invite();
      this.cb.onRefresh();
    }
  }

  handleAction(type) {
    if (this.status !== 'playing') return;

    if (type === 'step') {
      if (!this.cueReady) {
        this.fail('Approach protocol violated.', 'Stepped forward before welcoming gesture.');
        return;
      }
      if (this.lastStepAt >= 0 && this.elapsed - this.lastStepAt < 0.35) {
        this.fail('Excessive approach velocity.', 'Slow down between steps.');
        return;
      }
      if (this.steps >= 3) {
        this.fail('Approach protocol violated.', 'Personal space boundary exceeded.');
        return;
      }
      this.steps += 1;
      this.lastStepAt = this.elapsed;
      this.cb.synth.step();
      this.cb.onRefresh();
    }

    if (type === 'hug') {
      if (!this.cueReady || this.steps < 3) {
        this.fail('Premature deployment detected.', 'Complete 3 measured steps after the welcoming cue.');
        return;
      }
      this.status = 'pass';
      this.feedback = 'Personal space successfully respected.';
      this.cb.synth.levelPass();
      this.cb.onPass({});
    }
  }

  fail(msg, sub) {
    this.status = 'fail';
    this.feedback = `${msg} ${sub}`;
    this.cb.synth.fail();
    this.cb.onFail({ spaceViolation: true });
  }

  getViewModel() {
    const xPositions = [88, 114, 138, 160];
    const yugX = this.status === 'pass' ? 164 : xPositions[this.steps];

    let vfStatus = 'Observing subject...';
    let vfAlert = false;
    if (this.status === 'fail') {
      vfStatus = 'Calibration required';
      vfAlert = true;
    } else if (this.status === 'pass') {
      vfStatus = 'Approach verified';
    } else if (this.cueReady) {
      vfStatus = 'Welcoming gesture detected';
    }

    const readoutHtml = `
      <div class="readout-row">
        <span class="readout-k">Approach progress</span>
        <span class="readout-v tabular ${this.steps === 3 ? 'good' : ''}">${this.steps} / 3 steps</span>
      </div>
      <div class="readout-row">
        <span class="readout-k">Partner cue</span>
        <span class="readout-v ${this.cueReady ? 'good' : ''}">${this.cueReady ? 'Welcoming gesture' : 'Awaiting signal'}</span>
      </div>
    `;

    const actions = this.status === 'playing'
      ? [
          { id: 'step', label: 'Take One Step', sub: 'Arrow Right', kind: 'secondary', key: 'ArrowRight' },
          { id: 'hug', label: 'Begin Hug', sub: 'Space', kind: 'primary', key: 'Space' }
        ]
      : [];

    return {
      vfStatus,
      vfAlert,
      readoutHtml,
      status: this.status,
      feedback: this.feedback,
      actions,
      stageState: {
        yugX,
        yugPose: this.status === 'pass' ? 'hug' : this.status === 'fail' ? 'recoil' : this.steps === 3 ? 'open' : 'idle',
        baktiX: this.status === 'pass' ? 200 : 244,
        baktiPose: this.status === 'pass' ? 'hug' : this.status === 'fail' ? 'unimpressed' : this.cueReady ? 'open' : 'coffee'
      }
    };
  }
}

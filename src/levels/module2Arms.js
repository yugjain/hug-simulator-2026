const POSTURES = [
  { id: 'networking', label: 'Networking posture' },
  { id: 'neutral', label: 'Neutral position' },
  { id: 'wrestling', label: 'Wrestling posture' }
];

export class Module2Arms {
  constructor(callbacks) {
    this.cb = callbacks;
    this.init();
  }

  init() {
    this.leftIdx = 0;  // Networking posture
    this.rightIdx = 2; // Wrestling posture
    this.status = 'playing'; // playing | pass | fail
    this.feedback = '';
  }

  update() {
    // Zero timer pressure: completely self-paced
  }

  handleAction(type) {
    if (this.status !== 'playing') return;

    if (type === 'left') {
      this.leftIdx = (this.leftIdx + 1) % POSTURES.length;
      this.cb.synth.blip();
      this.cb.onRefresh();
    }

    if (type === 'right') {
      this.rightIdx = (this.rightIdx + 1) % POSTURES.length;
      this.cb.synth.blip();
      this.cb.onRefresh();
    }

    if (type === 'confirm') {
      const left = POSTURES[this.leftIdx].id;
      const right = POSTURES[this.rightIdx].id;

      if (left === 'wrestling' || right === 'wrestling') {
        this.status = 'fail';
        this.feedback = 'You appear to be wrestling.';
        this.cb.synth.whistle();
        this.cb.onFail({ wrestling: true });
        return;
      }

      if (left === 'networking' || right === 'networking') {
        this.status = 'fail';
        this.feedback = 'Corporate handshake posture detected.';
        this.cb.synth.fail();
        this.cb.onFail({ wrestling: false });
        return;
      }

      this.status = 'pass';
      this.feedback = 'Arm coordination within acceptable parameters.';
      this.cb.synth.levelPass();
      this.cb.onPass({});
    }
  }

  getViewModel() {
    const left = POSTURES[this.leftIdx];
    const right = POSTURES[this.rightIdx];
    const aligned = left.id === 'neutral' && right.id === 'neutral';

    let vfStatus = aligned ? 'Posture aligned' : 'Arm alignment under review';
    let vfAlert = false;
    if (this.status === 'fail') {
      vfStatus = 'Alignment fault';
      vfAlert = true;
    } else if (this.status === 'pass') {
      vfStatus = 'Geometry confirmed';
    }

    const readoutHtml = `
      <div class="readout-row">
        <span class="readout-k">Left arm</span>
        <span class="readout-v ${left.id === 'neutral' ? 'good' : 'alert'}">${left.label}</span>
      </div>
      <div class="readout-row">
        <span class="readout-k">Right arm</span>
        <span class="readout-v ${right.id === 'neutral' ? 'good' : 'alert'}">${right.label}</span>
      </div>
    `;

    const actions = this.status === 'playing'
      ? [
          { id: 'left', label: 'Adjust Left', sub: 'Arrow Left', kind: 'secondary', key: 'ArrowLeft' },
          { id: 'right', label: 'Adjust Right', sub: 'Arrow Right', kind: 'secondary', key: 'ArrowRight' },
          { id: 'confirm', label: 'Confirm', sub: 'Space', kind: 'primary', key: 'Space' }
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
        yugX: 162,
        yugPose: 'arms',
        leftArmPose: left.id,
        rightArmPose: right.id,
        baktiX: 200,
        baktiPose: this.status === 'fail' ? 'unimpressed' : 'hug'
      }
    };
  }
}

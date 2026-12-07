import { PALETTE } from './palette.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

/**
 * Static hero illustration matching the reference image for the Opening Screen.
 */
export function getHeroIllustrationSvg() {
  return `
  <svg viewBox="0 0 320 190" role="img" aria-label="Yug and Bakti geometric embrace illustration">
    <ellipse cx="160" cy="166" rx="105" ry="12" fill="#0B100C" opacity="0.72" />

    <!-- Yug (Left, Teal Sweater) -->
    <g transform="translate(124, 165)">
      <path d="M-19 -28 L-23 0 L-8 0 L-5 -28 Z" fill="${PALETTE.charSlateBlue}" stroke="${PALETTE.charSkin}" stroke-width="1.5" />
      <path d="M5 -28 L8 0 L23 0 L19 -28 Z" fill="${PALETTE.charSlateBlue}" stroke="${PALETTE.charSkin}" stroke-width="1.5" />
      <rect x="-28" y="-92" width="56" height="68" rx="18" fill="${PALETTE.charTeal}" />
      <path d="M20 -72 Q42 -68 56 -74" fill="none" stroke="${PALETTE.charTealDark}" stroke-width="11" stroke-linecap="round" />
      <circle cx="58" cy="-74" r="7.5" fill="${PALETTE.charSkin}" />
      <rect x="-20" y="-134" width="40" height="44" rx="16" fill="${PALETTE.charSkin}" />
      <path d="M-21 -124 L-23 -138 L-10 -146 L14 -146 L23 -136 L20 -116 L10 -126 L-18 -126 Z" fill="${PALETTE.charHair}" />
      <line x1="-10" y1="-112" x2="-4" y2="-112" stroke="${PALETTE.charHair}" stroke-width="2.5" stroke-linecap="round" />
      <line x1="4" y1="-112" x2="10" y2="-112" stroke="${PALETTE.charHair}" stroke-width="2.5" stroke-linecap="round" />
      <path d="M-5 -102 Q0 -97 5 -102" fill="none" stroke="${PALETTE.charHair}" stroke-width="2.2" stroke-linecap="round" />
    </g>

    <!-- Bakti (Right, Terracotta Sweater, Curly Hair) -->
    <g transform="translate(196, 165)">
      <circle cx="-18" cy="-126" r="14" fill="${PALETTE.charHair}" />
      <circle cx="0" cy="-136" r="16" fill="${PALETTE.charHair}" />
      <circle cx="18" cy="-124" r="15" fill="${PALETTE.charHair}" />
      <circle cx="21" cy="-106" r="12" fill="${PALETTE.charHair}" />
      <circle cx="-20" cy="-108" r="11" fill="${PALETTE.charHair}" />

      <path d="M-19 -28 L-23 0 L-8 0 L-5 -28 Z" fill="${PALETTE.charTaupe}" stroke="${PALETTE.charSkin}" stroke-width="1.5" />
      <path d="M5 -28 L8 0 L23 0 L19 -28 Z" fill="${PALETTE.charTaupe}" stroke="${PALETTE.charSkin}" stroke-width="1.5" />
      <rect x="-27" y="-92" width="54" height="68" rx="18" fill="${PALETTE.charTerracotta}" />
      <rect x="-19" y="-134" width="38" height="44" rx="16" fill="${PALETTE.charSkin}" />
      <path d="M-21 -124 C-22 -144, 20 -148, 22 -122 C16 -128, 6 -130, -4 -126 C-12 -122, -16 -110, -18 -98 L-24 -102 Z" fill="${PALETTE.charHair}" />
      <line x1="-10" y1="-112" x2="-4" y2="-112" stroke="${PALETTE.charHair}" stroke-width="2.5" stroke-linecap="round" />
      <line x1="4" y1="-112" x2="10" y2="-112" stroke="${PALETTE.charHair}" stroke-width="2.5" stroke-linecap="round" />
      <path d="M-5 -102 Q0 -97 5 -102" fill="none" stroke="${PALETTE.charHair}" stroke-width="2.2" stroke-linecap="round" />
      <path d="M-12 -64 Q-40 -62 -64 -76" fill="none" stroke="${PALETTE.charTerracotta}" stroke-width="12" stroke-linecap="round" />
      <circle cx="-67" cy="-77" r="8" fill="${PALETTE.charSkin}" />
    </g>
  </svg>`;
}

/**
 * Recessed Viewfinder SVG Stage Controller for Modules 1-3.
 */
export class SvgStage {
  constructor(svgElement) {
    this.svg = svgElement;
    this.buildDom();
  }

  buildDom() {
    this.svg.innerHTML = '';

    // Viewfinder grid & corner reticles
    const grid = el('g', { opacity: 0.45 });
    for (let x = 45; x < 360; x += 45) {
      grid.appendChild(el('line', { x1: x, y1: 6, x2: x, y2: 174, stroke: PALETTE.borderSubtle, 'stroke-width': 0.8 }));
    }
    for (let y = 36; y < 174; y += 36) {
      grid.appendChild(el('line', { x1: 8, y1: y, x2: 352, y2: y, stroke: PALETTE.borderSubtle, 'stroke-width': 0.8 }));
    }

    // 4 Corner Bracket Reticles
    const brackets = [
      'M8 20 L8 8 L20 8',
      'M340 8 L352 8 L352 20',
      'M8 160 L8 172 L20 172',
      'M340 172 L352 172 L352 160'
    ];
    brackets.forEach((d) => {
      grid.appendChild(el('path', { d, fill: 'none', stroke: PALETTE.accentSage, 'stroke-width': 1.5, opacity: 0.65 }));
    });

    // Floor shadow
    this.shadow = el('ellipse', { cx: 180, cy: 158, rx: 118, ry: 10, fill: '#080C09', opacity: 0.78 });

    // Yug Group (smooth CSS transform transitions)
    this.yug = el('g', {
      style: 'transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);'
    });
    this.yugLegL = el('path', { d: 'M-13 -22 L-16 0 L-6 0 L-4 -22 Z', fill: PALETTE.charSlateBlue, stroke: PALETTE.charSkin, 'stroke-width': 1.2 });
    this.yugLegR = el('path', { d: 'M4 -22 L6 0 L16 0 L13 -22 Z', fill: PALETTE.charSlateBlue, stroke: PALETTE.charSkin, 'stroke-width': 1.2 });
    this.yugTorso = el('rect', { x: -20, y: -70, width: 40, height: 50, rx: 13, fill: PALETTE.charTeal });

    // Left (back) arm for dual-arm posture feedback
    this.yugBackArm = el('path', { d: 'M12 -56 Q22 -54 28 -56', fill: 'none', stroke: PALETTE.charTealDark, 'stroke-width': 8.5, 'stroke-linecap': 'round' });
    this.yugBackHand = el('circle', { cx: 30, cy: -56, r: 5, fill: PALETTE.charSkin });

    this.yugHead = el('g');
    this.yugHead.append(
      el('rect', { x: -15, y: -102, width: 30, height: 34, rx: 12, fill: PALETTE.charSkin }),
      el('path', { d: 'M-16 -94 L-17 -105 L-7 -111 L10 -111 L17 -104 L15 -88 L7 -96 L-13 -96 Z', fill: PALETTE.charHair })
    );
    this.yugEyeL = el('line', { x1: -7, y1: -85, x2: -2.5, y2: -85, stroke: PALETTE.charHair, 'stroke-width': 2.1, 'stroke-linecap': 'round' });
    this.yugEyeR = el('line', { x1: 2.5, y1: -85, x2: 7, y2: -85, stroke: PALETTE.charHair, 'stroke-width': 2.1, 'stroke-linecap': 'round' });
    this.yugMouth = el('path', { d: 'M-4 -77 Q0 -73 4 -77', fill: 'none', stroke: PALETTE.charHair, 'stroke-width': 1.9, 'stroke-linecap': 'round' });
    this.yugHead.append(this.yugEyeL, this.yugEyeR, this.yugMouth);

    // Front arm
    this.yugArm = el('path', { d: 'M10 -54 Q14 -42 12 -30', fill: 'none', stroke: PALETTE.charTealDark, 'stroke-width': 8.5, 'stroke-linecap': 'round' });
    this.yugHand = el('circle', { cx: 12, cy: -28, r: 5, fill: PALETTE.charSkin });

    // Corporate lanyard prop (Module 3 pat fail)
    this.yugLanyard = el('g', { opacity: 0 });
    this.yugLanyard.append(
      el('path', { d: 'M-5 -70 L0 -50 L5 -70', fill: 'none', stroke: PALETTE.accentAlert, 'stroke-width': 2.4 }),
      el('rect', { x: -5, y: -50, width: 10, height: 8, rx: 2, fill: PALETTE.textIvory })
    );

    this.yug.append(
      this.yugBackArm,
      this.yugBackHand,
      this.yugLegL,
      this.yugLegR,
      this.yugTorso,
      this.yugLanyard,
      this.yugHead,
      this.yugArm,
      this.yugHand
    );

    // Bakti Group
    this.bakti = el('g', {
      style: 'transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);'
    });
    this.baktiHairBack = el('g');
    [[-13, -96, 10], [0, -104, 12], [13, -95, 11], [16, -82, 9], [-15, -83, 8]].forEach(([cx, cy, r]) => {
      this.baktiHairBack.appendChild(el('circle', { cx, cy, r, fill: PALETTE.charHair }));
    });
    this.baktiLegL = el('path', { d: 'M-13 -22 L-16 0 L-6 0 L-4 -22 Z', fill: PALETTE.charTaupe, stroke: PALETTE.charSkin, 'stroke-width': 1.2 });
    this.baktiLegR = el('path', { d: 'M4 -22 L6 0 L16 0 L13 -22 Z', fill: PALETTE.charTaupe, stroke: PALETTE.charSkin, 'stroke-width': 1.2 });
    this.baktiTorso = el('rect', { x: -20, y: -70, width: 40, height: 50, rx: 13, fill: PALETTE.charTerracotta });
    this.baktiHead = el('g');
    this.baktiHead.append(
      el('rect', { x: -14, y: -102, width: 28, height: 34, rx: 12, fill: PALETTE.charSkin }),
      el('path', { d: 'M-16 -94 C-17 -110, 15 -114, 17 -92 C12 -97, 4 -99, -3 -96 C-9 -92, -12 -83, -14 -74 L-18 -78 Z', fill: PALETTE.charHair })
    );
    this.baktiEyeL = el('line', { x1: -7, y1: -85, x2: -2.5, y2: -85, stroke: PALETTE.charHair, 'stroke-width': 2.1, 'stroke-linecap': 'round' });
    this.baktiEyeR = el('line', { x1: 2.5, y1: -85, x2: 7, y2: -85, stroke: PALETTE.charHair, 'stroke-width': 2.1, 'stroke-linecap': 'round' });
    this.baktiMouth = el('path', { d: 'M-4 -77 Q0 -73 4 -77', fill: 'none', stroke: PALETTE.charHair, 'stroke-width': 1.9, 'stroke-linecap': 'round' });
    this.baktiHead.append(this.baktiEyeL, this.baktiEyeR, this.baktiMouth);

    this.baktiArm = el('path', { d: 'M-10 -54 Q-14 -42 -12 -30', fill: 'none', stroke: PALETTE.charTerracotta, 'stroke-width': 8.5, 'stroke-linecap': 'round' });
    this.baktiHand = el('circle', { cx: -12, cy: -28, r: 5, fill: PALETTE.charSkin });

    this.baktiMug = el('g', { opacity: 0 });
    this.baktiMug.append(
      el('rect', { x: -28, y: -58, width: 9, height: 10, rx: 2, fill: PALETTE.textIvory }),
      el('path', { d: 'M-23 -61 Q-21 -65 -23 -68', fill: 'none', stroke: PALETTE.textSage, 'stroke-width': 1.2, 'stroke-linecap': 'round' })
    );

    this.bakti.append(
      this.baktiHairBack,
      this.baktiLegL,
      this.baktiLegR,
      this.baktiTorso,
      this.baktiHead,
      this.baktiArm,
      this.baktiHand,
      this.baktiMug
    );

    this.svg.append(grid, this.shadow, this.yug, this.bakti);
  }

  render(state) {
    const {
      yugX = 140,
      yugPose = 'idle', // idle | open | hug | pat | recoil | corporate | arms
      leftArmPose = 'neutral',  // networking | neutral | wrestling
      rightArmPose = 'neutral', // networking | neutral | wrestling
      baktiX = 220,
      baktiPose = 'idle' // idle | coffee | open | hug | release | stepback | unimpressed
    } = state;

    const yLean = yugPose === 'recoil' ? -10 : 0;
    this.yug.setAttribute('transform', `translate(${Math.round(yugX + yLean)}, 157)`);
    this.yugLanyard.setAttribute('opacity', yugPose === 'corporate' ? '1' : '0');

    // Back arm (leftArmPose in Module 2, or automatic)
    if (yugPose === 'arms') {
      if (leftArmPose === 'networking') {
        this.yugBackArm.setAttribute('d', 'M12 -52 L34 -42');
        this.yugBackHand.setAttribute('cx', 36);
        this.yugBackHand.setAttribute('cy', -41);
      } else if (leftArmPose === 'wrestling') {
        this.yugBackArm.setAttribute('d', 'M12 -58 Q26 -86 44 -82');
        this.yugBackHand.setAttribute('cx', 46);
        this.yugBackHand.setAttribute('cy', -81);
      } else {
        this.yugBackArm.setAttribute('d', 'M12 -56 Q28 -54 42 -58');
        this.yugBackHand.setAttribute('cx', 44);
        this.yugBackHand.setAttribute('cy', -58);
      }
    } else if (yugPose === 'hug' || yugPose === 'pat') {
      this.yugBackArm.setAttribute('d', 'M12 -56 Q28 -54 42 -58');
      this.yugBackHand.setAttribute('cx', 44);
      this.yugBackHand.setAttribute('cy', -58);
    } else {
      this.yugBackArm.setAttribute('d', 'M10 -54 Q14 -42 12 -32');
      this.yugBackHand.setAttribute('cx', 12);
      this.yugBackHand.setAttribute('cy', -30);
    }

    // Front arm (rightArmPose in Module 2, or pose-driven)
    if (yugPose === 'arms') {
      if (rightArmPose === 'networking') {
        this.yugArm.setAttribute('d', 'M6 -50 L28 -36');
        this.yugHand.setAttribute('cx', 30);
        this.yugHand.setAttribute('cy', -35);
      } else if (rightArmPose === 'wrestling') {
        this.yugArm.setAttribute('d', 'M6 -56 Q24 -90 48 -84');
        this.yugHand.setAttribute('cx', 50);
        this.yugHand.setAttribute('cy', -83);
      } else {
        this.yugArm.setAttribute('d', 'M8 -54 Q26 -50 42 -56');
        this.yugHand.setAttribute('cx', 44);
        this.yugHand.setAttribute('cy', -56);
      }
    } else if (yugPose === 'open') {
      this.yugArm.setAttribute('d', 'M12 -54 Q26 -54 34 -54');
      this.yugHand.setAttribute('cx', 36);
      this.yugHand.setAttribute('cy', -54);
    } else if (yugPose === 'hug') {
      this.yugArm.setAttribute('d', 'M10 -54 Q28 -50 42 -56');
      this.yugHand.setAttribute('cx', 44);
      this.yugHand.setAttribute('cy', -56);
    } else if (yugPose === 'pat') {
      this.yugArm.setAttribute('d', 'M10 -54 Q28 -64 42 -68');
      this.yugHand.setAttribute('cx', 44);
      this.yugHand.setAttribute('cy', -68);
    } else if (yugPose === 'recoil') {
      this.yugArm.setAttribute('d', 'M8 -54 Q-4 -64 -12 -72');
      this.yugHand.setAttribute('cx', -14);
      this.yugHand.setAttribute('cy', -73);
    } else {
      this.yugArm.setAttribute('d', 'M10 -54 Q12 -40 10 -30');
      this.yugHand.setAttribute('cx', 10);
      this.yugHand.setAttribute('cy', -28);
    }

    this.yugMouth.setAttribute(
      'd',
      yugPose === 'recoil' || yugPose === 'corporate' ? 'M-4 -74 Q0 -78 4 -74' : 'M-4 -77 Q0 -73 4 -77'
    );

    // Bakti
    const bShift = baktiPose === 'release' || baktiPose === 'stepback' ? 10 : 0;
    this.bakti.setAttribute('transform', `translate(${Math.round(baktiX + bShift)}, 157)`);
    this.baktiMug.setAttribute('opacity', baktiPose === 'coffee' ? '1' : '0');

    if (baktiPose === 'coffee') {
      this.baktiArm.setAttribute('d', 'M-10 -50 Q-18 -48 -22 -53');
      this.baktiHand.setAttribute('cx', -22);
      this.baktiHand.setAttribute('cy', -53);
    } else if (baktiPose === 'open') {
      this.baktiArm.setAttribute('d', 'M-12 -54 Q-26 -54 -34 -54');
      this.baktiHand.setAttribute('cx', -36);
      this.baktiHand.setAttribute('cy', -54);
    } else if (baktiPose === 'hug') {
      this.baktiArm.setAttribute('d', 'M-10 -52 Q-28 -50 -44 -56');
      this.baktiHand.setAttribute('cx', -46);
      this.baktiHand.setAttribute('cy', -56);
    } else if (baktiPose === 'release') {
      this.baktiArm.setAttribute('d', 'M-10 -52 Q-20 -46 -26 -44');
      this.baktiHand.setAttribute('cx', -27);
      this.baktiHand.setAttribute('cy', -43);
    } else {
      this.baktiArm.setAttribute('d', 'M-10 -54 Q-12 -40 -10 -30');
      this.baktiHand.setAttribute('cx', -10);
      this.baktiHand.setAttribute('cy', -28);
    }

    this.baktiMouth.setAttribute(
      'd',
      baktiPose === 'unimpressed' ? 'M-4 -76 L4 -76' : 'M-4 -77 Q0 -73 4 -77'
    );
  }
}

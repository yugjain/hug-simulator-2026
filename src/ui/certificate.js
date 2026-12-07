import { PALETTE } from '../art/palette.js';
import { COPY } from '../content/copy.js';

/**
 * Render an understated, contemporary minimalist PNG certificate (1200x850).
 */
export function renderCertificateDataUrl(assessment, certId) {
  const w = 1200;
  const h = 850;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Warm ivory paper background
  ctx.fillStyle = PALETTE.ivoryPaper;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural border
  ctx.strokeStyle = PALETTE.forestInk;
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  ctx.strokeStyle = PALETTE.accentSage;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 48, w - 96, h - 96);

  // Top forest-green header band
  ctx.fillStyle = PALETTE.forestInk;
  ctx.fillRect(48, 48, w - 96, 128);

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.textSage;
  ctx.font = '600 16px Inter, -apple-system, sans-serif';
  ctx.fillText('DEPARTMENT OF HUG QUALITY ASSURANCE  |  BUILD v1.1', w / 2, 92);

  ctx.fillStyle = PALETTE.textIvory;
  ctx.font = '700 36px Inter, -apple-system, sans-serif';
  ctx.fillText(COPY.certificate.title, w / 2, 144);

  // Recipient section
  ctx.fillStyle = PALETTE.charTeal;
  ctx.font = '600 15px Inter, -apple-system, sans-serif';
  ctx.fillText('AWARDED TO', w / 2, 246);

  ctx.fillStyle = PALETTE.forestInk;
  ctx.font = '700 52px Inter, -apple-system, sans-serif';
  ctx.fillText(COPY.certificate.awardedTo, w / 2, 312);

  ctx.fillStyle = PALETTE.accentSage;
  ctx.fillRect(420, 336, 360, 2);

  // Summary statement
  ctx.fillStyle = '#3A4A3E';
  ctx.font = '400 21px Inter, -apple-system, sans-serif';
  ctx.fillText('For completing all 3 modules of remedial embrace calibration,', w / 2, 392);
  ctx.fillText('suppressing involuntary back-tapping, and respecting personal space.', w / 2, 426);

  // Diagnostic metadata card
  ctx.fillStyle = '#E6E2D8';
  ctx.fillRect(108, 486, 620, 224);
  ctx.strokeStyle = '#C9C4B8';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(108, 486, 620, 224);

  ctx.textAlign = 'left';
  const rows = [
    ['Issued by', COPY.certificate.issuedBy],
    ['Status', COPY.certificate.status],
    ['Certificate No', certId],
    ['QA Score', `${assessment.finalScore} / 100  (Back-Taps: ${assessment.backTapCount})`],
    ['Modules Passed', '3 / 3']
  ];

  rows.forEach(([k, v], i) => {
    const ry = 530 + i * 38;
    ctx.fillStyle = PALETTE.charTeal;
    ctx.font = '600 17px Inter, -apple-system, sans-serif';
    ctx.fillText(k, 136, ry);
    ctx.fillStyle = PALETTE.forestInk;
    ctx.font = '600 17px Inter, -apple-system, sans-serif';
    ctx.fillText(v, 294, ry);
  });

  // Minimalist terracotta circular verification stamp
  ctx.save();
  ctx.translate(936, 598);
  ctx.rotate(-0.1);
  ctx.strokeStyle = PALETTE.charTerracottaDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 108, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.charTerracotta;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 96, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.charTerracottaDark;
  ctx.font = '700 17px Inter, -apple-system, sans-serif';
  ctx.fillText('PROVISIONALLY', 0, -10);
  ctx.fillText('APPROVED', 0, 14);
  ctx.font = '600 12px Inter, -apple-system, sans-serif';
  ctx.fillText('DHQA AUDIT', 0, 40);
  ctx.restore();

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#556559';
  ctx.font = '500 15px Inter, -apple-system, sans-serif';
  ctx.fillText('Yug Interactive Studios  |  Subject to Independent Field Verification by Bakti', w / 2, 772);

  return canvas.toDataURL('image/png');
}

export function downloadCertificatePng(dataUrl, certId) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${certId}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

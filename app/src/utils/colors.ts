import type { Layer } from '@/types';

export const EDU_LEVELS = [
  "No formal educational credential",
  "High school diploma or equivalent",
  "Postsecondary nondegree award",
  "Some college, no degree",
  "Associate's degree",
  "Bachelor's degree",
  "Master's degree",
  "Doctoral or professional degree",
];

export function boostContrast(t: number): number {
  const c = (t - 0.5) * 2;
  const b = Math.sign(c) * Math.pow(Math.abs(c), 0.55);
  return b / 2 + 0.5;
}

export function greenRedCSS(t: number, alpha: number): string {
  t = boostContrast(Math.max(0, Math.min(1, t)));
  let r: number, g: number, b: number;
  if (t < 0.5) {
    const s = t / 0.5;
    r = Math.round(30 + s * 200);
    g = Math.round(180 - s * 20);
    b = Math.round(40 - s * 20);
  } else {
    const s = (t - 0.5) / 0.5;
    r = Math.round(230 + s * 25);
    g = Math.round(160 - s * 130);
    b = Math.round(20 - s * 5);
  }
  return `rgba(${r},${g},${b},${alpha})`;
}

export function getColorForValue(layer: Layer, value: number): string {
  switch (layer) {
    case 'outlook':
      return greenRedCSS(1 - (value + 12) / 24, 1);
    case 'pay': {
      const minPay = 25000;
      const maxPay = 250000;
      const t = Math.max(0, Math.min(1, (Math.log(value) - Math.log(minPay)) / (Math.log(maxPay) - Math.log(minPay))));
      return greenRedCSS(t, 1);
    }
    case 'education': {
      const idx = EDU_LEVELS.indexOf(String(value));
      if (idx === -1) return greenRedCSS(0.5, 1);
      return greenRedCSS(idx / 7, 1);
    }
    case 'exposure':
      return greenRedCSS(value / 10, 1);
    default:
      return greenRedCSS(0.5, 1);
  }
}

export function getLabelForLayer(layer: Layer): string {
  switch (layer) {
    case 'outlook': return 'Growth Outlook';
    case 'pay': return 'Median Pay';
    case 'education': return 'Education Required';
    case 'exposure': return 'AI Exposure';
    default: return '';
  }
}

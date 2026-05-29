import type { Occupation, Layer } from '@/types';
import { EDU_LEVELS } from './colors';

export interface HistogramBar {
  label: string;
  count: number;
  jobs: number;
  pct: number;
  color: string;
}

export interface TierStat {
  label: string;
  count: number;
  jobs: number;
  pct: number;
  color: string;
}

export interface CrossTabCell {
  label: string;
  count: number;
  jobs: number;
  avgValue: number;
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(2) + 'B';
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(0) + 'K';
  return n.toString();
}

export function formatPay(pay: number, currency: string): string {
  const symbol = currency === 'GBP' ? '£' : '$';
  if (pay >= 1000) return symbol + (pay / 1000).toFixed(0) + 'K';
  return symbol + pay.toLocaleString();
}

export function weightedAvg(items: Occupation[], key: keyof Occupation): number {
  const totalJobs = items.reduce((s, d) => s + d.jobs, 0);
  if (totalJobs === 0) return 0;
  const sum = items.reduce((s, d) => s + (d[key] as number) * d.jobs, 0);
  return sum / totalJobs;
}

export function getOutlookHistogram(data: Occupation[]): HistogramBar[] {
  const buckets = [
    { label: '<0%', min: -Infinity, max: 0, color: '#dc2626' },
    { label: '0-2%', min: 0, max: 2, color: '#f97316' },
    { label: '3-5%', min: 3, max: 5, color: '#fbbf24' },
    { label: '6-8%', min: 6, max: 8, color: '#84cc16' },
    { label: '9-14%', min: 9, max: 14, color: '#22c55e' },
    { label: '15%+', min: 15, max: Infinity, color: '#16a34a' },
  ];
  
  const totalJobs = data.reduce((s, d) => s + d.jobs, 0);
  
  return buckets.map(b => {
    const items = data.filter(d => d.outlook > b.min && d.outlook <= b.max);
    const jobs = items.reduce((s, d) => s + d.jobs, 0);
    return {
      label: b.label,
      count: items.length,
      jobs,
      pct: totalJobs > 0 ? (jobs / totalJobs) * 100 : 0,
      color: b.color,
    };
  });
}

export function getPayHistogram(data: Occupation[]): HistogramBar[] {
  const buckets = [
    { label: '<$30K', max: 30000, color: '#dc2626' },
    { label: '$30-50K', max: 50000, color: '#f97316' },
    { label: '$50-75K', max: 75000, color: '#fbbf24' },
    { label: '$75-100K', max: 100000, color: '#84cc16' },
    { label: '$100-150K', max: 150000, color: '#22c55e' },
    { label: '$150K+', max: Infinity, color: '#16a34a' },
  ];
  
  const totalJobs = data.reduce((s, d) => s + d.jobs, 0);
  let prevMax = 0;
  
  return buckets.map(b => {
    const items = data.filter(d => d.pay > prevMax && d.pay <= b.max);
    const jobs = items.reduce((s, d) => s + d.jobs, 0);
    const result = {
      label: b.label,
      count: items.length,
      jobs,
      pct: totalJobs > 0 ? (jobs / totalJobs) * 100 : 0,
      color: b.color,
    };
    prevMax = b.max === Infinity ? Infinity : b.max;
    return result;
  });
}

export function getEducationHistogram(data: Occupation[]): HistogramBar[] {
  const totalJobs = data.reduce((s, d) => s + d.jobs, 0);
  
  return EDU_LEVELS.map((edu, i) => {
    const items = data.filter(d => d.education === edu);
    const jobs = items.reduce((s, d) => s + d.jobs, 0);
    const hues = ['#16a34a', '#22c55e', '#84cc16', '#fbbf24', '#f59e0b', '#f97316', '#ef4444', '#dc2626'];
    return {
      label: edu.replace("'s", "").replace(" credential", "").replace(" diploma or equivalent", ""),
      count: items.length,
      jobs,
      pct: totalJobs > 0 ? (jobs / totalJobs) * 100 : 0,
      color: hues[i] || '#888',
    };
  });
}

export function getExposureHistogram(data: Occupation[]): HistogramBar[] {
  const buckets = [0, 2, 4, 6, 8, 11];
  const labels = ['0-1', '2-3', '4-5', '6-7', '8-10'];
  const colors = ['#16a34a', '#84cc16', '#fbbf24', '#f97316', '#dc2626'];
  const totalJobs = data.reduce((s, d) => s + d.jobs, 0);
  
  return labels.map((label, i) => {
    const items = data.filter(d => d.exposure >= buckets[i] && d.exposure < buckets[i + 1]);
    const jobs = items.reduce((s, d) => s + d.jobs, 0);
    return {
      label,
      count: items.length,
      jobs,
      pct: totalJobs > 0 ? (jobs / totalJobs) * 100 : 0,
      color: colors[i],
    };
  });
}

export function getOutlookTiers(data: Occupation[]): TierStat[] {
  const totalJobs = data.reduce((s, d) => s + d.jobs, 0);
  const tiers = [
    { label: 'Declining', check: (d: Occupation) => d.outlook < 0, color: '#dc2626' },
    { label: 'Slow', check: (d: Occupation) => d.outlook >= 0 && d.outlook < 3, color: '#f97316' },
    { label: 'Average', check: (d: Occupation) => d.outlook >= 3 && d.outlook < 6, color: '#fbbf24' },
    { label: 'Fast', check: (d: Occupation) => d.outlook >= 6 && d.outlook < 10, color: '#84cc16' },
    { label: 'Much Faster', check: (d: Occupation) => d.outlook >= 10, color: '#16a34a' },
  ];
  
  return tiers.map(t => {
    const items = data.filter(t.check);
    const jobs = items.reduce((s, d) => s + d.jobs, 0);
    return {
      label: t.label,
      count: items.length,
      jobs,
      pct: totalJobs > 0 ? (jobs / totalJobs) * 100 : 0,
      color: t.color,
    };
  });
}

export function getExposureTiers(data: Occupation[]): TierStat[] {
  const totalJobs = data.reduce((s, d) => s + d.jobs, 0);
  const tiers = [
    { label: 'Minimal', check: (d: Occupation) => d.exposure >= 0 && d.exposure <= 1, color: '#16a34a' },
    { label: 'Low', check: (d: Occupation) => d.exposure >= 2 && d.exposure <= 3, color: '#84cc16' },
    { label: 'Moderate', check: (d: Occupation) => d.exposure >= 4 && d.exposure <= 5, color: '#fbbf24' },
    { label: 'High', check: (d: Occupation) => d.exposure >= 6 && d.exposure <= 7, color: '#f97316' },
    { label: 'Very High', check: (d: Occupation) => d.exposure >= 8 && d.exposure <= 10, color: '#dc2626' },
  ];
  
  return tiers.map(t => {
    const items = data.filter(t.check);
    const jobs = items.reduce((s, d) => s + d.jobs, 0);
    return {
      label: t.label,
      count: items.length,
      jobs,
      pct: totalJobs > 0 ? (jobs / totalJobs) * 100 : 0,
      color: t.color,
    };
  });
}

export function getPayTiers(data: Occupation[]): TierStat[] {
  const totalJobs = data.reduce((s, d) => s + d.jobs, 0);
  const tiers = [
    { label: '<$35K', check: (d: Occupation) => d.pay < 35000, color: '#dc2626' },
    { label: '$35-50K', check: (d: Occupation) => d.pay >= 35000 && d.pay < 50000, color: '#f97316' },
    { label: '$50-75K', check: (d: Occupation) => d.pay >= 50000 && d.pay < 75000, color: '#fbbf24' },
    { label: '$75-100K', check: (d: Occupation) => d.pay >= 75000 && d.pay < 100000, color: '#84cc16' },
    { label: '$100K+', check: (d: Occupation) => d.pay >= 100000, color: '#16a34a' },
  ];
  
  return tiers.map(t => {
    const items = data.filter(t.check);
    const jobs = items.reduce((s, d) => s + d.jobs, 0);
    return {
      label: t.label,
      count: items.length,
      jobs,
      pct: totalJobs > 0 ? (jobs / totalJobs) * 100 : 0,
      color: t.color,
    };
  });
}

export function outlookByPayBand(data: Occupation[]): CrossTabCell[] {
  const bands = [
    { label: '<$35K', max: 35000 },
    { label: '$35-50K', max: 50000 },
    { label: '$50-75K', max: 75000 },
    { label: '$75-100K', max: 100000 },
    { label: '$100K+', max: Infinity },
  ];
  
  let prevMax = 0;
  return bands.map(b => {
    const items = data.filter(d => d.pay > prevMax && d.pay <= b.max);
    const jobs = items.reduce((s, d) => s + d.jobs, 0);
    const avgValue = jobs > 0 ? items.reduce((s, d) => s + d.outlook * d.jobs, 0) / jobs : 0;
    const result = { label: b.label, count: items.length, jobs, avgValue };
    prevMax = b.max === Infinity ? Infinity : b.max;
    return result;
  });
}

export function outlookByEducation(data: Occupation[]): CrossTabCell[] {
  return EDU_LEVELS.map(edu => {
    const items = data.filter(d => d.education === edu);
    const jobs = items.reduce((s, d) => s + d.jobs, 0);
    const avgValue = jobs > 0 ? items.reduce((s, d) => s + d.outlook * d.jobs, 0) / jobs : 0;
    return {
      label: edu.replace("'s degree", "").replace(" credential", ""),
      count: items.length,
      jobs,
      avgValue,
    };
  });
}

export function exposureByPayBand(data: Occupation[]): CrossTabCell[] {
  const bands = [
    { label: '<$35K', max: 35000 },
    { label: '$35-50K', max: 50000 },
    { label: '$50-75K', max: 75000 },
    { label: '$75-100K', max: 100000 },
    { label: '$100K+', max: Infinity },
  ];
  
  let prevMax = 0;
  return bands.map(b => {
    const items = data.filter(d => d.pay > prevMax && d.pay <= b.max);
    const jobs = items.reduce((s, d) => s + d.jobs, 0);
    const avgValue = jobs > 0 ? items.reduce((s, d) => s + d.exposure * d.jobs, 0) / jobs : 0;
    const result = { label: b.label, count: items.length, jobs, avgValue };
    prevMax = b.max === Infinity ? Infinity : b.max;
    return result;
  });
}

export function exposureByEducation(data: Occupation[]): CrossTabCell[] {
  return EDU_LEVELS.map(edu => {
    const items = data.filter(d => d.education === edu);
    const jobs = items.reduce((s, d) => s + d.jobs, 0);
    const avgValue = jobs > 0 ? items.reduce((s, d) => s + d.exposure * d.jobs, 0) / jobs : 0;
    return {
      label: edu.replace("'s degree", "").replace(" credential", ""),
      count: items.length,
      jobs,
      avgValue,
    };
  });
}

export function payByEducation(data: Occupation[]): CrossTabCell[] {
  return EDU_LEVELS.map(edu => {
    const items = data.filter(d => d.education === edu);
    const jobs = items.reduce((s, d) => s + d.jobs, 0);
    const avgValue = jobs > 0 ? items.reduce((s, d) => s + d.pay * d.jobs, 0) / jobs : 0;
    return {
      label: edu.replace("'s degree", "").replace(" credential", ""),
      count: items.length,
      jobs,
      avgValue,
    };
  });
}

export function payByOutlookTier(data: Occupation[]): CrossTabCell[] {
  const tiers = [
    { label: 'Declining', check: (d: Occupation) => d.outlook < 0 },
    { label: 'Slow', check: (d: Occupation) => d.outlook >= 0 && d.outlook < 3 },
    { label: 'Average', check: (d: Occupation) => d.outlook >= 3 && d.outlook < 6 },
    { label: 'Fast', check: (d: Occupation) => d.outlook >= 6 && d.outlook < 10 },
    { label: 'Much Faster', check: (d: Occupation) => d.outlook >= 10 },
  ];
  
  return tiers.map(t => {
    const items = data.filter(t.check);
    const jobs = items.reduce((s, d) => s + d.jobs, 0);
    const avgValue = jobs > 0 ? items.reduce((s, d) => s + d.pay * d.jobs, 0) / jobs : 0;
    return { label: t.label, count: items.length, jobs, avgValue };
  });
}

export function getDecliningGrowingJobs(data: Occupation[]): { declining: number; growing: number } {
  const declining = data.filter(d => d.outlook < 0).reduce((s, d) => s + d.jobs, 0);
  const growing = data.filter(d => d.outlook > 5).reduce((s, d) => s + d.jobs, 0);
  return { declining, growing };
}

export function getTotalWages(data: Occupation[]): number {
  return data.reduce((s, d) => s + d.pay * d.jobs, 0);
}

export function getHighExposureWages(data: Occupation[]): number {
  return data.filter(d => d.exposure >= 7).reduce((s, d) => s + d.pay * d.jobs, 0);
}

export function getBachelorsPlusPct(data: Occupation[]): number {
  const totalJobs = data.reduce((s, d) => s + d.jobs, 0);
  const bachelorsPlus = data
    .filter(d => {
      const idx = EDU_LEVELS.indexOf(d.education);
      return idx >= 5;
    })
    .reduce((s, d) => s + d.jobs, 0);
  return totalJobs > 0 ? (bachelorsPlus / totalJobs) * 100 : 0;
}

export function getNoDegreeHSJobs(data: Occupation[]): { noDegree: number; hsOnly: number } {
  const noDegree = data
    .filter(d => d.education === "No formal educational credential")
    .reduce((s, d) => s + d.jobs, 0);
  const hsOnly = data
    .filter(d => d.education === "High school diploma or equivalent")
    .reduce((s, d) => s + d.jobs, 0);
  return { noDegree, hsOnly };
}

export function generateStats(data: Occupation[], layer: Layer) {
  const totalJobs = data.reduce((s, d) => s + d.jobs, 0);
  const totalWages = getTotalWages(data);
  
  switch (layer) {
    case 'outlook': {
      const avgOutlook = weightedAvg(data, 'outlook');
      const hist = getOutlookHistogram(data);
      const tiers = getOutlookTiers(data);
      const byPay = outlookByPayBand(data);
      const byEdu = outlookByEducation(data);
      const { declining, growing } = getDecliningGrowingJobs(data);
      return { totalJobs, totalWages, avgValue: avgOutlook, hist, tiers, byPay, byEdu, declining, growing };
    }
    case 'pay': {
      const avgPay = weightedAvg(data, 'pay');
      const hist = getPayHistogram(data);
      const tiers = getPayTiers(data);
      const byEdu = payByEducation(data);
      const byOutlook = payByOutlookTier(data);
      return { totalJobs, totalWages, avgValue: avgPay, hist, tiers, byEdu, byOutlook };
    }
    case 'education': {
      const hist = getEducationHistogram(data);
      const bachelorsPlus = getBachelorsPlusPct(data);
      const byEdu = payByEducation(data);
      const outlookByEdu = outlookByEducation(data);
      const { noDegree, hsOnly } = getNoDegreeHSJobs(data);
      return { totalJobs, totalWages, avgValue: bachelorsPlus, hist, tiers: hist, byEdu, byOutlook: outlookByEdu, noDegree, hsOnly };
    }
    case 'exposure': {
      const avgExposure = weightedAvg(data, 'exposure');
      const hist = getExposureHistogram(data);
      const tiers = getExposureTiers(data);
      const byPay = exposureByPayBand(data);
      const byEdu = exposureByEducation(data);
      const highExposureWages = getHighExposureWages(data);
      return { totalJobs, totalWages, avgValue: avgExposure, hist, tiers, byPay, byEdu, highExposureWages };
    }
    default:
      return { totalJobs, totalWages, avgValue: 0, hist: [], tiers: [] };
  }
}

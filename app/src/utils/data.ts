import type { Occupation, RegionFilter } from '@/types';

let cachedData: Occupation[] | null = null;

export async function loadData(): Promise<Occupation[]> {
  if (cachedData) return cachedData;
  const res = await fetch('./data.json');
  cachedData = await res.json() as Occupation[];
  return cachedData;
}

export function filterByRegion(data: Occupation[], region: RegionFilter): Occupation[] {
  if (region === 'all') return data;
  return data.filter(d => d.region === region);
}

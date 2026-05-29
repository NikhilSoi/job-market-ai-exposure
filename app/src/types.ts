export interface Occupation {
  slug: string;
  title: string;
  category: string;
  region: 'UK' | 'GCC' | 'South Asia';
  country: string;
  pay: number;
  pay_currency: string;
  jobs: number;
  outlook: number;
  outlook_desc: string;
  education: string;
  exposure: number;
  exposure_rationale: string;
}

export type Layer = 'outlook' | 'pay' | 'education' | 'exposure';
export type RegionFilter = 'all' | 'UK' | 'GCC' | 'South Asia';

import { useMemo } from 'react';
import type { Occupation, Layer } from '@/types';
import { generateStats, formatNumber, formatPay } from '@/utils/stats';

interface StatsPanelProps {
  data: Occupation[];
  layer: Layer;
}

export default function StatsPanel({ data, layer }: StatsPanelProps) {
  const stats = useMemo(() => generateStats(data, layer), [data, layer]);
  
  if (data.length === 0) return null;
  
  const maxHistJobs = Math.max(...stats.hist.map(h => h.jobs), 1);
  
  return (
    <div className="flex flex-wrap gap-3 mb-4">
      {/* Total Jobs */}
      <StatCard label="Total Jobs" value={formatNumber(stats.totalJobs)} />
      
      {/* Avg Metric */}
      {layer === 'outlook' && (
        <StatCard
          label="Avg. Outlook"
          value={`${stats.avgValue > 0 ? '+' : ''}${stats.avgValue.toFixed(1)}%`}
        />
      )}
      {layer === 'pay' && (
        <StatCard label="Avg. Pay" value={formatPay(stats.avgValue, 'USD')} />
      )}
      {layer === 'education' && (
        <StatCard label="Bachelor's+" value={`${stats.avgValue.toFixed(1)}%`} />
      )}
      {layer === 'exposure' && (
        <StatCard label="Avg. Exposure" value={`${stats.avgValue.toFixed(1)}/10`} />
      )}
      
      {/* Histogram */}
      <div className="bg-[#12121a] border border-[#2a2a35] rounded-lg p-3 min-w-[200px] flex-1">
        <div className="text-[#888894] text-[10px] uppercase tracking-wider mb-2">
          {layer === 'outlook' ? 'Jobs by Outlook' : layer === 'pay' ? 'Jobs by Pay' : layer === 'education' ? 'Jobs by Education' : 'Jobs by Exposure'}
        </div>
        <div className="flex gap-1 items-end h-10">
          {stats.hist.map((h, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
              <div
                className="w-full rounded-sm min-w-[20px]"
                style={{ height: `${Math.max(4, (h.jobs / maxHistJobs) * 32)}px`, backgroundColor: h.color }}
              />
              <span className="text-[9px] text-[#888894] leading-none">{h.label}</span>
            </div>
          ))}
        </div>
      </div>
      
      {/* Tiers */}
      <div className="bg-[#12121a] border border-[#2a2a35] rounded-lg p-3 min-w-[180px]">
        <div className="text-[#888894] text-[10px] uppercase tracking-wider mb-2">
          {layer === 'exposure' ? 'Exposure Tiers' : layer === 'pay' ? 'Pay Tiers' : layer === 'education' ? 'Education Levels' : 'Outlook Tiers'}
        </div>
        <div className="flex flex-col gap-1">
          {stats.tiers.map((t, i) => (
            <div key={i} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: t.color }} />
                <span className="text-[#e0e0e8]">{t.label}</span>
              </div>
              <span className="text-[#888894]">{formatNumber(t.jobs)} ({t.pct.toFixed(0)}%)</span>
            </div>
          ))}
        </div>
      </div>
      
      {/* Cross-tab */}
      {layer === 'outlook' && (
        <>
          <div className="bg-[#12121a] border border-[#2a2a35] rounded-lg p-3 min-w-[160px]">
            <div className="text-[#888894] text-[10px] uppercase tracking-wider mb-2">Outlook by Pay</div>
            {stats.byPay?.map((c, i) => (
              <div key={i} className="flex justify-between text-xs gap-3">
                <span className="text-[#888894]">{c.label}</span>
                <span className="text-[#e0e0e8]">{c.avgValue > 0 ? '+' : ''}{c.avgValue.toFixed(1)}%</span>
              </div>
            ))}
          </div>
          <div className="bg-[#12121a] border border-[#2a2a35] rounded-lg p-3 min-w-[160px]">
            <div className="text-[#888894] text-[10px] uppercase tracking-wider mb-2">Declining vs Growing</div>
            <div className="flex justify-between text-xs gap-3">
              <span className="text-[#e63946]">Declining</span>
              <span className="text-[#e63946]">{formatNumber(stats.declining ?? 0)}</span>
            </div>
            <div className="flex justify-between text-xs gap-3">
              <span className="text-[#2a9d8f]">Growing</span>
              <span className="text-[#2a9d8f]">{formatNumber(stats.growing ?? 0)}</span>
            </div>
          </div>
        </>
      )}
      
      {layer === 'pay' && (
        <>
          <div className="bg-[#12121a] border border-[#2a2a35] rounded-lg p-3 min-w-[160px]">
            <div className="text-[#888894] text-[10px] uppercase tracking-wider mb-2">Avg Pay by Education</div>
            {stats.byEdu?.slice(0, 4).map((c, i) => (
              <div key={i} className="flex justify-between text-xs gap-3">
                <span className="text-[#888894]">{c.label.slice(0, 12)}</span>
                <span className="text-[#e0e0e8]">{formatPay(c.avgValue, 'USD')}</span>
              </div>
            ))}
          </div>
          <div className="bg-[#12121a] border border-[#2a2a35] rounded-lg p-3 min-w-[160px]">
            <div className="text-[#888894] text-[10px] uppercase tracking-wider mb-2">Total Wages</div>
            <div className="text-[#e0e0e8] text-sm font-medium">${formatNumber(stats.totalWages)}</div>
          </div>
        </>
      )}
      
      {layer === 'education' && (
        <>
          <div className="bg-[#12121a] border border-[#2a2a35] rounded-lg p-3 min-w-[160px]">
            <div className="text-[#888894] text-[10px] uppercase tracking-wider mb-2">No Degree / HS Jobs</div>
            <div className="flex justify-between text-xs gap-3">
              <span className="text-[#888894]">No Degree</span>
              <span className="text-[#e0e0e8]">{formatNumber(stats.noDegree ?? 0)}</span>
            </div>
            <div className="flex justify-between text-xs gap-3">
              <span className="text-[#888894]">HS Only</span>
              <span className="text-[#e0e0e8]">{formatNumber(stats.hsOnly ?? 0)}</span>
            </div>
          </div>
          <div className="bg-[#12121a] border border-[#2a2a35] rounded-lg p-3 min-w-[160px]">
            <div className="text-[#888894] text-[10px] uppercase tracking-wider mb-2">Avg Pay by Edu</div>
            {stats.byEdu?.slice(4).map((c, i) => (
              <div key={i} className="flex justify-between text-xs gap-3">
                <span className="text-[#888894]">{c.label.slice(0, 12)}</span>
                <span className="text-[#e0e0e8]">{formatPay(c.avgValue, 'USD')}</span>
              </div>
            ))}
          </div>
        </>
      )}
      
      {layer === 'exposure' && (
        <>
          <div className="bg-[#12121a] border border-[#2a2a35] rounded-lg p-3 min-w-[160px]">
            <div className="text-[#888894] text-[10px] uppercase tracking-wider mb-2">Exposure by Pay Band</div>
            {stats.byPay?.map((c, i) => (
              <div key={i} className="flex justify-between text-xs gap-3">
                <span className="text-[#888894]">{c.label}</span>
                <span className="text-[#e0e0e8]">{c.avgValue.toFixed(1)}/10</span>
              </div>
            ))}
          </div>
          <div className="bg-[#12121a] border border-[#2a2a35] rounded-lg p-3 min-w-[160px]">
            <div className="text-[#888894] text-[10px] uppercase tracking-wider mb-2">Wages Exposed (7+)</div>
            <div className="text-[#e0e0e8] text-sm font-medium">${formatNumber(stats.highExposureWages ?? 0)}</div>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[#12121a] border border-[#2a2a35] rounded-lg p-3 min-w-[100px]">
      <div className="text-[#888894] text-[10px] uppercase tracking-wider mb-1">{label}</div>
      <div className="text-[#e0e0e8] text-lg font-semibold">{value}</div>
    </div>
  );
}

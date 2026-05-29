import { useEffect, useRef } from 'react';
import type { Occupation, Layer } from '@/types';
import { greenRedCSS, EDU_LEVELS } from '@/utils/colors';
import { formatPay, formatNumber } from '@/utils/stats';

interface TooltipProps {
  occupation: Occupation | null;
  layer: Layer;
  mouseX: number;
  mouseY: number;
}

export default function Tooltip({ occupation, layer, mouseX, mouseY }: TooltipProps) {
  const tooltipRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (!tooltipRef.current || !occupation) return;
    const el = tooltipRef.current;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    
    let x = mouseX + 16;
    let y = mouseY + 16;
    
    if (x + rect.width > vw - 10) x = mouseX - rect.width - 16;
    if (y + rect.height > vh - 10) y = mouseY - rect.height - 16;
    if (x < 10) x = 10;
    if (y < 10) y = 10;
    
    el.style.left = x + 'px';
    el.style.top = y + 'px';
  }, [mouseX, mouseY, occupation]);
  
  if (!occupation) return null;
  
  let colorBar: string;
  let highlightLabel: string;
  let highlightValue: string;
  
  switch (layer) {
    case 'outlook':
      colorBar = greenRedCSS(1 - (occupation.outlook + 12) / 24, 1);
      highlightLabel = 'Growth Outlook';
      highlightValue = `${occupation.outlook > 0 ? '+' : ''}${occupation.outlook}%`;
      break;
    case 'pay': {
      const minPay = 25000;
      const maxPay = 250000;
      const t = Math.max(0, Math.min(1, (Math.log(occupation.pay) - Math.log(minPay)) / (Math.log(maxPay) - Math.log(minPay))));
      colorBar = greenRedCSS(t, 1);
      highlightLabel = 'Median Pay';
      highlightValue = formatPay(occupation.pay, occupation.pay_currency);
      break;
    }
    case 'education': {
      const idx = EDU_LEVELS.indexOf(occupation.education);
      colorBar = greenRedCSS(idx / 7, 1);
      highlightLabel = 'Education';
      highlightValue = occupation.education;
      break;
    }
    case 'exposure':
      colorBar = greenRedCSS(occupation.exposure / 10, 1);
      highlightLabel = 'AI Exposure';
      highlightValue = `${occupation.exposure}/10`;
      break;
  }
  
  return (
    <div
      ref={tooltipRef}
      className="fixed z-50 pointer-events-none rounded-lg border border-[#2a2a35] bg-[#12121a] p-3 shadow-2xl max-w-xs"
      style={{ left: mouseX, top: mouseY }}
    >
      <h3 className="text-[#e0e0e8] font-semibold text-sm mb-1">{occupation.title}</h3>
      <div className="mb-2">
        <div className="flex items-center gap-2 text-xs mb-0.5">
          <span className="text-[#888894]">{highlightLabel}:</span>
          <span className="text-[#e0e0e8] font-medium">{highlightValue}</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-[#2a2a35] overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${(layer === 'outlook' ? (occupation.outlook + 12) / 24 : layer === 'exposure' ? occupation.exposure / 10 : layer === 'pay' ? Math.max(0, Math.min(1, (Math.log(occupation.pay) - Math.log(25000)) / (Math.log(250000) - Math.log(25000)))) : EDU_LEVELS.indexOf(occupation.education) / 7) * 100}%`, backgroundColor: colorBar }} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs">
        <div>
          <span className="text-[#888894]">Pay: </span>
          <span className="text-[#e0e0e8]">{formatPay(occupation.pay, occupation.pay_currency)}</span>
        </div>
        <div>
          <span className="text-[#888894]">Jobs: </span>
          <span className="text-[#e0e0e8]">{formatNumber(occupation.jobs)}</span>
        </div>
        <div>
          <span className="text-[#888894]">Outlook: </span>
          <span className="text-[#e0e0e8]">{occupation.outlook > 0 ? '+' : ''}{occupation.outlook}%</span>
        </div>
        <div>
          <span className="text-[#888894]">Education: </span>
          <span className="text-[#e0e0e8]">{occupation.education.split(' ')[0]}</span>
        </div>
        <div>
          <span className="text-[#888894]">Exposure: </span>
          <span className="text-[#e0e0e8]">{occupation.exposure}/10</span>
        </div>
        <div>
          <span className="text-[#888894]">Region: </span>
          <span className="text-[#e0e0e8]">{occupation.region}</span>
        </div>
      </div>
      {layer === 'exposure' && (
        <div className="mt-2 pt-2 border-t border-[#2a2a35] text-xs text-[#888894] italic">
          {occupation.exposure_rationale}
        </div>
      )}
    </div>
  );
}

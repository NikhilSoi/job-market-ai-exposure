import { useRef, useEffect, useCallback, useState } from 'react';
import type { Occupation, Layer } from '@/types';
import { squarify } from '@/utils/treemap';
import { greenRedCSS, EDU_LEVELS } from '@/utils/colors';

interface TreemapCanvasProps {
  data: Occupation[];
  layer: Layer;
  onHover: (occupation: Occupation | null, x: number, y: number) => void;
}

interface LayoutTile {
  occupation: Occupation;
  rx: number;
  ry: number;
  rw: number;
  rh: number;
}

const MARGIN = 12;
const GAP = 1.5;

function getColor(occ: Occupation, layer: Layer): string {
  switch (layer) {
    case 'outlook':
      return greenRedCSS(1 - (occ.outlook + 12) / 24, 1);
    case 'pay': {
      const minPay = 25000;
      const maxPay = 250000;
      const t = Math.max(0, Math.min(1, (Math.log(occ.pay) - Math.log(minPay)) / (Math.log(maxPay) - Math.log(minPay))));
      return greenRedCSS(t, 1);
    }
    case 'education': {
      const idx = EDU_LEVELS.indexOf(occ.education);
      return greenRedCSS((idx === -1 ? 3 : idx) / 7, 1);
    }
    case 'exposure':
      return greenRedCSS(occ.exposure / 10, 1);
    default:
      return '#666';
  }
}

function getSubInfo(occ: Occupation, layer: Layer): string {
  switch (layer) {
    case 'outlook':
      return `${occ.outlook > 0 ? '+' : ''}${occ.outlook}% · ${formatJobs(occ.jobs)}`;
    case 'pay':
      return `${occ.pay_currency === 'GBP' ? '£' : '$'}${(occ.pay / 1000).toFixed(0)}K · ${formatJobs(occ.jobs)}`;
    case 'education':
      return `${occ.education.split(' ')[0]} · ${formatJobs(occ.jobs)}`;
    case 'exposure':
      return `AI ${occ.exposure}/10 · ${formatJobs(occ.jobs)}`;
    default:
      return '';
  }
}

function formatJobs(n: number): string {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(0) + 'K';
  return n.toString();
}

export default function TreemapCanvas({ data, layer, onHover }: TreemapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const layoutRef = useRef<LayoutTile[]>([]);
  const hoveredRef = useRef<Occupation | null>(null);
  const rafRef = useRef<number>(0);
  
  const [canvasSize, setCanvasSize] = useState({ w: 800, h: 600 });
  
  // Compute layout
  const computeLayout = useCallback((): LayoutTile[] => {
    if (data.length === 0) return [];
    
    const cw = canvasSize.w;
    const ch = canvasSize.h;
    
    // Group by category
    const byCategory = new Map<string, Occupation[]>();
    for (const occ of data) {
      if (!byCategory.has(occ.category)) byCategory.set(occ.category, []);
      byCategory.get(occ.category)!.push(occ);
    }
    
    const categories = Array.from(byCategory.entries());
    categories.sort((a, b) => {
      const sumA = a[1].reduce((s, d) => s + d.jobs, 0);
      const sumB = b[1].reduce((s, d) => s + d.jobs, 0);
      return sumB - sumA;
    });
    
    const totalJobs = data.reduce((s, d) => s + d.jobs, 0);
    if (totalJobs === 0) return [];
    
    // Layout categories at top level
    const catItems = categories.map(([cat, occs]) => ({
      value: occs.reduce((s, d) => s + d.jobs, 0),
      category: cat,
      occupations: occs,
    }));
    
    const catRects = squarify(catItems, MARGIN, MARGIN, cw - MARGIN * 2, ch - MARGIN * 2);
    const tiles: LayoutTile[] = [];
    
    for (const catRect of catRects) {
      const occs = catRect.occupations as Occupation[];
      const catGap = GAP * 2;
      
      if (occs.length === 1) {
        const occ = occs[0];
        if (catRect.rw > catGap * 2 && catRect.rh > catGap * 2) {
          tiles.push({
            occupation: occ,
            rx: catRect.rx + catGap,
            ry: catRect.ry + catGap,
            rw: catRect.rw - catGap * 2,
            rh: catRect.rh - catGap * 2,
          });
        }
        continue;
      }
      
      // Sort occupations within category
      occs.sort((a, b) => b.jobs - a.jobs);
      
      const occItems = occs.map(occ => ({ value: occ.jobs, occupation: occ }));
      const innerX = catRect.rx + catGap;
      const innerY = catRect.ry + catGap + 14; // Space for label
      const innerW = catRect.rw - catGap * 2;
      const innerH = catRect.rh - catGap * 2 - 14;
      
      if (innerW <= 0 || innerH <= 0) continue;
      
      const occRects = squarify(occItems, innerX, innerY, innerW, innerH);
      
      for (const occRect of occRects) {
        const ogap = GAP;
        tiles.push({
          occupation: occRect.occupation as Occupation,
          rx: occRect.rx + ogap,
          ry: occRect.ry + ogap,
          rw: occRect.rw - ogap * 2,
          rh: occRect.rh - ogap * 2,
        });
      }
    }
    
    return tiles;
  }, [data, canvasSize]);
  
  // Draw
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvasSize.w * dpr;
    canvas.height = canvasSize.h * dpr;
    ctx.scale(dpr, dpr);
    
    // Clear
    ctx.clearRect(0, 0, canvasSize.w, canvasSize.h);
    
    const tiles = layoutRef.current;
    const hovered = hoveredRef.current;
    
    // Draw tiles
    for (const tile of tiles) {
      const { rx, ry, rw, rh } = tile;
      if (rw <= 0 || rh <= 0) continue;
      
      const isHovered = hovered?.slug === tile.occupation.slug;
      const color = getColor(tile.occupation, layer);
      
      ctx.fillStyle = color;
      ctx.strokeStyle = isHovered ? '#ffffff' : 'rgba(10,10,15,0.6)';
      ctx.lineWidth = isHovered ? 2 : 0.5;
      
      if (isHovered) {
        ctx.fillStyle = lightenColor(color, 15);
      }
      
      roundRect(ctx, rx, ry, rw, rh, 2);
      ctx.fill();
      ctx.stroke();
      
      // Label
      if (rw > 50 && rh > 18) {
        ctx.fillStyle = '#e0e0e8';
        ctx.font = `${isHovered ? 'bold' : 'normal'} 11px system-ui, -apple-system, sans-serif`;
        const title = truncateText(ctx, tile.occupation.title, rw - 8);
        ctx.fillText(title, rx + 4, ry + 14);
        
        if (rh > 30) {
          ctx.fillStyle = 'rgba(224,224,232,0.7)';
          ctx.font = '9px system-ui, -apple-system, sans-serif';
          const sub = getSubInfo(tile.occupation, layer);
          const subText = truncateText(ctx, sub, rw - 8);
          ctx.fillText(subText, rx + 4, ry + 26);
        }
      }
    }
  }, [layer, canvasSize]);
  
  // Recompute layout when data or size changes
  useEffect(() => {
    layoutRef.current = computeLayout();
    draw();
  }, [computeLayout, draw]);
  
  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const w = Math.max(400, rect.width);
      const h = w * 0.75;
      setCanvasSize({ w, h });
    };
    
    handleResize();
    
    const ro = new ResizeObserver(() => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(handleResize);
    });
    
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', handleResize);
    
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', handleResize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);
  
  // Redraw when layer changes
  useEffect(() => {
    layoutRef.current = computeLayout();
    draw();
  }, [layer, computeLayout, draw]);
  
  // Mouse handlers
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Find hovered tile
    let hovered: Occupation | null = null;
    for (let i = layoutRef.current.length - 1; i >= 0; i--) {
      const tile = layoutRef.current[i];
      if (x >= tile.rx && x <= tile.rx + tile.rw && y >= tile.ry && y <= tile.ry + tile.rh) {
        hovered = tile.occupation;
        break;
      }
    }
    
    const prev = hoveredRef.current;
    if (prev?.slug !== hovered?.slug) {
      hoveredRef.current = hovered;
      draw();
    }
    
    onHover(hovered, e.clientX, e.clientY);
  }, [draw, onHover]);
  
  const handleMouseLeave = useCallback(() => {
    hoveredRef.current = null;
    draw();
    onHover(null, 0, 0);
  }, [draw, onHover]);
  
  return (
    <div ref={containerRef} className="w-full rounded-lg border border-[#2a2a35] overflow-hidden bg-[#0a0a0f]">
      <canvas
        ref={canvasRef}
        style={{ width: canvasSize.w, height: canvasSize.h, display: 'block' }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      />
    </div>
  );
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  const metrics = ctx.measureText(text);
  if (metrics.width <= maxWidth) return text;
  
  let low = 0;
  let high = text.length;
  while (low < high) {
    const mid = Math.floor((low + high + 1) / 2);
    if (ctx.measureText(text.slice(0, mid) + '...').width <= maxWidth) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  return text.slice(0, low) + '...';
}

function lightenColor(hexOrRgba: string, amount: number): string {
  if (hexOrRgba.startsWith('rgba(')) {
    const match = hexOrRgba.match(/rgba\((\d+),(\d+),(\d+),([\d.]+)\)/);
    if (!match) return hexOrRgba;
    const r = Math.min(255, parseInt(match[1]) + amount);
    const g = Math.min(255, parseInt(match[2]) + amount);
    const b = Math.min(255, parseInt(match[3]) + amount);
    return `rgba(${r},${g},${b},${match[4]})`;
  }
  return hexOrRgba;
}

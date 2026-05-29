import { useState, useEffect, useCallback } from 'react';
import type { Occupation, Layer, RegionFilter } from '@/types';
import { loadData, filterByRegion } from '@/utils/data';
import Controls from '@/components/Controls';
import StatsPanel from '@/components/StatsPanel';
import TreemapCanvas from '@/components/TreemapCanvas';
import Tooltip from '@/components/Tooltip';
import './App.css';

export default function App() {
  const [data, setData] = useState<Occupation[]>([]);
  const [region, setRegion] = useState<RegionFilter>('all');
  const [layer, setLayer] = useState<Layer>('outlook');
  const [hoveredOccupation, setHoveredOccupation] = useState<Occupation | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData().then((d) => {
      setData(d);
      setLoading(false);
    });
  }, []);

  const filteredData = filterByRegion(data, region);

  const handleHover = useCallback((occupation: Occupation | null, x: number, y: number) => {
    setHoveredOccupation(occupation);
    setTooltipPos({ x, y });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-[#e0e0e8] text-lg">Loading data...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e0e0e8]">
      <div className="max-w-[1600px] mx-auto px-4 py-6">
        {/* Header */}
        <header className="mb-6">
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-[#e0e0e8]">Job Market AI Exposure Visualizer</h1>
            <a
              href="https://github.com/karpathy/jobs"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#888894] hover:text-[#e0e0e8] transition-colors text-sm"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
            </a>
          </div>
          <p className="text-sm text-[#888894] mb-3">
            Research tool visualizing {data.length} occupations from UK, GCC, and South Asia markets.
            Each rectangle's area is proportional to total employment. Color shows the selected metric.
          </p>
          <details className="text-sm text-[#888894]">
            <summary className="cursor-pointer hover:text-[#e0e0e8] transition-colors select-none">
              AI Exposure Scoring Rubric
            </summary>
            <div className="mt-2 p-3 bg-[#12121a] border border-[#2a2a35] rounded-lg text-xs space-y-1.5">
              <p>The AI Exposure score (0-10) estimates how much of an occupation's core tasks could be affected by AI automation and augmentation:</p>
              <ul className="list-disc pl-4 space-y-1">
                <li><strong className="text-[#2a9d8f]">0-1 Minimal:</strong> Physical work, hands-on care, or highly creative/original thinking. E.g., firefighters, therapists, surgeons.</li>
                <li><strong className="text-[#84cc16]">2-3 Low:</strong> Significant interpersonal interaction or complex physical tasks. E.g., teachers, HR managers, electricians.</li>
                <li><strong className="text-[#fbbf24]">4-5 Moderate:</strong> Mix of routine and judgment-based tasks. E.g., accountants, engineers, market analysts.</li>
                <li><strong className="text-[#f97316]">6-7 High:</strong> Data-heavy, language-based, or procedural work. E.g., paralegals, underwriters, programmers.</li>
                <li><strong className="text-[#e63946]">8-10 Very High:</strong> Highly automatable: data entry, standardized processing, simple analysis. E.g., data entry clerks, telemarketers.</li>
              </ul>
              <p className="pt-1">Scores are based on analysis of task descriptions, skill requirements, and the current capabilities of LLMs and multimodal AI systems.</p>
            </div>
          </details>
        </header>

        {/* Controls */}
        <Controls region={region} layer={layer} onRegionChange={setRegion} onLayerChange={setLayer} />

        {/* Statistics */}
        <StatsPanel data={filteredData} layer={layer} />

        {/* Treemap */}
        <TreemapCanvas data={filteredData} layer={layer} onHover={handleHover} />

        {/* Tooltip */}
        <Tooltip occupation={hoveredOccupation} layer={layer} mouseX={tooltipPos.x} mouseY={tooltipPos.y} />

        {/* Footer */}
        <footer className="mt-6 text-center text-xs text-[#888894]">
          <p>
            Data covers 355 occupations across UK, GCC, and South Asia markets.
            Inspired by <a href="https://karpathy.ai/jobs" target="_blank" rel="noopener noreferrer" className="underline hover:text-[#e0e0e8]">karpathy/jobs</a>.
            AI Exposure scores are LLM-generated estimates, not rigorous predictions.
          </p>
        </footer>
      </div>
    </div>
  );
}

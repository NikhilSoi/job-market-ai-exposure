import type { Layer, RegionFilter } from '@/types';

interface ControlsProps {
  region: RegionFilter;
  layer: Layer;
  onRegionChange: (r: RegionFilter) => void;
  onLayerChange: (l: Layer) => void;
}

const regions: { label: string; value: RegionFilter }[] = [
  { label: 'All Regions', value: 'all' },
  { label: 'UK', value: 'UK' },
  { label: 'GCC', value: 'GCC' },
  { label: 'South Asia', value: 'South Asia' },
];

const layers: { label: string; value: Layer }[] = [
  { label: 'Growth Outlook', value: 'outlook' },
  { label: 'Median Pay', value: 'pay' },
  { label: 'Education', value: 'education' },
  { label: 'AI Exposure', value: 'exposure' },
];

export default function Controls({ region, layer, onRegionChange, onLayerChange }: ControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-4 mb-4">
      <div className="flex items-center gap-1.5">
        <span className="text-[#888894] text-xs mr-1">Region</span>
        {regions.map(r => (
          <button
            key={r.value}
            onClick={() => onRegionChange(r.value)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              region === r.value
                ? 'bg-[#e0e0e8] text-[#0a0a0f]'
                : 'bg-[#1a1a24] text-[#888894] hover:text-[#e0e0e8] hover:bg-[#22222e]'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
      
      <div className="w-px h-6 bg-[#2a2a35]" />
      
      <div className="flex items-center gap-1.5">
        <span className="text-[#888894] text-xs mr-1">Layer</span>
        {layers.map(l => (
          <button
            key={l.value}
            onClick={() => onLayerChange(l.value)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              layer === l.value
                ? 'bg-[#e0e0e8] text-[#0a0a0f]'
                : 'bg-[#1a1a24] text-[#888894] hover:text-[#e0e0e8] hover:bg-[#22222e]'
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
      
      <div className="w-px h-6 bg-[#2a2a35]" />
      
      <GradientLegend layer={layer} />
    </div>
  );
}

function GradientLegend({ layer }: { layer: Layer }) {
  let leftLabel: string;
  let rightLabel: string;
  let gradient: string;
  
  switch (layer) {
    case 'outlook':
      leftLabel = 'Declining';
      rightLabel = 'Growing';
      gradient = 'linear-gradient(to right, #e63946, #f4a261, #2a9d8f)';
      break;
    case 'pay':
      leftLabel = 'Low';
      rightLabel = 'High';
      gradient = 'linear-gradient(to right, #e63946, #f4a261, #2a9d8f)';
      break;
    case 'education':
      leftLabel = 'No Degree';
      rightLabel = 'Doctoral';
      gradient = 'linear-gradient(to right, #2a9d8f, #f4a261, #e63946)';
      break;
    case 'exposure':
      leftLabel = 'Low';
      rightLabel = 'High';
      gradient = 'linear-gradient(to right, #2a9d8f, #f4a261, #e63946)';
      break;
  }
  
  return (
    <div className="flex items-center gap-2">
      <span className="text-[#888894] text-xs">{leftLabel}</span>
      <div className="w-24 h-2 rounded-full" style={{ background: gradient }} />
      <span className="text-[#888894] text-xs">{rightLabel}</span>
    </div>
  );
}

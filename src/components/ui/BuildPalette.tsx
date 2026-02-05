import { useGameStore } from '../../stores/gameStore';
import { BUILDING_DEFS } from '../../constants';
import type { BuildingType } from '../../types';

interface BuildPaletteProps {
  availableBuildings: BuildingType[];
}

// SVG icons for tools
const ToolIcons: Record<string, JSX.Element> = {
  conveyor: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M4 12l8-8v5h8v6h-8v5z" />
    </svg>
  ),
  splitter: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 4v6H4v4h8v6l8-8-8-8z" />
      <path d="M12 2L4 12l8 10v-8h8v-4h-8V2z" opacity="0.5" />
    </svg>
  ),
  merger: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M20 12l-8-8v5H4v6h8v5z" />
    </svg>
  ),
  mitochondria: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <ellipse cx="12" cy="12" rx="10" ry="6" stroke="currentColor" strokeWidth="2" fill="none" />
      <ellipse cx="12" cy="12" rx="7" ry="4" stroke="currentColor" strokeWidth="1" fill="none" />
    </svg>
  ),
  ribosome: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="8" r="6" stroke="currentColor" strokeWidth="2" fill="none" />
      <circle cx="12" cy="17" r="5" stroke="currentColor" strokeWidth="2" fill="none" />
    </svg>
  ),
  delete: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 6l12 12M6 18L18 6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  ),
};

export function BuildPalette({ availableBuildings }: BuildPaletteProps) {
  const selectedTool = useGameStore((state) => state.selectedTool);
  const setSelectedTool = useGameStore((state) => state.setSelectedTool);
  const canAfford = useGameStore((state) => state.canAfford);

  const tools: (BuildingType | 'delete')[] = [...availableBuildings, 'delete'];

  const getToolLabel = (tool: BuildingType | 'delete') => {
    if (tool === 'delete') return 'DELETE';
    return BUILDING_DEFS[tool]?.name?.toUpperCase() || tool.toUpperCase();
  };

  const getToolCost = (tool: BuildingType | 'delete') => {
    if (tool === 'delete') return '';
    const def = BUILDING_DEFS[tool];
    if (!def) return '';
    if (def.cost.atp === 0 && def.cost.proteins === 0) return 'FREE';
    const parts = [];
    if (def.cost.atp > 0) parts.push(`${def.cost.atp} ATP`);
    if (def.cost.proteins > 0) parts.push(`${def.cost.proteins} P`);
    return parts.join(' + ');
  };

  const isAffordable = (tool: BuildingType | 'delete') => {
    if (tool === 'delete') return true;
    return canAfford(tool);
  };

  return (
    <div className="flex justify-center py-2 flex-shrink-0">
      <div className="flex gap-1.5 bg-bg-surface border border-grid-border rounded-md px-2 py-2">
      {tools.map((tool, index) => {
        const selected = selectedTool === tool;
        const affordable = isAffordable(tool);

        return (
          <button
            key={tool}
            onClick={() => setSelectedTool(selected ? null : tool)}
            disabled={!affordable}
            className={`
              w-14 h-[66px] flex flex-col items-center justify-center gap-0.5 p-1
              rounded-sm border-2 cursor-pointer transition-all duration-150
              ${selected ? 'bg-bg-surface border-primary' : 'bg-bg-elevated border-grid-border hover:bg-bg-surface'}
              ${!affordable ? 'opacity-40' : ''}
            `}
            title={`${getToolLabel(tool)} (${index + 1})`}
          >
            <div className={`w-5 h-5 ${selected ? 'text-primary' : 'text-text-dim'}`}>
              {ToolIcons[tool]}
            </div>
            <div className={`text-[8px] uppercase leading-tight ${selected ? 'text-primary' : 'text-text-dim'}`}>
              {getToolLabel(tool)}
            </div>
            {tool !== 'delete' && (
              <div className="text-[7px] text-grid-border leading-tight">{getToolCost(tool)}</div>
            )}
          </button>
        );
      })}
      </div>
    </div>
  );
}

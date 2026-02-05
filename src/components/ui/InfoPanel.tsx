import { useGameStore } from '../../stores/gameStore';
import type { LevelConfig } from '../../types';
import { WASTE_CAP } from '../../constants';

const RESOURCE_LABELS: Record<string, string> = {
  atp: 'ATP',
  rawProtein: 'Proteins',
};

interface InfoPanelProps {
  level: LevelConfig;
  onInfoClick: () => void;
  onBack: () => void;
}

export function InfoPanel({ level, onInfoClick, onBack }: InfoPanelProps) {
  const resources = useGameStore((state) => state.resources);
  const elapsedTime = useGameStore((state) => state.elapsedTime);
  const goalProgress = useGameStore((state) => state.goalProgress);

  const progressPercent = Math.min(100, (goalProgress / level.goal.amount) * 100);
  const goalLabel = RESOURCE_LABELS[level.goal.resource] || level.goal.resource;

  // Format time as M:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Get waste status class
  const getWasteStatus = () => {
    if (resources.waste >= WASTE_CAP) return 'text-error';
    if (resources.waste >= WASTE_CAP * 0.8) return 'text-warning';
    return 'text-waste';
  };

  // Get event status text
  const getEventsDisplay = () => {
    const lines: string[] = [];

    for (const event of level.events) {
      const endTime = event.startTime + event.duration;
      const eventName = event.type.charAt(0).toUpperCase() + event.type.slice(1);

      if (elapsedTime < event.startTime) {
        const timeUntil = Math.ceil(event.startTime - elapsedTime);
        lines.push(`${eventName} in ${timeUntil}s`);
      } else if (elapsedTime < endTime) {
        const timeLeft = Math.ceil(endTime - elapsedTime);
        lines.push(`${eventName} (${timeLeft}s left)`);
      } else {
        lines.push(`${eventName} ended`);
      }
    }

    return lines.join('\n');
  };

  // Check if this level uses raw proteins
  const showRawProtein = level.availableBuildings.includes('ribosome');

  return (
    <div className="w-48 bg-bg-surface border-l border-grid-border p-4 flex flex-col gap-2.5 h-full overflow-y-auto">
      <div className="flex items-center justify-center gap-2">
        <h3 className="text-lg text-primary text-center m-0">{level.name}</h3>
        <button
          onClick={onInfoClick}
          className="w-6 h-6 rounded-full border border-primary text-primary text-xs flex items-center justify-center hover:bg-bg-elevated flex-shrink-0"
        >
          i
        </button>
      </div>

      <div className="flex flex-col gap-1">
        <div className="text-xs text-text-dim mt-2.5">GOAL</div>
        <div className="text-sm text-white">
          {Math.floor(goalProgress)} / {level.goal.amount} {goalLabel}
        </div>
        <div className="w-full h-2.5 bg-grid-border rounded overflow-hidden">
          <div
            className="h-full bg-primary transition-[width] duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <div className="text-xs text-text-dim mt-2.5">RESOURCES</div>
        <div className="text-sm text-atp">ATP: {Math.floor(resources.atp)}</div>
        <div className="text-sm text-proteins">Proteins: {resources.proteins}</div>
        {showRawProtein && (
          <div className="text-sm text-raw-protein">Raw Protein: {Math.floor(resources.rawProtein)}</div>
        )}
        <div className={`text-sm ${getWasteStatus()}`}>
          Waste: {Math.floor(resources.waste)} / {WASTE_CAP}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <div className="text-xs text-text-dim mt-2.5">TIME</div>
        <div className="text-2xl font-mono text-white">{formatTime(elapsedTime)}</div>
      </div>

      {level.events.length > 0 && (
        <div className="flex flex-col gap-1">
          <div className="text-xs text-text-dim mt-2.5">EVENTS</div>
          <div className="text-xs text-text-dim whitespace-pre-line leading-relaxed">
            {getEventsDisplay()}
          </div>
        </div>
      )}

      <div className="mt-auto pt-4">
        <button
          className="btn btn-secondary text-sm w-full px-3 py-1.5"
          onClick={onBack}
        >
          &lt; BACK
        </button>
      </div>
    </div>
  );
}

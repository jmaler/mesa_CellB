import type { LevelConfig } from '../../types';
import { BUILDING_DEFS } from '../../constants';

interface LevelInfoModalProps {
  level: LevelConfig;
  onClose: () => void;
}

const RESOURCE_LABELS: Record<string, string> = {
  atp: 'ATP',
  rawProtein: 'Proteins',
  glucose: 'Glucose',
  oxygen: 'Oxygen',
  aminoAcid: 'Amino Acids',
};

const BUILDING_DESCRIPTIONS: Record<string, string> = {
  conveyor: 'Moves resources in one direction. Click placed conveyors to rotate.',
  splitter: 'Takes input from one side, splits to two perpendicular outputs.',
  merger: 'Combines two perpendicular inputs into one output.',
  mitochondria: 'Converts glucose + oxygen into ATP. Needs both connected. 2\u00d72 size.',
  ribosome: 'Converts amino acids into proteins. 1\u00d72 size.',
};

const EVENT_DESCRIPTIONS: Record<string, string> = {
  exercise: 'Drains 3 ATP/sec',
  meal: 'All inputs \u00d72',
  fasting: 'All inputs halved',
};

export function LevelInfoModal({ level, onClose }: LevelInfoModalProps) {
  const goalLabel = RESOURCE_LABELS[level.goal.resource] || level.goal.resource;

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-bg-surface border-2 border-primary rounded-lg p-6 flex flex-col gap-4 w-[95%] max-w-[100%] md:max-w-[680px] max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl text-primary text-center">{level.name}</h2>

        <p className="text-sm text-white leading-relaxed">{level.description}</p>

        <div className="border-t border-grid-border pt-3">
          <div className="text-xs text-text-dim uppercase mb-1">Goal</div>
          <div className="text-sm text-atp">
            Produce {level.goal.amount} {goalLabel}
          </div>
        </div>

        <div className="border-t border-grid-border pt-3">
          <div className="text-xs text-text-dim uppercase mb-2">Available Buildings</div>
          <div className="flex flex-col gap-2">
            {level.availableBuildings.map((type) => {
              const def = BUILDING_DEFS[type];
              const desc = BUILDING_DESCRIPTIONS[type] || '';
              const costParts = [];
              if (def.cost.atp > 0) costParts.push(`${def.cost.atp} ATP`);
              if (def.cost.proteins > 0) costParts.push(`${def.cost.proteins} P`);
              const costStr = costParts.length > 0 ? costParts.join(' + ') : 'FREE';

              return (
                <div key={type} className="flex flex-col gap-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-white font-medium">{def.name}</span>
                    <span className="text-xs text-text-dim">{costStr}</span>
                  </div>
                  <span className="text-xs text-text-dim leading-snug">{desc}</span>
                </div>
              );
            })}
          </div>
        </div>

        {level.events.length > 0 && (
          <div className="border-t border-grid-border pt-3">
            <div className="text-xs text-text-dim uppercase mb-2">Events</div>
            <div className="flex flex-col gap-1">
              {level.events.map((event, i) => {
                const name = event.type.charAt(0).toUpperCase() + event.type.slice(1);
                const mins = Math.floor(event.startTime / 60);
                const secs = event.startTime % 60;
                const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;
                const desc = EVENT_DESCRIPTIONS[event.type] || '';

                return (
                  <div key={i} className="text-sm">
                    <span className="text-warning">{timeStr}</span>
                    <span className="text-white"> {name}</span>
                    <span className="text-text-dim"> ({event.duration}s) — {desc}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <button
          className="btn btn-primary mt-2 text-sm self-center"
          onClick={onClose}
        >
          GOT IT
        </button>
      </div>
    </div>
  );
}

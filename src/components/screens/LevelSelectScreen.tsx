import { useNavigate } from 'react-router-dom';
import { LEVELS, WORLD_1_LEVELS, WORLD_2_LEVELS } from '../../data/levels';
import { useGameStore } from '../../stores/gameStore';

export function LevelSelectScreen() {
  const navigate = useNavigate();
  const { levelStars, isLevelUnlocked } = useGameStore();

  const handleLevelClick = (levelId: string) => {
    if (isLevelUnlocked(levelId)) {
      navigate(`/game/${levelId}`);
    }
  };

  const renderStars = (count: number) => {
    return (
      <span className={count > 0 ? 'text-gold' : 'text-grid-border'}>
        {'★'.repeat(count)}{'☆'.repeat(3 - count)}
      </span>
    );
  };

  const renderLevelGrid = (levelIds: string[]) => (
    <div className="grid grid-cols-2 gap-4">
      {levelIds.map((levelId) => {
        const level = LEVELS[levelId];
        const unlocked = isLevelUnlocked(levelId);
        const stars = levelStars[levelId] || 0;

        return (
          <button
            key={levelId}
            onClick={() => handleLevelClick(levelId)}
            disabled={!unlocked}
            className={`
              w-44 h-32 rounded-lg border-2 flex flex-col items-center justify-center gap-2
              transition-all duration-150
              ${unlocked
                ? 'bg-bg-surface border-primary hover:bg-bg-elevated cursor-pointer'
                : 'bg-bg-deep border-grid-border opacity-60 cursor-default'}
            `}
          >
            <span className={`text-xl ${unlocked ? 'text-white' : 'text-grid-border'}`}>
              Level {levelId}
            </span>
            <span className={`text-sm ${unlocked ? 'text-text-dim' : 'text-grid-border'}`}>
              {level.name}
            </span>
            <span className="text-xl">
              {renderStars(stars)}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="w-full h-full flex flex-col items-center justify-start gap-6 pt-16 overflow-y-auto pb-8">
      <button
        className="absolute top-4 left-4 btn btn-secondary text-sm px-3 py-1.5"
        onClick={() => navigate('/')}
      >
        &lt; BACK
      </button>

      <h2 className="text-3xl text-primary">WORLD 1: ENERGY</h2>
      <p className="text-text-dim -mt-4">Cellular Respiration</p>
      {renderLevelGrid(WORLD_1_LEVELS)}

      <h2 className="text-3xl text-primary mt-6">WORLD 2: PROTEINS</h2>
      <p className="text-text-dim -mt-4">Protein Synthesis</p>
      {renderLevelGrid(WORLD_2_LEVELS)}
    </div>
  );
}

import { useEffect, useState } from 'react';

interface VictoryDialogProps {
  time: number;
  optimalTime: number;
  stars: number;
  hasNextLevel: boolean;
  onLevels: () => void;
  onNext: () => void;
}

export function VictoryDialog({
  time,
  optimalTime,
  stars,
  hasNextLevel,
  onLevels,
  onNext,
}: VictoryDialogProps) {
  const [animatedStars, setAnimatedStars] = useState(0);

  // Animate stars appearing
  useEffect(() => {
    const delays = [300, 600, 900];
    const timers: ReturnType<typeof setTimeout>[] = [];

    for (let i = 0; i < stars; i++) {
      timers.push(
        setTimeout(() => {
          setAnimatedStars(i + 1);
        }, delays[i])
      );
    }

    return () => timers.forEach(clearTimeout);
  }, [stars]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-bg-surface border-2 border-primary rounded-lg p-8 flex flex-col items-center gap-4 min-w-[300px]">
        <h2 className="text-3xl text-primary">LEVEL COMPLETE!</h2>

        <div className="text-lg text-white">Time: {formatTime(time)}</div>
        <div className="text-sm text-text-dim">Optimal: {formatTime(optimalTime)}</div>

        <div className="flex gap-2.5 my-2.5">
          {[1, 2, 3].map((i) => (
            <span
              key={i}
              className={`text-4xl transition-all duration-300 ${
                i <= animatedStars ? 'text-gold animate-star-pop' : 'text-grid-border'
              }`}
              style={{
                animationDelay: `${(i - 1) * 300}ms`,
              }}
            >
              {i <= animatedStars ? '★' : '☆'}
            </span>
          ))}
        </div>

        <div className="flex gap-4 mt-2.5">
          <button className="btn btn-secondary" onClick={onLevels}>
            LEVELS
          </button>
          {hasNextLevel && (
            <button className="btn btn-primary" onClick={onNext}>
              NEXT
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { useGameStore } from '../stores/gameStore';
import { TICK_RATE } from '../constants';

export function useSimulationLoop() {
  const { isRunning, isPaused, tick, updateParticles, start } = useGameStore();
  const lastTickRef = useRef<number>(0);
  const lastFrameRef = useRef<number>(0);
  const tickInterval = 1000 / TICK_RATE;

  // Auto-start the game when loaded
  useEffect(() => {
    const { levelConfig, isRunning } = useGameStore.getState();
    if (levelConfig && !isRunning) {
      start();
    }
  }, [start]);

  useEffect(() => {
    if (!isRunning || isPaused) return;

    let animationId: number;

    const gameLoop = (timestamp: number) => {
      // Initialize refs on first frame
      if (lastTickRef.current === 0) {
        lastTickRef.current = timestamp;
        lastFrameRef.current = timestamp;
      }

      // Business logic tick at fixed rate
      const tickElapsed = timestamp - lastTickRef.current;
      if (tickElapsed >= tickInterval) {
        tick();
        lastTickRef.current = timestamp;

        // Update elapsed time in store
        useGameStore.setState((state) => ({
          elapsedTime: state.elapsedTime + tickInterval / 1000,
        }));
      }

      // Animation update every frame
      const frameDelta = timestamp - lastFrameRef.current;
      if (frameDelta > 0) {
        updateParticles(frameDelta / 1000);
        lastFrameRef.current = timestamp;
      }

      animationId = requestAnimationFrame(gameLoop);
    };

    animationId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animationId);
      lastTickRef.current = 0;
      lastFrameRef.current = 0;
    };
  }, [isRunning, isPaused, tick, updateParticles, tickInterval]);
}

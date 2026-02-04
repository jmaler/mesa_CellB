interface GameProgress {
  levelStars: Record<string, number>;
  levelTimes: Record<string, number>;
}

const STORAGE_KEY = 'cell_conveyor_progress';

export class StorageService {
  private static instance: StorageService;
  private progress: GameProgress;

  private constructor() {
    this.progress = this.load();
  }

  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  private load(): GameProgress {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch {
      // Ignore parse errors
    }
    return { levelStars: {}, levelTimes: {} };
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    } catch {
      // Ignore save errors (e.g., quota exceeded)
    }
  }

  getProgress(): GameProgress {
    return this.progress;
  }

  saveLevelResult(levelId: string, time: number, stars: number): void {
    const existing = this.progress.levelStars[levelId] || 0;
    const existingTime = this.progress.levelTimes[levelId] || Infinity;

    // Only save if better
    if (stars > existing) {
      this.progress.levelStars[levelId] = stars;
    }
    if (time < existingTime) {
      this.progress.levelTimes[levelId] = time;
    }
    this.save();
  }

  clearProgress(): void {
    this.progress = { levelStars: {}, levelTimes: {} };
    this.save();
  }
}

import Phaser from 'phaser';
import type { LevelConfig, ResourceState, GridPos, BuildingType, Direction, SimState, Particle } from '../types';
import { Grid } from '../game/Grid';
import { Building } from '../game/Building';
import { Port } from '../game/Port';
import { ConnectionGraph } from '../game/ConnectionGraph';
import { BUILDING_DEFS, TICK_RATE, WASTE_CAP } from '../constants';

let nextBuildingId = 1;
let nextParticleId = 1;

export class SimulationManager {
  private scene: Phaser.Scene;
  private levelConfig: LevelConfig;

  // Core state
  grid: Grid;
  private buildings: Map<string, Building> = new Map();
  private ports: Port[] = [];
  private connectionGraph: ConnectionGraph;

  // Resources
  private resources: ResourceState;

  // Timing
  private running: boolean = false;
  private paused: boolean = false;
  private elapsedTime: number = 0;
  private lastTickTime: number = 0;
  private tickInterval: number; // ms between ticks

  // Events
  private activeEvents: Set<string> = new Set();

  // Particles (visual only)
  particles: Particle[] = [];

  // Cached paths from ports (includes partial paths that don't reach mitochondria)
  private portPaths: Map<Port, { path: GridPos[], targetId: string | null }[]> = new Map();
  private pathsDirty: boolean = true;

  // Goal
  private goalProgress: number = 0;

  constructor(scene: Phaser.Scene, levelConfig: LevelConfig) {
    this.scene = scene;
    this.levelConfig = levelConfig;
    this.tickInterval = 1000 / TICK_RATE;

    // Initialize grid
    const { width, height } = scene.scale;
    this.grid = new Grid(levelConfig.gridWidth, levelConfig.gridHeight, width, height);

    // Initialize resources
    this.resources = { ...levelConfig.startingResources };

    // Initialize connection graph
    this.connectionGraph = new ConnectionGraph(this.grid);

    // Create ports
    for (const portConfig of levelConfig.ports) {
      const port = new Port(scene, this.grid, portConfig);
      this.ports.push(port);
    }

    // Create preplaced buildings
    for (const buildingData of levelConfig.preplacedBuildings) {
      this.createBuilding(
        buildingData.type,
        { x: buildingData.x, y: buildingData.y },
        buildingData.direction || 'right',
        true
      );
    }
  }

  start(): void {
    this.running = true;
    this.paused = false;
    this.lastTickTime = Date.now();
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
    this.lastTickTime = Date.now();
  }

  // Main update - called every frame
  update(_time: number, delta: number): void {
    if (!this.running || this.paused) return;

    const now = Date.now();
    const elapsed = now - this.lastTickTime;

    // Update elapsed time
    this.elapsedTime += delta / 1000;

    // Business logic tick at fixed rate
    if (elapsed >= this.tickInterval) {
      this.tick();
      this.lastTickTime = now;
    }

    // Update particles every frame for smooth animation
    this.updateParticles(delta / 1000);
  }

  private tick(): void {
    // Rebuild connections if dirty
    this.connectionGraph.rebuild(this.ports, this.buildings);

    // Rebuild paths if connections changed
    if (this.pathsDirty) {
      this.rebuildPaths();
      this.pathsDirty = false;
    }

    // Update events
    this.updateEvents();

    // Process ports - spawn resources
    for (const port of this.ports) {
      const multiplier = this.getInputMultiplier();
      const spawned = port.tick((1 / TICK_RATE) * multiplier);
      if (spawned > 0) {
        this.spawnParticles(port, spawned);
      }
    }

    // Process organelles
    this.processOrganelles();

    // Apply maintenance drain from events
    const maintenanceDrain = this.getMaintenanceDrain();
    if (maintenanceDrain > 0) {
      this.resources.atp = Math.max(0, this.resources.atp - maintenanceDrain / TICK_RATE);
    }

    // Update goal progress
    this.goalProgress = this.resources[this.levelConfig.goal.resource as keyof ResourceState] || 0;
  }

  private processOrganelles(): void {
    // Check waste overflow - stop all production
    if (this.resources.waste >= WASTE_CAP) {
      return;
    }

    for (const [id, building] of this.buildings) {
      if (building.type !== 'mitochondria') continue;

      const def = BUILDING_DEFS.mitochondria;
      const requiredInputs = def.inputs as unknown as string[];

      // Check if connected to all required inputs
      const connected = this.connectionGraph.hasAllInputs(id, requiredInputs as any);

      // Update visual state
      building.setActive(connected, this.grid);

      if (connected) {
        // Produce ATP and waste
        this.resources.atp += def.production.atp;
        this.resources.waste += def.production.waste;
      }
    }
  }

  private updateEvents(): void {
    this.activeEvents.clear();

    for (const event of this.levelConfig.events) {
      const endTime = event.startTime + event.duration;
      if (this.elapsedTime >= event.startTime && this.elapsedTime < endTime) {
        this.activeEvents.add(event.type);
      }
    }
  }

  private getInputMultiplier(): number {
    // Meal event doubles input rates
    if (this.activeEvents.has('meal')) {
      return 2;
    }
    return 1;
  }

  private getMaintenanceDrain(): number {
    // Exercise event adds ATP drain
    if (this.activeEvents.has('exercise')) {
      return 3; // 3 ATP/sec
    }
    return 0;
  }

  // Rebuild cached paths from ports to mitochondria
  private rebuildPaths(): void {
    this.portPaths.clear();

    for (const port of this.ports) {
      const paths = this.tracePathsFromPort(port);
      this.portPaths.set(port, paths);
    }
  }

  // BFS to find all paths from a port (including partial paths)
  private tracePathsFromPort(port: Port): { path: GridPos[], targetId: string | null }[] {
    const results: { path: GridPos[], targetId: string | null }[] = [];

    // BFS with path tracking
    interface QueueItem {
      pos: GridPos;
      path: GridPos[];
    }

    const visited = new Set<string>();
    const queue: QueueItem[] = [{ pos: port.gridPos, path: [] }];

    while (queue.length > 0) {
      const { pos, path } = queue.shift()!;
      const key = `${pos.x},${pos.y}`;

      if (visited.has(key)) continue;
      visited.add(key);

      if (!this.grid.isValidPos(pos)) continue;

      const building = this.grid.getAt(pos);
      if (!building) continue;

      const newPath = [...path, pos];

      // If it's a mitochondria, record the complete path
      if (building.type === 'mitochondria') {
        results.push({ path: newPath, targetId: building.id });
        continue; // Don't continue through organelles
      }

      // It's a transport building - follow its outputs
      const outputs = building.getOutputCells();
      let hasValidOutput = false;

      for (const output of outputs) {
        if (this.grid.isValidPos(output)) {
          const targetBuilding = this.grid.getAt(output);
          if (targetBuilding && this.canReceiveFrom(targetBuilding, pos)) {
            queue.push({ pos: output, path: newPath });
            hasValidOutput = true;
          }
        }
      }

      // If this is a dead end (no valid outputs), record as partial path
      if (!hasValidOutput && newPath.length > 0) {
        results.push({ path: newPath, targetId: null });
      }
    }

    return results;
  }

  // Check if a building can receive input from a source position
  private canReceiveFrom(building: Building, sourcePos: GridPos): boolean {
    if (building.type === 'mitochondria') {
      return true;
    }
    const inputs = building.getInputCells();
    return inputs.some(inp => inp.x === sourcePos.x && inp.y === sourcePos.y);
  }

  private spawnParticles(port: Port, count: number): void {
    const paths = this.portPaths.get(port);
    if (!paths || paths.length === 0) return; // No valid path

    const portPixel = port.getPixelPos();

    for (let i = 0; i < count; i++) {
      // Pick a random path if multiple exist (for splitters)
      const pathInfo = paths[Math.floor(Math.random() * paths.length)];

      // Convert grid path to pixel path
      const pixelPath = pathInfo.path.map(pos => {
        const pixel = this.grid.gridToPixel(pos);
        return { x: pixel.x, y: pixel.y };
      });

      // Add slight randomness to spawn time for visual variety
      const particle: Particle = {
        id: nextParticleId++,
        type: port.type,
        x: portPixel.x,
        y: portPixel.y,
        startX: portPixel.x,
        startY: portPixel.y,
        path: pixelPath,
        pathIndex: 0,
        segmentProgress: -i * 0.3 // Stagger particles slightly
      };

      this.particles.push(particle);
    }
  }

  private updateParticles(deltaSeconds: number): void {
    const speed = 3; // Cells per second (faster for better visual flow)

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];

      // Update segment progress
      p.segmentProgress += speed * deltaSeconds;

      // Handle negative progress (staggered spawn)
      if (p.segmentProgress < 0) {
        continue;
      }

      // Move through path segments
      while (p.segmentProgress >= 1 && p.pathIndex < p.path.length) {
        p.segmentProgress -= 1;
        p.pathIndex++;
      }

      // Check if reached end of path
      if (p.pathIndex >= p.path.length) {
        this.particles.splice(i, 1);
        continue;
      }

      // Calculate current position
      let fromX: number, fromY: number;
      if (p.pathIndex === 0) {
        // First segment: from port to first path cell
        fromX = p.startX;
        fromY = p.startY;
      } else {
        fromX = p.path[p.pathIndex - 1].x;
        fromY = p.path[p.pathIndex - 1].y;
      }

      const toX = p.path[p.pathIndex].x;
      const toY = p.path[p.pathIndex].y;

      const progress = Math.min(1, Math.max(0, p.segmentProgress));
      p.x = fromX + (toX - fromX) * progress;
      p.y = fromY + (toY - fromY) * progress;
    }
  }

  // Building placement
  canPlace(type: BuildingType, pos: GridPos): boolean {
    // Check grid space
    if (!this.grid.canPlace(type, pos)) {
      return false;
    }

    // Check resources
    const def = BUILDING_DEFS[type];
    if (this.resources.atp < def.cost.atp || this.resources.proteins < def.cost.proteins) {
      return false;
    }

    return true;
  }

  placeBuilding(type: BuildingType, pos: GridPos, direction: Direction = 'right'): boolean {
    if (!this.canPlace(type, pos)) {
      return false;
    }

    // Deduct cost
    const def = BUILDING_DEFS[type];
    this.resources.atp -= def.cost.atp;
    this.resources.proteins -= def.cost.proteins;

    // Create building
    this.createBuilding(type, pos, direction, false);
    return true;
  }

  private createBuilding(type: BuildingType, pos: GridPos, direction: Direction, isPreplaced: boolean): Building {
    const id = `building_${nextBuildingId++}`;
    const building = new Building(this.scene, this.grid, id, type, pos, direction, isPreplaced);
    this.buildings.set(id, building);
    this.grid.place(building);
    this.connectionGraph.markDirty();
    this.pathsDirty = true;
    return building;
  }

  removeBuilding(pos: GridPos): boolean {
    const building = this.grid.getAt(pos);
    if (!building) return false;
    if (building.isPreplaced) return false; // Can't remove preplaced

    this.grid.remove(building);
    this.buildings.delete(building.id);
    building.destroy();
    this.connectionGraph.markDirty();
    this.pathsDirty = true;
    return true;
  }

  rotateBuilding(pos: GridPos): boolean {
    const building = this.grid.getAt(pos);
    if (!building) return false;
    if (building.type === 'mitochondria') return false; // Can't rotate organelles

    building.rotate();
    building.draw(this.grid);
    this.connectionGraph.markDirty();
    this.pathsDirty = true;
    return true;
  }

  // State queries
  getState(): SimState {
    return {
      running: this.running,
      paused: this.paused,
      elapsedTime: this.elapsedTime,
      resources: { ...this.resources },
      goalProgress: this.goalProgress,
      goalMet: this.goalProgress >= this.levelConfig.goal.amount,
      activeEvents: Array.from(this.activeEvents)
    };
  }

  getBuildings(): Map<string, Building> {
    return this.buildings;
  }

  getPorts(): Port[] {
    return this.ports;
  }

  canAfford(type: BuildingType): boolean {
    const def = BUILDING_DEFS[type];
    return this.resources.atp >= def.cost.atp && this.resources.proteins >= def.cost.proteins;
  }

  // Calculate stars based on completion time
  calculateStars(): number {
    const optimal = this.levelConfig.optimalTime;
    const ratio = this.elapsedTime / optimal;

    if (ratio <= 1.2) return 3;
    if (ratio <= 1.8) return 2;
    return 1;
  }

  destroy(): void {
    for (const building of this.buildings.values()) {
      building.destroy();
    }
    for (const port of this.ports) {
      port.destroy();
    }
    this.buildings.clear();
    this.ports = [];
    this.particles = [];
  }
}

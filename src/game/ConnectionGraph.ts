import type { GridPos, ResourceType } from '../types';
import type { Grid } from './Grid';
import type { Building } from './Building';
import type { Port } from './Port';

// Tracks which organelles are connected to which resource types
export class ConnectionGraph {
  private grid: Grid;
  // Map: buildingId -> Set of resource types connected
  private connections: Map<string, Set<ResourceType>> = new Map();
  private dirty: boolean = true;

  constructor(grid: Grid) {
    this.grid = grid;
  }

  markDirty(): void {
    this.dirty = true;
  }

  // Rebuild connections from all ports to all organelles
  rebuild(ports: Port[], buildings: Map<string, Building>): void {
    if (!this.dirty) return;
    this.dirty = false;

    this.connections.clear();

    // Initialize connection sets for organelles only
    for (const [id, building] of buildings) {
      if (building.type === 'mitochondria') {
        this.connections.set(id, new Set());
      }
    }

    // BFS from each port
    for (const port of ports) {
      const reachable = this.traceFromPort(port, buildings);
      for (const buildingId of reachable) {
        this.connections.get(buildingId)?.add(port.type);
      }
    }
  }

  // BFS trace following conveyor directions
  private traceFromPort(port: Port, _buildings: Map<string, Building>): string[] {
    const reachable: string[] = [];
    const visited = new Set<string>();
    const queue: GridPos[] = [port.gridPos];

    while (queue.length > 0) {
      const pos = queue.shift()!;
      const key = `${pos.x},${pos.y}`;

      if (visited.has(key)) continue;
      visited.add(key);

      // Check if position is valid
      if (!this.grid.isValidPos(pos)) continue;

      const building = this.grid.getAt(pos);
      if (!building) continue;

      // If it's an organelle (mitochondria), record it and stop this path
      if (building.type === 'mitochondria') {
        if (!reachable.includes(building.id)) {
          reachable.push(building.id);
        }
        continue; // Don't continue through organelles
      }

      // It's a transport building - follow its outputs
      const outputs = building.getOutputCells();
      for (const output of outputs) {
        if (this.grid.isValidPos(output)) {
          // Check if the output cell can receive from this building
          const targetBuilding = this.grid.getAt(output);
          if (targetBuilding) {
            // For conveyors/splitters/mergers, check if they accept input from this direction
            if (this.canReceiveFrom(targetBuilding, pos)) {
              queue.push(output);
            }
          }
        }
      }
    }

    return reachable;
  }

  // Check if a building can receive input from a source position
  private canReceiveFrom(building: Building, sourcePos: GridPos): boolean {
    if (building.type === 'mitochondria') {
      // Mitochondria accepts from any adjacent cell
      return true;
    }

    // For transport buildings, check if source is in their input cells
    const inputs = building.getInputCells();
    return inputs.some(inp => inp.x === sourcePos.x && inp.y === sourcePos.y);
  }

  // Check if an organelle has all required inputs connected
  hasAllInputs(buildingId: string, requiredInputs: ResourceType[]): boolean {
    const connected = this.connections.get(buildingId);
    if (!connected) return false;
    return requiredInputs.every(input => connected.has(input));
  }

  // Get connected resources for a building
  getConnectedResources(buildingId: string): Set<ResourceType> {
    return this.connections.get(buildingId) || new Set();
  }
}

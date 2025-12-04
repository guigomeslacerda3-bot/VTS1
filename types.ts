export type Role = 'USER' | 'LOGISTICS' | 'ADMIN';

export interface User {
  username: string;
  role: Role;
}

export interface Vehicle {
  vin: string;
  model?: string;
  color?: string;
  entryTime: string; // ISO string
}

export type SpotStatus = 'EMPTY' | 'OCCUPIED';

export interface Spot {
  id: string; // e.g., "A-1"
  lane: string;
  number: number;
  area: 'BOX_REPAIR' | 'PARKING';
  status: SpotStatus;
  vehicle?: Vehicle;
  responsible?: string;
  observations?: string;
  lastUpdate: string;
}

export interface AllocationHistory {
  id: string;
  vin: string;
  action: 'ALLOCATE' | 'DEALLOCATE';
  spotId: string;
  area: string;
  responsible: string;
  timestamp: string;
  user: string;
}

export type RepairStatus = 'PENDING' | 'IN_PROGRESS' | 'PAUSED' | 'COMPLETED';

export interface RepairJob {
  id: string;
  vin: string;
  user: string;
  startTime: string;
  endTime?: string;
  totalPausedTimeMs: number;
  lastPauseTime?: string;
  shop: string;
  defectQty: number;
  observations: string;
  status: RepairStatus;
}

export type SupplyStatus = 'OPEN' | 'CLOSED';

export interface SupplyRequest {
  id: string;
  vin: string;
  partNumber: string;
  partName?: string;
  quantity: number;
  reason: string;
  requester: string; // Reparador
  deliverer: string; // Logistics logic
  createdAt: string;
  status: SupplyStatus;
  logisticsComment?: string;
}

export const SHOPS = [
  'Body Shop (车身车间)',
  'Paint Shop (油漆车间)',
  'General Assembly (总装)',
  'Quality (质量)',
  'Technology (技术)',
  'R&D (研发)'
];
import { User, Spot, AllocationHistory, RepairJob, SupplyRequest, Role } from '../types';

// Initial Data Setup
const SPOTS_KEY = 'gwm_vts_spots';
const USERS_KEY = 'gwm_vts_users';
const HISTORY_KEY = 'gwm_vts_history';
const REPAIRS_KEY = 'gwm_vts_repairs';
const SUPPLY_KEY = 'gwm_vts_supply';
const SESSION_KEY = 'gwm_vts_session';

// Helper to generate spots
const generateSpots = () => {
  const spots: Spot[] = [];
  
  // Box Repair
  // A=10, B=10, C=8, D=6, SPOT_REPAIR=7
  const addLane = (lane: string, count: number, area: 'BOX_REPAIR' | 'PARKING') => {
    for (let i = 1; i <= count; i++) {
      spots.push({
        id: `BOX-${lane}-${i}`,
        lane,
        number: i,
        area,
        status: 'EMPTY',
        lastUpdate: new Date().toISOString()
      });
    }
  };

  addLane('A', 10, 'BOX_REPAIR');
  addLane('B', 10, 'BOX_REPAIR');
  addLane('C', 8, 'BOX_REPAIR');
  addLane('D', 6, 'BOX_REPAIR');
  addLane('SPOT', 7, 'BOX_REPAIR');

  // Parking
  // A-F = 34 each
  ['A', 'B', 'C', 'D', 'E', 'F'].forEach(lane => {
    for (let i = 1; i <= 34; i++) {
       spots.push({
        id: `PARK-${lane}-${i}`,
        lane,
        number: i,
        area: 'PARKING',
        status: 'EMPTY',
        lastUpdate: new Date().toISOString()
      });
    }
  });

  return spots;
};

// Initialize DB if empty
const initDB = () => {
  if (!localStorage.getItem(SPOTS_KEY)) {
    localStorage.setItem(SPOTS_KEY, JSON.stringify(generateSpots()));
  }
  if (!localStorage.getItem(USERS_KEY)) {
    const admin: User = { username: 'admin', role: 'ADMIN' };
    localStorage.setItem(USERS_KEY, JSON.stringify([admin]));
  }
  if (!localStorage.getItem(HISTORY_KEY)) localStorage.setItem(HISTORY_KEY, JSON.stringify([]));
  if (!localStorage.getItem(REPAIRS_KEY)) localStorage.setItem(REPAIRS_KEY, JSON.stringify([]));
  if (!localStorage.getItem(SUPPLY_KEY)) localStorage.setItem(SUPPLY_KEY, JSON.stringify([]));
};

initDB();

export const StorageService = {
  // Auth
  register: (username: string, role: Role) => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    if (users.find((u: User) => u.username === username)) return false;
    users.push({ username, role });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return true;
  },

  login: (username: string): User | null => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return users.find((u: User) => u.username === username) || null;
  },

  // Spots
  getSpots: (area: 'BOX_REPAIR' | 'PARKING'): Spot[] => {
    const all = JSON.parse(localStorage.getItem(SPOTS_KEY) || '[]');
    return all.filter((s: Spot) => s.area === area);
  },

  getAllSpots: (): Spot[] => {
    return JSON.parse(localStorage.getItem(SPOTS_KEY) || '[]');
  },

  allocate: (spotId: string, vin: string, responsible: string, obs: string, user: string): boolean => {
    const spots = JSON.parse(localStorage.getItem(SPOTS_KEY) || '[]');
    const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');

    // Check for duplicates
    if (spots.find((s: Spot) => s.status === 'OCCUPIED' && s.vehicle?.vin === vin)) {
      return false; // Duplicate VIN
    }

    const idx = spots.findIndex((s: Spot) => s.id === spotId);
    if (idx === -1) return false;

    const now = new Date().toISOString();
    spots[idx].status = 'OCCUPIED';
    spots[idx].vehicle = { vin, entryTime: now };
    spots[idx].responsible = responsible;
    spots[idx].observations = obs;
    spots[idx].lastUpdate = now;

    history.push({
      id: Date.now().toString(),
      vin,
      action: 'ALLOCATE',
      spotId,
      area: spots[idx].area,
      responsible,
      timestamp: now,
      user
    });

    localStorage.setItem(SPOTS_KEY, JSON.stringify(spots));
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    return true;
  },

  deallocate: (vin: string, user: string): boolean => {
    const spots = JSON.parse(localStorage.getItem(SPOTS_KEY) || '[]');
    const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');

    const idx = spots.findIndex((s: Spot) => s.vehicle?.vin === vin);
    if (idx === -1) return false;

    const spot = spots[idx];
    const now = new Date().toISOString();

    history.push({
      id: Date.now().toString(),
      vin,
      action: 'DEALLOCATE',
      spotId: spot.id,
      area: spot.area,
      responsible: spot.responsible || 'Unknown',
      timestamp: now,
      user
    });

    spots[idx].status = 'EMPTY';
    spots[idx].vehicle = undefined;
    spots[idx].responsible = undefined;
    spots[idx].observations = undefined;
    spots[idx].lastUpdate = now;

    localStorage.setItem(SPOTS_KEY, JSON.stringify(spots));
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    return true;
  },

  // History
  getHistory: (): AllocationHistory[] => {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  },

  // Repairs
  addRepair: (repair: RepairJob) => {
    const repairs = JSON.parse(localStorage.getItem(REPAIRS_KEY) || '[]');
    repairs.push(repair);
    localStorage.setItem(REPAIRS_KEY, JSON.stringify(repairs));
  },

  updateRepair: (repair: RepairJob) => {
    const repairs = JSON.parse(localStorage.getItem(REPAIRS_KEY) || '[]');
    const idx = repairs.findIndex((r: RepairJob) => r.id === repair.id);
    if (idx !== -1) {
      repairs[idx] = repair;
      localStorage.setItem(REPAIRS_KEY, JSON.stringify(repairs));
    }
  },

  getRepairs: (): RepairJob[] => {
    return JSON.parse(localStorage.getItem(REPAIRS_KEY) || '[]');
  },

  // Supply
  addSupplyRequest: (req: SupplyRequest) => {
    const supplies = JSON.parse(localStorage.getItem(SUPPLY_KEY) || '[]');
    supplies.push(req);
    localStorage.setItem(SUPPLY_KEY, JSON.stringify(supplies));
  },

  updateSupplyRequest: (req: SupplyRequest) => {
    const supplies = JSON.parse(localStorage.getItem(SUPPLY_KEY) || '[]');
    const idx = supplies.findIndex((s: SupplyRequest) => s.id === req.id);
    if (idx !== -1) {
      supplies[idx] = req;
      localStorage.setItem(SUPPLY_KEY, JSON.stringify(supplies));
    }
  },

  getSupplyRequests: (): SupplyRequest[] => {
    return JSON.parse(localStorage.getItem(SUPPLY_KEY) || '[]');
  }
};
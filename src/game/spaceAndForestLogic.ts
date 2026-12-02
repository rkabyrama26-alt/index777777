import type { NationId, SoldierRole, SpaceBodyId } from './types';

export const TERRITORY_EXPANSION_AREA_KM2 = 700_000;

export const PARATROOPER_AIRDROP_COUNT = 50;
export const BALLISTIC_WIDE_BLAST_RADIUS = 48;
export const BALLISTIC_MAX_STRUCTURES_HIT = 5;

export interface ZoneObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  kind: 'our_wall' | 'training_wall';
}

/**
 * Independent, Detached Military & Parade Base (قاعدة الاستعراض والقيادة المنفصلة)
 * Located cleanly south of Mega-Base (z = 1020..1260, x = -790..-490) with concrete perimeter walls,
 * separate reviewing grandstand, parade avenue, organized troops & heavy missile arsenals.
 */
export const SEPARATE_PARADE_BASE = {
  centerX: -640,
  centerZ: 1140,
  minX: -790,
  maxX: -490,
  minZ: 1020,
  maxZ: 1260,
  gateMinX: -658,
  gateMaxX: -622,
  gateZ: 1020,
  standZ: 1085,
  standWidth: 40,
  standDepth: 11,
  standHeight: 1.65,
  seatPos: [-640, 1.65, 1088] as [number, number, number],
  arrivalPos: [-640, 0.04, 1004] as [number, number, number],
  paradeAvenueCenterZ: 1145,
  helipadPos: [-545, 0.04, 1140] as [number, number, number],
} as const;

export const SEPARATE_PARADE_WALL_OBSTACLES: ReadonlyArray<ZoneObstacleBox> = [
  // North concrete wall with wide 36m entrance gate (x = -658 .. -622)
  { minX: -790, maxX: -658, minZ: 1018.5, maxZ: 1021.5, kind: 'our_wall' },
  { minX: -622, maxX: -490, minZ: 1018.5, maxZ: 1021.5, kind: 'our_wall' },
  // South, West & East concrete perimeter walls
  { minX: -790, maxX: -490, minZ: 1258.5, maxZ: 1261.5, kind: 'our_wall' },
  { minX: -791.5, maxX: -788.5, minZ: 1018.5, maxZ: 1261.5, kind: 'our_wall' },
  { minX: -491.5, maxX: -488.5, minZ: 1018.5, maxZ: 1261.5, kind: 'our_wall' },
];

/**
 * Heavy Concrete Perimeter Blast Walls (جدران خرسانية متينة) protecting Iraqi HQ, Ministry & Key Facilities.
 */
export const CONCRETE_FACILITY_WALL_OBSTACLES: ReadonlyArray<ZoneObstacleBox> = [
  // Ministry of Defense concrete security wall (-111..-69, z = 27.5..58.5 with wide North gate & South pass-through)
  { minX: -111, maxX: -96, minZ: 27.5, maxZ: 29.0, kind: 'our_wall' },
  { minX: -84, maxX: -69, minZ: 27.5, maxZ: 29.0, kind: 'our_wall' },
  { minX: -111.5, maxX: -110.0, minZ: 27.5, maxZ: 58.6, kind: 'our_wall' },
  { minX: -70.0, maxX: -68.5, minZ: 27.5, maxZ: 58.6, kind: 'our_wall' },
  { minX: -111, maxX: -101, minZ: 57.4, maxZ: 58.6, kind: 'our_wall' },
  { minX: -79, maxX: -69, minZ: 57.4, maxZ: 58.6, kind: 'our_wall' },
  // Fuel Depot concrete blast shield (-122..-86, z = -170..-134)
  { minX: -122, maxX: -108, minZ: -170.5, maxZ: -169.0, kind: 'our_wall' },
  { minX: -100, maxX: -86, minZ: -170.5, maxZ: -169.0, kind: 'our_wall' },
  { minX: -122.5, maxX: -121.0, minZ: -170.5, maxZ: -134.0, kind: 'our_wall' },
  { minX: -87.0, maxX: -85.5, minZ: -170.5, maxZ: -134.0, kind: 'our_wall' },
  // Power Plant reinforced wall (-122..-82, z = -74..-38)
  { minX: -122, maxX: -108, minZ: -74.5, maxZ: -73.0, kind: 'our_wall' },
  { minX: -96, maxX: -82, minZ: -74.5, maxZ: -73.0, kind: 'our_wall' },
  { minX: -122.5, maxX: -121.0, minZ: -74.5, maxZ: -38.0, kind: 'our_wall' },
];

/**
 * 2,000m Reachable Natural Forest (الغابة الكبيرة) with trails, stream clearing, trees & wildlife.
 */
export const FOREST_ZONE_SPEC = {
  centerX: -1400,
  centerZ: 2800,
  minX: -2400,
  maxX: -400,
  minZ: 1950,
  maxZ: 3650,
  spanMeters: 2000,
  entryPos: [-1200, 0.04, 1985] as [number, number, number],
  helipadPos: [-1220, 0.04, 2030] as [number, number, number],
  clearingPos: [-1400, 0.04, 2750] as [number, number, number],
} as const;

export function isInsideForestZone(x: number, z: number): boolean {
  return (
    x >= FOREST_ZONE_SPEC.minX &&
    x <= FOREST_ZONE_SPEC.maxX &&
    z >= FOREST_ZONE_SPEC.minZ &&
    z <= FOREST_ZONE_SPEC.maxZ
  );
}

export function isNearSeparateParadeBase(x: number, z: number): boolean {
  return (
    x >= SEPARATE_PARADE_BASE.minX - 24 &&
    x <= SEPARATE_PARADE_BASE.maxX + 24 &&
    z >= SEPARATE_PARADE_BASE.minZ - 35 &&
    z <= SEPARATE_PARADE_BASE.maxZ + 24
  );
}

/**
 * Ground Spaceport Complex (محطة الإطلاق الفضائية) south of Mega-Base.
 */
export const SPACEPORT_SPEC = {
  centerX: -340,
  centerZ: 1140,
  minX: -440,
  maxX: -240,
  minZ: 1040,
  maxZ: 1240,
  padPos: [-340, 0.5, 1140] as [number, number, number],
  boardPos: [-340, 0.04, 1106] as [number, number, number],
  boardRadius: 38,
} as const;

export function isNearSpaceport(x: number, z: number): boolean {
  return Math.hypot(x - SPACEPORT_SPEC.centerX, z - SPACEPORT_SPEC.centerZ) <= 115;
}

export interface SpaceDestinationSpec {
  id: SpaceBodyId;
  nameAr: string;
  origin: [number, number, number];
  landingPos: [number, number, number];
  walkRadius: number;
  floorY: number;
  gravityMs2: number;
  gravityScale: number;
  skyBgHex: number;
  fogHex: number;
  fogDensity: number;
  sunHex: number;
  sunIntensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
}

export const SPACE_DESTINATIONS: Record<SpaceBodyId, SpaceDestinationSpec> = {
  earth: {
    id: 'earth',
    nameAr: 'الأرض (محطة الإطلاق)',
    origin: [0, 0, 0],
    landingPos: [-340, 0.04, 1106],
    walkRadius: 3600,
    floorY: 0.04,
    gravityMs2: 9.81,
    gravityScale: 1.0,
    skyBgHex: 0x0b1324,
    fogHex: 0xe8d5b3,
    fogDensity: 0.00022,
    sunHex: 0xfff1d4,
    sunIntensity: 3.25,
    hemiSkyHex: 0xdbeafe,
    hemiGroundHex: 0xb99866,
  },
  orbit_station: {
    id: 'orbit_station',
    nameAr: 'محطة الفضاء المدارية',
    origin: [0, 2400, 0],
    landingPos: [0, 2400.2, 14],
    walkRadius: 46,
    floorY: 2400.2,
    gravityMs2: 2.15,
    gravityScale: 0.22,
    skyBgHex: 0x02040a,
    fogHex: 0x02040a,
    fogDensity: 0.00004,
    sunHex: 0xffffff,
    sunIntensity: 3.6,
    hemiSkyHex: 0x60a5fa,
    hemiGroundHex: 0x1e293b,
  },
  moon: {
    id: 'moon',
    nameAr: 'سطح القمر',
    origin: [-4200, 2400, -4200],
    landingPos: [-4200, 2400.1, -4174],
    walkRadius: 125,
    floorY: 2400.1,
    gravityMs2: 1.62,
    gravityScale: 0.165,
    skyBgHex: 0x030508,
    fogHex: 0x030508,
    fogDensity: 0.00008,
    sunHex: 0xf8fafc,
    sunIntensity: 3.4,
    hemiSkyHex: 0x94a3b8,
    hemiGroundHex: 0x334155,
  },
  mars: {
    id: 'mars',
    nameAr: 'كوكب المريخ',
    origin: [4200, 2400, -4200],
    landingPos: [4200, 2400.1, -4174],
    walkRadius: 125,
    floorY: 2400.1,
    gravityMs2: 3.72,
    gravityScale: 0.38,
    skyBgHex: 0x451a0d,
    fogHex: 0x7c2d12,
    fogDensity: 0.0014,
    sunHex: 0xfdba74,
    sunIntensity: 2.7,
    hemiSkyHex: 0xea580c,
    hemiGroundHex: 0x7c2d12,
  },
  titan: {
    id: 'titan',
    nameAr: 'قمر تيتان (حلقات زحل)',
    origin: [4200, 2400, 4200],
    landingPos: [4200, 2400.1, 4226],
    walkRadius: 120,
    floorY: 2400.1,
    gravityMs2: 1.35,
    gravityScale: 0.14,
    skyBgHex: 0x0d111d,
    fogHex: 0x1e293b,
    fogDensity: 0.0006,
    sunHex: 0xfef08a,
    sunIntensity: 2.1,
    hemiSkyHex: 0xfacc15,
    hemiGroundHex: 0x1e293b,
  },
};

export function clampSpaceBodyWalk(
  body: SpaceBodyId,
  x: number,
  z: number,
): { x: number; z: number; floorY: number } {
  const spec = SPACE_DESTINATIONS[body];
  if (body === 'earth') {
    return { x, z, floorY: 0.04 };
  }
  const ox = spec.origin[0];
  const oz = spec.origin[2];
  const dx = x - ox;
  const dz = z - oz;
  const dist = Math.hypot(dx, dz);
  if (dist > spec.walkRadius && dist > 0.001) {
    const s = spec.walkRadius / dist;
    return { x: ox + dx * s, z: oz + dz * s, floorY: spec.floorY };
  }
  return { x, z, floorY: spec.floorY };
}

/**
 * Organized Non-Stacking Tactical Dispersion for Role-Separated Deployments
 * (`infantry` forward line/cover, `sniper` rear overwatch, `rpg` anti-armor flanks).
 */
export function computeRoleDispersedSlot(params: {
  role: SoldierRole;
  index: number;
  total: number;
  anchorX: number;
  anchorZ: number;
  facingYaw?: number;
}): { x: number; z: number; stanceBias: 'stand' | 'crouch' | 'overwatch' } {
  const { role, index, total, anchorX, anchorZ, facingYaw = 0 } = params;
  const safeTotal = Math.max(1, total);
  const cols = role === 'sniper' ? Math.min(8, Math.max(4, Math.ceil(Math.sqrt(safeTotal)))) : Math.min(10, Math.max(5, Math.ceil(Math.sqrt(safeTotal * 1.4))));
  const col = index % cols;
  const row = Math.floor(index / cols);

  // Staggered half-step odd rows so units never stack or block sightlines
  const stagger = (row % 2) * 2.2;
  const latSpacing = role === 'sniper' ? 7.2 : role === 'rpg' ? 6.0 : 4.8;
  const depthSpacing = role === 'sniper' ? 6.5 : 4.6;

  const localX = (col - (cols - 1) * 0.5) * latSpacing + stagger;
  let depthOffset = row * depthSpacing;
  if (role === 'sniper') {
    depthOffset += 18;
  } else if (role === 'rpg') {
    const flankSign = col < cols * 0.5 ? -1 : 1;
    return rotateSlotAround(anchorX, anchorZ, localX + flankSign * 8.5, depthOffset + 6.5, facingYaw, 'crouch');
  }

  return rotateSlotAround(
    anchorX,
    anchorZ,
    localX,
    depthOffset,
    facingYaw,
    role === 'sniper' ? 'overwatch' : 'stand',
  );
}

function rotateSlotAround(
  ax: number,
  az: number,
  lx: number,
  lz: number,
  yaw: number,
  stanceBias: 'stand' | 'crouch' | 'overwatch',
): { x: number; z: number; stanceBias: 'stand' | 'crouch' | 'overwatch' } {
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  return {
    x: ax + lx * cos + lz * sin,
    z: az - lx * sin + lz * cos,
    stanceBias,
  };
}

/**
 * 50-Paratrooper Staggered Drop Grid (guarantees zero clumping when all 50 land).
 */
export function computeParatrooperDropSlot(
  index: number,
  targetX: number,
  targetZ: number,
  total = PARATROOPER_AIRDROP_COUNT,
): { x: number; z: number; releaseDelaySec: number; driftPhase: number } {
  const cols = 10;
  const rows = Math.max(1, Math.ceil(total / cols));
  const col = index % cols;
  const row = Math.floor(index / cols);
  const stagger = (row % 2) * 2.8;
  const x = targetX + (col - (cols - 1) * 0.5) * 5.6 + stagger;
  const z = targetZ + (row - (rows - 1) * 0.5) * 6.2;
  return {
    x,
    z,
    releaseDelaySec: Math.floor(index / 2) * 0.14,
    driftPhase: index * 0.41,
  };
}

/**
 * Steps a climbing paratrooper up the Cargo Plane extraction boarding ladder.
 */
export function stepParatrooperLadderClimb(params: {
  soldierX: number;
  soldierZ: number;
  ladderX: number;
  ladderZ: number;
  currentClimb: number;
  dt: number;
}): { x: number; y: number; z: number; climbProgress: number; boarded: boolean } {
  const { soldierX, soldierZ, ladderX, ladderZ, currentClimb, dt } = params;
  if (currentClimb > 0) {
    const nextClimb = Math.min(1, currentClimb + dt * 0.48);
    return {
      x: ladderX,
      y: 0.04 + nextClimb * 11.4,
      z: ladderZ,
      climbProgress: nextClimb,
      boarded: nextClimb >= 1,
    };
  }
  const dx = ladderX - soldierX;
  const dz = ladderZ - soldierZ;
  const dist = Math.hypot(dx, dz);
  if (dist <= 1.8) {
    return {
      x: ladderX,
      y: 0.04,
      z: ladderZ,
      climbProgress: 0.02,
      boarded: false,
    };
  }
  const step = Math.min(dist, 12.5 * dt);
  return {
    x: soldierX + (dx / dist) * step,
    y: 0.04,
    z: soldierZ + (dz / dist) * step,
    climbProgress: 0,
    boarded: false,
  };
}

/**
 * Ballistic Missile Wide-Area Multi-Structure Blast Selection (~5 nearby buildings).
 * Strictly protects Iraq Homeland buildings when fired by allied forces (IFF lock).
 */
export function selectBallisticBlastStructures<
  T extends { id: number | string; x: number; z: number; destroyed?: boolean; stage?: string; collapsed?: boolean },
>(params: {
  impactX: number;
  impactZ: number;
  blastRadius?: number;
  maxTargets?: number;
  fromEnemy: boolean;
  isHomelandStructure: (item: T) => boolean;
  candidates: ReadonlyArray<T>;
}): T[] {
  const radius = params.blastRadius ?? BALLISTIC_WIDE_BLAST_RADIUS;
  const maxTargets = params.maxTargets ?? BALLISTIC_MAX_STRUCTURES_HIT;
  const hits: Array<{ item: T; dist: number }> = [];

  for (const c of params.candidates) {
    if (c.destroyed || c.collapsed || c.stage === 'ruined') continue;
    if (!params.fromEnemy && params.isHomelandStructure(c)) continue;
    const dist = Math.hypot(c.x - params.impactX, c.z - params.impactZ);
    if (dist <= radius) {
      hits.push({ item: c, dist });
    }
  }

  hits.sort((a, b) => a.dist - b.dist);
  return hits.slice(0, maxTargets).map((h) => h.item);
}

/**
 * Computes dispersed parking & firing positions when summoning Ballistic TEL 12x12 trucks
 * and Heavy MLRS launchers to the player or a designated field coordinate.
 */
export function planBallisticTruckConvoyPositions(params: {
  targetX: number;
  targetZ: number;
  telCount: number;
  mlrsCount: number;
  headingYaw?: number;
}): {
  telTargets: Array<{ x: number; z: number; yaw: number }>;
  mlrsTargets: Array<{ x: number; z: number; yaw: number }>;
} {
  const { targetX, targetZ, telCount, mlrsCount, headingYaw = 0 } = params;
  const telTargets: Array<{ x: number; z: number; yaw: number }> = [];
  const mlrsTargets: Array<{ x: number; z: number; yaw: number }> = [];

  for (let i = 0; i < telCount; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const lx = (col - 1.5) * 15;
    const lz = 24 + row * 24;
    telTargets.push({
      x: targetX + lx * Math.cos(headingYaw) + lz * Math.sin(headingYaw),
      z: targetZ - lx * Math.sin(headingYaw) + lz * Math.cos(headingYaw),
      yaw: headingYaw,
    });
  }

  for (let i = 0; i < mlrsCount; i++) {
    const lx = (i - (mlrsCount - 1) * 0.5) * 14;
    const lz = 12;
    mlrsTargets.push({
      x: targetX + lx * Math.cos(headingYaw) + lz * Math.sin(headingYaw),
      z: targetZ - lx * Math.sin(headingYaw) + lz * Math.cos(headingYaw),
      yaw: headingYaw,
    });
  }

  return { telTargets, mlrsTargets };
}

/**
 * Deterministic Tree Specs + Spatial Grid for O(1) collision inside the 2,000m Forest.
 */
export interface ForestTreePlacement {
  x: number;
  z: number;
  scale: number;
  kind: 'pine' | 'oak' | 'cypress';
  tintHex: number;
}

export const FOREST_TREE_PLACEMENTS: ReadonlyArray<ForestTreePlacement> = (() => {
  const trees: ForestTreePlacement[] = [];
  const tints = [0x1e5622, 0x266b2b, 0x2f7d32, 0x1b4d2e, 0x3b8132];
  // 420 trees spread organically across 2,000m x 1,700m, keeping main dirt road & clearing open
  for (let i = 0; i < 420; i++) {
    const h1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
    const h2 = Math.sin(i * 78.233 + 4.56) * 29432.1789;
    const rx = h1 - Math.floor(h1);
    const rz = h2 - Math.floor(h2);
    const x = FOREST_ZONE_SPEC.minX + 45 + rx * (FOREST_ZONE_SPEC.maxX - FOREST_ZONE_SPEC.minX - 90);
    const z = FOREST_ZONE_SPEC.minZ + 45 + rz * (FOREST_ZONE_SPEC.maxZ - FOREST_ZONE_SPEC.minZ - 90);

    // Keep North Forest Entrance clearing, helipad, and winding forest trail unobstructed
    const distFromEntry = Math.hypot(x - FOREST_ZONE_SPEC.entryPos[0], z - FOREST_ZONE_SPEC.entryPos[2]);
    const distFromClearing = Math.hypot(x - FOREST_ZONE_SPEC.clearingPos[0], z - FOREST_ZONE_SPEC.clearingPos[2]);
    const trailCenterX = -1200 - Math.sin((z - 1950) * 0.0025) * 180;
    if (distFromEntry < 56 || distFromClearing < 65 || Math.abs(x - trailCenterX) < 18) {
      continue;
    }

    const kind: ForestTreePlacement['kind'] = i % 3 === 0 ? 'pine' : i % 3 === 1 ? 'oak' : 'cypress';
    trees.push({
      x,
      z,
      scale: 1.05 + (i % 5) * 0.24,
      kind,
      tintHex: tints[i % tints.length],
    });
  }
  return trees;
})();

const FOREST_CELL_SIZE = 40;
const _forestSpatialBuckets = new Map<string, ForestTreePlacement[]>();
for (const tr of FOREST_TREE_PLACEMENTS) {
  const key = `${Math.floor(tr.x / FOREST_CELL_SIZE)}_${Math.floor(tr.z / FOREST_CELL_SIZE)}`;
  const arr = _forestSpatialBuckets.get(key);
  if (arr) arr.push(tr);
  else _forestSpatialBuckets.set(key, [tr]);
}

export function resolveForestTreeCollision(
  x: number,
  z: number,
  radius: number,
): { x: number; z: number; collided: boolean } {
  if (!isInsideForestZone(x, z)) return { x, z, collided: false };
  const cx = Math.floor(x / FOREST_CELL_SIZE);
  const cz = Math.floor(z / FOREST_CELL_SIZE);
  let outX = x;
  let outZ = z;
  let collided = false;
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      const bucket = _forestSpatialBuckets.get(`${cx + dx}_${cz + dz}`);
      if (!bucket) continue;
      for (let i = 0; i < bucket.length; i++) {
        const tr = bucket[i];
        const minR = radius + 0.9 * tr.scale;
        const rx = outX - tr.x;
        const rz = outZ - tr.z;
        const d2 = rx * rx + rz * rz;
        if (d2 < minR * minR) {
          const d = Math.max(0.001, Math.sqrt(d2));
          outX = tr.x + (rx / d) * minR;
          outZ = tr.z + (rz / d) * minR;
          collided = true;
        }
      }
    }
  }
  return { x: outX, z: outZ, collided };
}

export interface WildlifeAgentPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  stridePhase: number;
  headNod: number;
  wingFlap: number;
}

export function computeForestWildlifePose(
  kind: 'deer' | 'wolf' | 'bird',
  index: number,
  elapsedSec: number,
): WildlifeAgentPose {
  if (kind === 'bird') {
    const orbitR = 120 + (index % 6) * 85;
    const cx = FOREST_ZONE_SPEC.centerX + Math.sin(index * 1.9) * 520;
    const cz = FOREST_ZONE_SPEC.centerZ + Math.cos(index * 1.4) * 440;
    const ang = elapsedSec * (0.24 + (index % 3) * 0.06) + index * 0.85;
    const x = cx + Math.cos(ang) * orbitR;
    const z = cz + Math.sin(ang) * orbitR;
    const y = 26 + (index % 5) * 6 + Math.sin(elapsedSec * 1.8 + index) * 2.5;
    const yaw = -ang;
    return {
      x,
      y,
      z,
      yaw,
      stridePhase: 0,
      headNod: 0,
      wingFlap: Math.sin(elapsedSec * 10.5 + index * 0.7) * 0.75,
    };
  }

  const baseCx = FOREST_ZONE_SPEC.centerX + Math.sin(index * 2.31) * 580;
  const baseCz = FOREST_ZONE_SPEC.centerZ + Math.cos(index * 1.77) * 520;
  const patrolR = kind === 'wolf' ? 95 + (index % 4) * 35 : 55 + (index % 5) * 25;
  const speed = kind === 'wolf' ? 0.19 : 0.12;
  const ang = elapsedSec * speed + index * 1.3;
  const x = baseCx + Math.cos(ang) * patrolR;
  const z = baseCz + Math.sin(ang * 0.85) * patrolR;
  const dx = -Math.sin(ang) * patrolR * speed;
  const dz = Math.cos(ang * 0.85) * patrolR * speed * 0.85;
  return {
    x,
    y: 0.04,
    z,
    yaw: Math.atan2(-dx, -dz),
    stridePhase: elapsedSec * (kind === 'wolf' ? 7.5 : 5.2) + index,
    headNod: Math.sin(elapsedSec * 2.1 + index) * 0.25,
    wingFlap: 0,
  };
}

/**
 * Pure Helicopter Flight Step supporting transport mission, close support & player piloting.
 */
export function stepHelicopterKinematics(params: {
  x: number;
  y: number;
  z: number;
  yaw: number;
  fwdInput: number;
  strafeInput: number;
  climbInput: number;
  turnInput: number;
  targetX?: number;
  targetZ?: number;
  hoverAlt?: number;
  autoPilot: boolean;
  dt: number;
}): {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitchTilt: number;
  rollTilt: number;
  speed: number;
  arrived: boolean;
} {
  const { x, y, z, yaw, fwdInput, strafeInput, climbInput, turnInput, autoPilot, dt } = params;
  if (autoPilot && params.targetX !== undefined && params.targetZ !== undefined) {
    const dx = params.targetX - x;
    const dz = params.targetZ - z;
    const dist = Math.hypot(dx, dz);
    const desiredAlt = params.hoverAlt ?? (dist > 35 ? 28 : 4.5);
    const nextY = y + (desiredAlt - y) * Math.min(1, dt * 2.4);
    const desiredYaw = dist > 2 ? Math.atan2(-dx, -dz) : yaw;
    let diffYaw = desiredYaw - yaw;
    while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
    while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
    const nextYaw = yaw + diffYaw * Math.min(1, dt * 3.5);
    const spd = dist > 18 ? 44 : Math.max(0, dist * 1.4);
    const move = Math.min(dist, spd * dt);
    const nx = dist > 1.2 ? x + (dx / dist) * move : x;
    const nz = dist > 1.2 ? z + (dz / dist) * move : z;
    return {
      x: nx,
      y: nextY,
      z: nz,
      yaw: nextYaw,
      pitchTilt: dist > 12 ? -0.16 : 0,
      rollTilt: Math.max(-0.25, Math.min(0.25, -diffYaw * 0.45)),
      speed: spd,
      arrived: dist <= 5.5 && Math.abs(nextY - desiredAlt) <= 1.2,
    };
  }

  const nextYaw = yaw + turnInput * dt * 1.9;
  const sinY = Math.sin(nextYaw);
  const cosY = Math.cos(nextYaw);
  const moveSpeed = 42;
  const nx = x + (-sinY * fwdInput + cosY * strafeInput) * moveSpeed * dt;
  const nz = z + (-cosY * fwdInput - sinY * strafeInput) * moveSpeed * dt;
  const ny = Math.max(0.15, Math.min(240, y + climbInput * 22 * dt));
  return {
    x: nx,
    y: ny,
    z: nz,
    yaw: nextYaw,
    pitchTilt: -fwdInput * 0.18,
    rollTilt: -strafeInput * 0.22 - turnInput * 0.15,
    speed: Math.hypot(fwdInput, strafeInput) * moveSpeed,
    arrived: false,
  };
}

export function resolveNationWarSafety(params: {
  shooterFaction: 'ally' | 'enemy';
  targetIsHomeland: boolean;
  targetNationAtWar: boolean;
  sameNationSelfHit: boolean;
}): boolean {
  if (params.sameNationSelfHit) return false;
  if (params.shooterFaction === 'ally' && params.targetIsHomeland) return false;
  if (params.shooterFaction === 'ally' && !params.targetNationAtWar) return false;
  if (params.shooterFaction === 'enemy' && !params.targetNationAtWar) return false;
  return true;
}

export function getSeparateParadeStandElevation(x: number, z: number): number {
  if (
    Math.abs(x - SEPARATE_PARADE_BASE.centerX) <= SEPARATE_PARADE_BASE.standWidth * 0.5 + 0.5 &&
    Math.abs(z - SEPARATE_PARADE_BASE.standZ) <= SEPARATE_PARADE_BASE.standDepth * 0.5 + 0.5
  ) {
    return SEPARATE_PARADE_BASE.standHeight;
  }
  return 0;
}

export function isIraqNationProtectedFromEnemy(nationId: NationId | 'iraq'): boolean {
  return nationId === 'iraq';
}

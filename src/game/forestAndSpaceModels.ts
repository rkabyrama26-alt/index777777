import * as THREE from 'three';
import {
  CONCRETE_FACILITY_WALL_OBSTACLES,
  FOREST_TREE_PLACEMENTS,
  FOREST_ZONE_SPEC,
  SEPARATE_PARADE_BASE,
  SEPARATE_PARADE_WALL_OBSTACLES,
  SPACE_DESTINATIONS,
  SPACEPORT_SPEC,
  computeForestWildlifePose,
} from './spaceAndForestLogic';

export interface ForestWorldHandle {
  group: THREE.Group;
  helipadBeacon: THREE.Mesh;
  updateWildlife: (elapsedSec: number) => void;
}

export interface SpaceAndWorldsHandle {
  earthSpaceportGroup: THREE.Group;
  spaceWorldsGroup: THREE.Group;
  launchRocketGroup: THREE.Group;
  orbitStationSolarRig: THREE.Group;
  updateSpaceVisuals: (elapsedSec: number) => void;
}

export interface TransportHelicopterRig {
  group: THREE.Group;
  lod: THREE.LOD;
  mainRotorPivot: THREE.Group;
  tailRotorPivot: THREE.Group;
  cabinDoorMesh: THREE.Mesh;
  rocketPods: THREE.Group;
  searchlight: THREE.Mesh;
}

export interface SeparateParadeBaseHandle {
  group: THREE.Group;
  concreteWallsGroup: THREE.Group;
  updateParade: (elapsedSec: number) => void;
}

const _tmpObj = new THREE.Object3D();
const _tmpColor = new THREE.Color();

export function createIraqiFlagCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Red stripe
    ctx.fillStyle = '#ce1126';
    ctx.fillRect(0, 0, 512, 106);
    // White stripe
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 106, 512, 108);
    // Black stripe
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 214, 512, 106);
    // Green Takbir emblem ("الله أكبر")
    ctx.fillStyle = '#007a3d';
    ctx.font = 'bold 58px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('الله أكبر', 256, 162);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildForestWorldGroup(): ForestWorldHandle {
  const group = new THREE.Group();

  // Verdant forest terrain clearing slab sitting seamlessly atop dry terrain
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x2a4f25,
    roughness: 0.94,
    metalness: 0.02,
  });
  const forestFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(
      FOREST_ZONE_SPEC.maxX - FOREST_ZONE_SPEC.minX + 60,
      FOREST_ZONE_SPEC.maxZ - FOREST_ZONE_SPEC.minZ + 60,
    ),
    groundMat,
  );
  forestFloor.rotation.x = -Math.PI / 2;
  forestFloor.position.set(FOREST_ZONE_SPEC.centerX, 0.025, FOREST_ZONE_SPEC.centerZ);
  forestFloor.receiveShadow = true;
  group.add(forestFloor);

  // Connecting Access Highway from Separate Parade Base -> Forest Entry (-640, 1260) -> (-1200, 1985)
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x5c4b37, roughness: 0.92 });
  const linkRoad = new THREE.Mesh(new THREE.BoxGeometry(22, 0.05, 920), roadMat);
  linkRoad.position.set(-920, 0.02, 1620);
  linkRoad.rotation.y = Math.atan2(-560, 725);
  group.add(linkRoad);

  // Forest Central Winding Trail Segments
  for (let s = 0; s < 36; s++) {
    const z0 = 1970 + s * 46;
    const x0 = -1200 - Math.sin((z0 - 1950) * 0.0025) * 180;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(16, 0.05, 52), roadMat);
    seg.position.set(x0, 0.032, z0);
    seg.rotation.y = -Math.cos((z0 - 1950) * 0.0025) * 0.4;
    group.add(seg);
  }

  // Sparkling Forest River Stream through Central Clearing
  const streamMat = new THREE.MeshStandardMaterial({
    color: 0x1e6b8a,
    roughness: 0.16,
    metalness: 0.35,
  });
  const stream = new THREE.Mesh(new THREE.PlaneGeometry(34, 1550), streamMat);
  stream.rotation.x = -Math.PI / 2;
  stream.rotation.z = 0.28;
  stream.position.set(-1480, 0.038, 2820);
  group.add(stream);

  // Forest Entry Wooden Outpost + Helipad for quick landing/arrival
  const helipadMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 });
  const helipad = new THREE.Mesh(new THREE.CylinderGeometry(16, 17, 0.25, 24), helipadMat);
  helipad.position.set(
    FOREST_ZONE_SPEC.helipadPos[0],
    0.13,
    FOREST_ZONE_SPEC.helipadPos[2],
  );
  group.add(helipad);

  const ringMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const padRing = new THREE.Mesh(new THREE.RingGeometry(11.5, 13.0, 24), ringMat);
  padRing.rotation.x = -Math.PI / 2;
  padRing.position.set(
    FOREST_ZONE_SPEC.helipadPos[0],
    0.27,
    FOREST_ZONE_SPEC.helipadPos[2],
  );
  group.add(padRing);

  const helipadBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.9, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0x22c55e }),
  );
  helipadBeacon.position.set(
    FOREST_ZONE_SPEC.entryPos[0],
    4.6,
    FOREST_ZONE_SPEC.entryPos[2] - 12,
  );
  group.add(helipadBeacon);

  const gatePostMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 });
  for (const gx of [-12, 12]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 5.2, 8), gatePostMat);
    post.position.set(FOREST_ZONE_SPEC.entryPos[0] + gx, 2.6, FOREST_ZONE_SPEC.entryPos[2] - 12);
    group.add(post);
  }
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(26, 0.9, 1.1), gatePostMat);
  archBeam.position.set(FOREST_ZONE_SPEC.entryPos[0], 5.1, FOREST_ZONE_SPEC.entryPos[2] - 12);
  group.add(archBeam);

  // Instanced Forest Trees (400+ trunks + dual-tier foliage canopies) -> Single Draw Call per tier!
  const treeCount = FOREST_TREE_PLACEMENTS.length;
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.92 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86 });

  const trunksInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.45, 0.85, 8.5, 6),
    trunkMat,
    treeCount,
  );
  const canopyLowInst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(4.4, 10.5, 7),
    canopyMat,
    treeCount,
  );
  const canopyTopInst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(3.2, 8.5, 7),
    canopyMat,
    treeCount,
  );

  for (let i = 0; i < treeCount; i++) {
    const t = FOREST_TREE_PLACEMENTS[i];
    const s = t.scale;
    _tmpObj.position.set(t.x, 4.25 * s, t.z);
    _tmpObj.rotation.set(0, (i * 1.17) % (Math.PI * 2), 0);
    _tmpObj.scale.set(s, s, s);
    _tmpObj.updateMatrix();
    trunksInst.setMatrixAt(i, _tmpObj.matrix);

    const canopyScaleXZ = t.kind === 'oak' ? s * 1.35 : t.kind === 'cypress' ? s * 0.78 : s;
    const canopyScaleY = t.kind === 'cypress' ? s * 1.38 : s;

    _tmpObj.position.set(t.x, 10.4 * s, t.z);
    _tmpObj.scale.set(canopyScaleXZ, canopyScaleY, canopyScaleXZ);
    _tmpObj.updateMatrix();
    canopyLowInst.setMatrixAt(i, _tmpObj.matrix);
    _tmpColor.setHex(t.tintHex);
    canopyLowInst.setColorAt(i, _tmpColor);

    _tmpObj.position.set(t.x, 15.2 * s, t.z);
    _tmpObj.scale.set(canopyScaleXZ * 0.9, canopyScaleY * 0.92, canopyScaleXZ * 0.9);
    _tmpObj.updateMatrix();
    canopyTopInst.setMatrixAt(i, _tmpObj.matrix);
    _tmpColor.setHex(t.tintHex).offsetHSL(0, 0.03, 0.04);
    canopyTopInst.setColorAt(i, _tmpColor);
  }
  trunksInst.computeBoundingSphere();
  canopyLowInst.computeBoundingSphere();
  canopyTopInst.computeBoundingSphere();
  group.add(trunksInst, canopyLowInst, canopyTopInst);

  // Undergrowth Bushes & Boulders (Instanced)
  const bushCount = 220;
  const bushInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1.5, 0),
    new THREE.MeshStandardMaterial({ color: 0x2e6f2a, roughness: 0.92 }),
    bushCount,
  );
  const rockInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1.3, 0),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 }),
    90,
  );
  for (let i = 0; i < bushCount; i++) {
    const tr = FOREST_TREE_PLACEMENTS[(i * 7) % Math.max(1, treeCount)];
    const bx = tr ? tr.x + Math.sin(i * 3.1) * 9 : FOREST_ZONE_SPEC.centerX;
    const bz = tr ? tr.z + Math.cos(i * 2.7) * 9 : FOREST_ZONE_SPEC.centerZ;
    const bs = 0.7 + (i % 4) * 0.3;
    _tmpObj.position.set(bx, 0.7 * bs, bz);
    _tmpObj.rotation.set(0, i * 0.8, 0);
    _tmpObj.scale.set(bs, bs * 0.7, bs);
    _tmpObj.updateMatrix();
    bushInst.setMatrixAt(i, _tmpObj.matrix);
  }
  for (let i = 0; i < 90; i++) {
    const rx = FOREST_ZONE_SPEC.minX + 120 + ((i * 293) % 1750);
    const rz = FOREST_ZONE_SPEC.minZ + 120 + ((i * 419) % 1450);
    const rs = 0.9 + (i % 3) * 0.55;
    _tmpObj.position.set(rx, 0.5 * rs, rz);
    _tmpObj.rotation.set(i * 0.3, i * 0.9, 0);
    _tmpObj.scale.set(rs * 1.2, rs * 0.65, rs);
    _tmpObj.updateMatrix();
    rockInst.setMatrixAt(i, _tmpObj.matrix);
  }
  bushInst.computeBoundingSphere();
  rockInst.computeBoundingSphere();
  group.add(bushInst, rockInst);

  // Animated Instanced Forest Wildlife: 18 Deer, 10 Wolves, 22 Flying Birds
  const deerCount = 18;
  const wolfCount = 10;
  const birdCount = 22;

  const deerMat = new THREE.MeshStandardMaterial({ color: 0x9a6b3f, roughness: 0.82 });
  const deerBodyInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.65, 0.7, 1.55), deerMat, deerCount);
  const deerHeadInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.42, 0.55), deerMat, deerCount);
  deerBodyInst.frustumCulled = false;
  deerHeadInst.frustumCulled = false;

  const wolfMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
  const wolfBodyInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.58, 1.45), wolfMat, wolfCount);
  wolfBodyInst.frustumCulled = false;

  const birdMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
  const birdBodyInst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.24, 1.1, 5), birdMat, birdCount);
  const birdWingInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.1, 0.07, 0.42), birdMat, birdCount);
  birdBodyInst.frustumCulled = false;
  birdWingInst.frustumCulled = false;

  group.add(deerBodyInst, deerHeadInst, wolfBodyInst, birdBodyInst, birdWingInst);

  const updateWildlife = (elapsedSec: number) => {
    for (let i = 0; i < deerCount; i++) {
      const p = computeForestWildlifePose('deer', i, elapsedSec);
      const bob = Math.abs(Math.sin(p.stridePhase)) * 0.14;
      _tmpObj.position.set(p.x, 0.82 + bob, p.z);
      _tmpObj.rotation.set(0, p.yaw, 0);
      _tmpObj.scale.set(1, 1, 1);
      _tmpObj.updateMatrix();
      deerBodyInst.setMatrixAt(i, _tmpObj.matrix);

      _tmpObj.position.set(
        p.x - Math.sin(p.yaw) * 0.72,
        1.32 + bob + p.headNod * 0.25,
        p.z - Math.cos(p.yaw) * 0.72,
      );
      _tmpObj.rotation.set(p.headNod, p.yaw, 0);
      _tmpObj.updateMatrix();
      deerHeadInst.setMatrixAt(i, _tmpObj.matrix);
    }
    deerBodyInst.instanceMatrix.needsUpdate = true;
    deerHeadInst.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < wolfCount; i++) {
      const p = computeForestWildlifePose('wolf', i, elapsedSec);
      const bob = Math.abs(Math.sin(p.stridePhase)) * 0.16;
      _tmpObj.position.set(p.x, 0.65 + bob, p.z);
      _tmpObj.rotation.set(0, p.yaw, 0);
      _tmpObj.scale.set(1, 1, 1);
      _tmpObj.updateMatrix();
      wolfBodyInst.setMatrixAt(i, _tmpObj.matrix);
    }
    wolfBodyInst.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < birdCount; i++) {
      const p = computeForestWildlifePose('bird', i, elapsedSec);
      _tmpObj.position.set(p.x, p.y, p.z);
      _tmpObj.rotation.set(Math.PI / 2, p.yaw, 0);
      _tmpObj.scale.set(1, 1, 1);
      _tmpObj.updateMatrix();
      birdBodyInst.setMatrixAt(i, _tmpObj.matrix);

      _tmpObj.position.set(p.x, p.y + p.wingFlap * 0.25, p.z);
      _tmpObj.rotation.set(0, p.yaw, p.wingFlap * 0.35);
      _tmpObj.updateMatrix();
      birdWingInst.setMatrixAt(i, _tmpObj.matrix);
    }
    birdBodyInst.instanceMatrix.needsUpdate = true;
    birdWingInst.instanceMatrix.needsUpdate = true;
  };

  updateWildlife(0);

  return { group, helipadBeacon, updateWildlife };
}

export function buildSpaceportAndWorldsGroup(flagTex: THREE.Texture): SpaceAndWorldsHandle {
  const earthSpaceportGroup = new THREE.Group();
  const spaceWorldsGroup = new THREE.Group();
  spaceWorldsGroup.visible = false;

  const padMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.6 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.38, metalness: 0.18 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.52, metalness: 0.5 });
  const goldFoilMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.85 });
  const flagMat = new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.55 });

  // 1. Earth Spaceport Launch Complex at [-340, 0, 1140]
  const sx = SPACEPORT_SPEC.centerX;
  const sz = SPACEPORT_SPEC.centerZ;
  const tarmac = new THREE.Mesh(new THREE.CylinderGeometry(72, 74, 0.22, 32), padMat);
  tarmac.position.set(sx, 0.11, sz);
  tarmac.receiveShadow = true;
  earthSpaceportGroup.add(tarmac);

  // Raised concrete flame trench & launch deck
  const launchDeck = new THREE.Mesh(new THREE.BoxGeometry(24, 1.2, 24), padMat);
  launchDeck.position.set(sx, 0.6, sz);
  earthSpaceportGroup.add(launchDeck);

  // Umbilical Gantry Tower
  const tower = new THREE.Mesh(new THREE.BoxGeometry(5.5, 36, 5.5), steelMat);
  tower.position.set(sx + 11, 18, sz);
  earthSpaceportGroup.add(tower);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(10, 1.1, 2.2), steelMat);
  arm.position.set(sx + 5, 25, sz);
  earthSpaceportGroup.add(arm);

  // Spherical LOX Propellant Tanks & Mission Control Dome
  for (const tz of [-28, -42]) {
    const tank = new THREE.Mesh(new THREE.SphereGeometry(5.2, 16, 12), whiteMat);
    tank.position.set(sx - 38, 5.4, sz + tz);
    earthSpaceportGroup.add(tank);
  }
  const controlDome = new THREE.Mesh(
    new THREE.SphereGeometry(12, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    whiteMat,
  );
  controlDome.position.set(sx + 44, 0.1, sz - 34);
  earthSpaceportGroup.add(controlDome);

  // Boardable 3-Stage Heavy Space Rocket
  const launchRocketGroup = new THREE.Group();
  launchRocketGroup.position.set(sx, 1.2, sz);
  const coreStage = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 20, 16), whiteMat);
  coreStage.position.y = 10;
  launchRocketGroup.add(coreStage);
  const upperStage = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.6, 8, 16), darkMat);
  upperStage.position.y = 24;
  launchRocketGroup.add(upperStage);
  const capsuleNose = new THREE.Mesh(new THREE.ConeGeometry(2.1, 6.2, 16), whiteMat);
  capsuleNose.position.y = 31.1;
  launchRocketGroup.add(capsuleNose);
  const flagBand = new THREE.Mesh(new THREE.CylinderGeometry(2.66, 2.66, 3.2, 16), flagMat);
  flagBand.position.y = 16;
  launchRocketGroup.add(flagBand);
  for (let b = 0; b < 4; b++) {
    const ang = (b * Math.PI) / 2;
    const booster = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 13, 10), whiteMat);
    booster.position.set(Math.cos(ang) * 3.4, 6.5, Math.sin(ang) * 3.4);
    launchRocketGroup.add(booster);
  }
  earthSpaceportGroup.add(launchRocketGroup);

  // 2. Starfield Dome around Off-World Destinations (centered at [0, 2400, 0])
  const starGeo = new THREE.BufferGeometry();
  const starCount = 1200;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const u = ((i * 7919) % 1000) / 1000;
    const v = ((i * 3571) % 1000) / 1000;
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const rad = 7500;
    starPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = 2400 + rad * Math.cos(phi);
    starPos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 18, sizeAttenuation: false }),
  );
  spaceWorldsGroup.add(stars);

  // 3A. Orbital Space Station (origin [0, 2400, 0])
  const orb = SPACE_DESTINATIONS.orbit_station.origin;
  const orbitGroup = new THREE.Group();
  orbitGroup.position.set(orb[0], orb[1], orb[2]);

  const deck = new THREE.Mesh(new THREE.CylinderGeometry(48, 48, 0.6, 32), padMat);
  deck.position.y = -0.1;
  orbitGroup.add(deck);
  const centralHub = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.5, 12, 16), whiteMat);
  centralHub.position.set(0, 6, -16);
  orbitGroup.add(centralHub);
  const habRing = new THREE.Mesh(new THREE.TorusGeometry(28, 2.4, 12, 32), whiteMat);
  habRing.rotation.x = Math.PI / 2;
  habRing.position.set(0, 14, -16);
  orbitGroup.add(habRing);

  const orbitStationSolarRig = new THREE.Group();
  orbitStationSolarRig.position.set(0, 14, -16);
  const solarMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.2, metalness: 0.75 });
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(36, 0.25, 8.5), solarMat);
    wing.position.set(side * 42, 0, 0);
    orbitStationSolarRig.add(wing);
  }
  orbitGroup.add(orbitStationSolarRig);

  // Blue Planet Earth sphere glowing underneath the Orbital Station
  const earthSphere = new THREE.Mesh(
    new THREE.SphereGeometry(420, 32, 24),
    new THREE.MeshStandardMaterial({ color: 0x1e40af, emissive: 0x0b1f4d, roughness: 0.65 }),
  );
  earthSphere.position.set(0, -490, -240);
  orbitGroup.add(earthSphere);
  spaceWorldsGroup.add(orbitGroup);

  // 3B. Lunar Surface + Lander + Rover + Iraqi Flag (origin [-4200, 2400, -4200])
  const moonOrig = SPACE_DESTINATIONS.moon.origin;
  const moonGroup = new THREE.Group();
  moonGroup.position.set(moonOrig[0], moonOrig[1], moonOrig[2]);
  const moonGround = new THREE.Mesh(
    new THREE.CylinderGeometry(132, 140, 1.2, 36),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.96 }),
  );
  moonGround.position.y = -0.5;
  moonGroup.add(moonGround);
  for (let c = 0; c < 14; c++) {
    const ang = c * 0.45;
    const dist = 28 + (c % 4) * 22;
    const crater = new THREE.Mesh(
      new THREE.TorusGeometry(6 + (c % 3) * 3, 1.2, 6, 16),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.95 }),
    );
    crater.rotation.x = Math.PI / 2;
    crater.position.set(Math.cos(ang) * dist, 0.2, Math.sin(ang) * dist);
    moonGroup.add(crater);
  }
  const landerBody = new THREE.Mesh(new THREE.OctahedronGeometry(4.2, 0), goldFoilMat);
  landerBody.position.set(-14, 4.2, -10);
  moonGroup.add(landerBody);
  const flagMast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 6.2, 8), steelMat);
  flagMast.position.set(8, 3.1, -6);
  moonGroup.add(flagMast);
  const moonFlag = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.0, 0.08), flagMat);
  moonFlag.position.set(9.7, 5.1, -6);
  moonGroup.add(moonFlag);
  const blueEarthSky = new THREE.Mesh(
    new THREE.SphereGeometry(32, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6 }),
  );
  blueEarthSky.position.set(-180, 190, -280);
  moonGroup.add(blueEarthSky);
  spaceWorldsGroup.add(moonGroup);

  // 3C. Mars Red Planet Surface + Geodesic Biodomes (origin [4200, 2400, -4200])
  const marsOrig = SPACE_DESTINATIONS.mars.origin;
  const marsGroup = new THREE.Group();
  marsGroup.position.set(marsOrig[0], marsOrig[1], marsOrig[2]);
  const marsGround = new THREE.Mesh(
    new THREE.CylinderGeometry(132, 140, 1.2, 36),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.94 }),
  );
  marsGround.position.y = -0.5;
  marsGroup.add(marsGround);
  for (const [dx, dz] of [[-18, -16], [20, -20], [0, -34]]) {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(8.5, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35, transparent: true, opacity: 0.88 }),
    );
    dome.position.set(dx, 0.05, dz);
    marsGroup.add(dome);
  }
  for (let m = 0; m < 10; m++) {
    const ang = m * 0.62;
    const mesa = new THREE.Mesh(
      new THREE.CylinderGeometry(7, 12, 14 + (m % 3) * 8, 7),
      new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.92 }),
    );
    mesa.position.set(Math.cos(ang) * 105, 7, Math.sin(ang) * 105);
    marsGroup.add(mesa);
  }
  spaceWorldsGroup.add(marsGroup);

  // 3D. Titan Surface + Towering Ringed Saturn Gas Giant (origin [4200, 2400, 4200])
  const titanOrig = SPACE_DESTINATIONS.titan.origin;
  const titanGroup = new THREE.Group();
  titanGroup.position.set(titanOrig[0], titanOrig[1], titanOrig[2]);
  const titanGround = new THREE.Mesh(
    new THREE.CylinderGeometry(126, 134, 1.2, 36),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.84 }),
  );
  titanGround.position.y = -0.5;
  titanGroup.add(titanGround);
  const saturn = new THREE.Mesh(
    new THREE.SphereGeometry(95, 24, 18),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0x713f12, roughness: 0.5 }),
  );
  saturn.position.set(0, 210, -440);
  titanGroup.add(saturn);
  const saturnRing = new THREE.Mesh(
    new THREE.RingGeometry(122, 196, 40),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide, transparent: true, opacity: 0.72 }),
  );
  saturnRing.rotation.x = Math.PI * 0.36;
  saturnRing.rotation.y = 0.25;
  saturnRing.position.copy(saturn.position);
  titanGroup.add(saturnRing);
  spaceWorldsGroup.add(titanGroup);

  const updateSpaceVisuals = (elapsedSec: number) => {
    orbitStationSolarRig.rotation.y = Math.sin(elapsedSec * 0.25) * 0.22;
    saturnRing.rotation.z = elapsedSec * 0.04;
  };

  return {
    earthSpaceportGroup,
    spaceWorldsGroup,
    launchRocketGroup,
    orbitStationSolarRig,
    updateSpaceVisuals,
  };
}

export function buildTransportHelicopterRig(flagTex: THREE.Texture): TransportHelicopterRig {
  const group = new THREE.Group();
  const lod = new THREE.LOD();

  const oliveMat = new THREE.MeshStandardMaterial({ color: 0x3f4d35, roughness: 0.62, metalness: 0.22 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.45 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.8, transparent: true, opacity: 0.7 });
  const flagMat = new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.55 });

  const hiRes = new THREE.Group();
  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 8.6), oliveMat);
  fuselage.position.y = 1.85;
  fuselage.castShadow = true;
  hiRes.add(fuselage);

  const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.35, 2.5, 10), oliveMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.75, -5.2);
  hiRes.add(nose);

  const cockpitGlass = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.1, 2.2), glassMat);
  cockpitGlass.rotation.x = -0.35;
  cockpitGlass.position.set(0, 2.35, -4.1);
  hiRes.add(cockpitGlass);

  const tailBoom = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.9, 6.8), oliveMat);
  tailBoom.position.set(0, 2.25, 7.2);
  hiRes.add(tailBoom);

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.4, 1.4), oliveMat);
  tailFin.rotation.x = 0.28;
  tailFin.position.set(0, 3.1, 10.3);
  hiRes.add(tailFin);

  const flagTailPanel = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.9, 1.35), flagMat);
  flagTailPanel.position.set(0, 2.9, 10.1);
  hiRes.add(flagTailPanel);

  // Twin skids
  for (const sx of [-1.25, 1.25]) {
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 6.5, 8), darkMat);
    skid.rotation.x = Math.PI / 2;
    skid.position.set(sx, 0.2, -0.4);
    hiRes.add(skid);
    for (const sz of [-2.2, 1.6]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 6), darkMat);
      strut.position.set(sx * 0.85, 0.72, sz);
      hiRes.add(strut);
    }
  }

  // Sliding Troop Boarding Door
  const cabinDoorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 2.0), darkMat);
  cabinDoorMesh.position.set(-1.33, 1.75, -0.2);
  hiRes.add(cabinDoorMesh);

  // Stub Wings + Rocket Pods
  const rocketPods = new THREE.Group();
  for (const sx of [-2.05, 2.05]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.18, 1.2), oliveMat);
    wing.position.set(sx * 0.75, 1.9, -0.6);
    rocketPods.add(wing);
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.7, 8), darkMat);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(sx, 1.65, -0.8);
    rocketPods.add(pod);
  }
  hiRes.add(rocketPods);

  // Main Rotor + Tail Rotor
  const mainRotorPivot = new THREE.Group();
  mainRotorPivot.position.set(0, 3.35, -0.4);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.65, 8), darkMat);
  mainRotorPivot.add(mast);
  for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 11.8), darkMat);
    blade.rotation.y = (b * Math.PI) / 2;
    blade.position.y = 0.25;
    mainRotorPivot.add(blade);
  }
  hiRes.add(mainRotorPivot);

  const tailRotorPivot = new THREE.Group();
  tailRotorPivot.position.set(0.35, 3.3, 10.4);
  for (let b = 0; b < 2; b++) {
    const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.2, 0.22), darkMat);
    tBlade.rotation.x = (b * Math.PI) / 2;
    tailRotorPivot.add(tBlade);
  }
  hiRes.add(tailRotorPivot);

  const searchlight = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a }),
  );
  searchlight.position.set(0, 0.9, -5.0);
  hiRes.add(searchlight);

  // Low-poly LOD for long distance 60 FPS culling
  const lowRes = new THREE.Group();
  const proxyHull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 12.0), oliveMat);
  proxyHull.position.y = 1.9;
  lowRes.add(proxyHull);

  lod.addLevel(hiRes, 0);
  lod.addLevel(lowRes, 320);
  group.add(lod);

  return {
    group,
    lod,
    mainRotorPivot,
    tailRotorPivot,
    cabinDoorMesh,
    rocketPods,
    searchlight,
  };
}

export function buildSeparateParadeBaseGroup(flagTex: THREE.Texture): SeparateParadeBaseHandle {
  const group = new THREE.Group();
  const concreteWallsGroup = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 });
  const plazaMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.85 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xe7e0d3, roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.7 });
  const redCarpetMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85 });
  const flagMat = new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.55, side: THREE.DoubleSide });

  // 1. Concrete Blast Perimeter Walls for Separate Parade Base & Key Iraqi Facilities
  for (const w of SEPARATE_PARADE_WALL_OBSTACLES) {
    const ww = w.maxX - w.minX;
    const wd = w.maxZ - w.minZ;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(ww, 7.6, wd), wallMat);
    mesh.position.set((w.minX + w.maxX) * 0.5, 3.8, (w.minZ + w.maxZ) * 0.5);
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  for (const w of CONCRETE_FACILITY_WALL_OBSTACLES) {
    const ww = w.maxX - w.minX;
    const wd = w.maxZ - w.minZ;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(ww, 5.2, wd), wallMat);
    mesh.position.set((w.minX + w.maxX) * 0.5, 2.6, (w.minZ + w.maxZ) * 0.5);
    concreteWallsGroup.add(mesh);
  }

  // 2. Separate Parade Base Interior Asphalt Plaza & Reviewing Grandstand
  const cx = SEPARATE_PARADE_BASE.centerX;
  const cz = SEPARATE_PARADE_BASE.centerZ;
  const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(285, 225), plazaMat);
  asphalt.rotation.x = -Math.PI / 2;
  asphalt.position.set(cx, 0.03, cz);
  group.add(asphalt);

  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(SEPARATE_PARADE_BASE.standWidth, SEPARATE_PARADE_BASE.standHeight, SEPARATE_PARADE_BASE.standDepth),
    marbleMat,
  );
  stand.position.set(cx, SEPARATE_PARADE_BASE.standHeight * 0.5, SEPARATE_PARADE_BASE.standZ);
  group.add(stand);

  const carpet = new THREE.Mesh(new THREE.BoxGeometry(SEPARATE_PARADE_BASE.standWidth - 4, 0.06, 6.2), redCarpetMat);
  carpet.position.set(cx, SEPARATE_PARADE_BASE.standHeight + 0.03, SEPARATE_PARADE_BASE.standZ);
  group.add(carpet);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(SEPARATE_PARADE_BASE.standWidth + 2, 0.45, 11.5), goldMat);
  canopy.position.set(cx, SEPARATE_PARADE_BASE.standHeight + 4.4, SEPARATE_PARADE_BASE.standZ);
  group.add(canopy);

  // Two Giant Iraqi Flag Masts Flanking Separate Parade Plaza
  for (const fx of [-26, 26]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 18, 8), goldMat);
    pole.position.set(cx + fx, 9, SEPARATE_PARADE_BASE.standZ - 4);
    group.add(pole);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.4), flagMat);
    flag.position.set(cx + fx + 3.6, 15.5, SEPARATE_PARADE_BASE.standZ - 4);
    group.add(flag);
  }

  // Instanced Ceremonial Parade Soldiers inside the Separate Parade Base (48 marching honor guards - 1 draw call!)
  const guardCount = 48;
  const guardBodyInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.24, 0.22, 1.55, 7),
    new THREE.MeshStandardMaterial({ color: 0x3b4832, roughness: 0.72 }),
    guardCount,
  );
  const guardHelmInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.22, 7, 6),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }),
    guardCount,
  );
  guardBodyInst.frustumCulled = false;
  guardHelmInst.frustumCulled = false;
  group.add(guardBodyInst, guardHelmInst);

  const updateParade = (elapsedSec: number) => {
    const cycle = (elapsedSec * 4.5) % 180;
    for (let i = 0; i < guardCount; i++) {
      const col = i % 8;
      const row = Math.floor(i / 8);
      const rawX = cx - 90 + ((cycle + row * 12) % 180);
      const gz = SEPARATE_PARADE_BASE.paradeAvenueCenterZ + (col - 3.5) * 3.4;
      const stepBob = Math.abs(Math.sin(elapsedSec * 6.5 + row * 0.5)) * 0.08;
      _tmpObj.position.set(rawX, 0.8 + stepBob, gz);
      _tmpObj.rotation.set(0, -Math.PI * 0.5, 0);
      _tmpObj.scale.set(1, 1, 1);
      _tmpObj.updateMatrix();
      guardBodyInst.setMatrixAt(i, _tmpObj.matrix);

      _tmpObj.position.set(rawX, 1.72 + stepBob, gz);
      _tmpObj.updateMatrix();
      guardHelmInst.setMatrixAt(i, _tmpObj.matrix);
    }
    guardBodyInst.instanceMatrix.needsUpdate = true;
    guardHelmInst.instanceMatrix.needsUpdate = true;
  };
  updateParade(0);

  return { group, concreteWallsGroup, updateParade };
}

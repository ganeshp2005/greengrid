import * as THREE from 'three';

/**
 * Procedural 3D Model Builders for GreenGrid SCADA Environment
 * All models use optimized Three.js geometries and physically inspired materials.
 */

// Colors
export const THEME = {
  bgNavy: 0x050D18,
  groundGrid: 0x0C1F38,
  hubMetal: 0x1B2C42,
  hubGlow: 0x20D9F5,
  solarBlue: 0x0A2B4E,
  solarFrame: 0x8FA4BC,
  solarEnergy: 0xFBBF24,
  windGreen: 0x00D68F,
  windWhite: 0xE2E8F0,
  gridTower: 0x475569,
  powerLine: 0x334155,
  homeWall: 0x1E293B,
  homeRoof: 0x0F172A,
  serverGlow: 0x00D68F,
  plasmaCore: 0x20D9F5,
  neonYellow: 0xF59E0B,
};

// 1. Build Solar Energy Station
export function createSolarStation(x = -28, z = 12) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.name = 'station_solar';
  group.userData = { id: 'station_solar', name: 'Solar Photovoltaic Station', type: 'solar' };

  // Foundation platform
  const platGeo = new THREE.CylinderGeometry(11, 12, 0.6, 8);
  const platMat = new THREE.MeshStandardMaterial({
    color: 0x0E1E33,
    roughness: 0.8,
    metalness: 0.2,
  });
  const plat = new THREE.Mesh(platGeo, platMat);
  plat.position.y = 0.3;
  plat.receiveShadow = true;
  group.add(plat);

  // Border ring
  const ringGeo = new THREE.RingGeometry(10.8, 11.2, 32);
  const ringMat = new THREE.MeshBasicMaterial({ color: THEME.solarEnergy, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.62;
  group.add(ring);

  // 6 Solar Panel Arrays (2 rows of 3)
  const panelGeo = new THREE.BoxGeometry(3.6, 0.12, 2.4);
  const panelMat = new THREE.MeshStandardMaterial({
    color: THEME.solarBlue,
    roughness: 0.2,
    metalness: 0.8,
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: THEME.solarFrame, roughness: 0.5 });

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const panelGroup = new THREE.Group();
      panelGroup.position.set((col - 1) * 4.6, 1.2 + row * 0.4, (row - 0.5) * 4.2);

      // Tilt panel at 32 degrees toward South-West sun
      panelGroup.rotation.x = 0.55;

      // Panel surface
      const panel = new THREE.Mesh(panelGeo, panelMat);
      panel.castShadow = true;
      panel.receiveShadow = true;
      panelGroup.add(panel);

      // Metallic mounting leg
      const legGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.4);
      const leg1 = new THREE.Mesh(legGeo, frameMat);
      leg1.position.set(-1.4, -0.6, 0.8);
      const leg2 = new THREE.Mesh(legGeo, frameMat);
      leg2.position.set(1.4, -0.6, 0.8);
      panelGroup.add(leg1, leg2);

      // Subtle cyan cell grid line on panel
      const gridLineGeo = new THREE.PlaneGeometry(3.5, 2.3);
      const gridLineMat = new THREE.MeshBasicMaterial({
        color: 0x20D9F5,
        wireframe: true,
        transparent: true,
        opacity: 0.35,
      });
      const gridLines = new THREE.Mesh(gridLineGeo, gridLineMat);
      gridLines.rotation.x = -Math.PI / 2;
      gridLines.position.y = 0.07;
      panelGroup.add(gridLines);

      group.add(panelGroup);
    }
  }

  // Central Solar Inverter Cabinet
  const invGeo = new THREE.BoxGeometry(2.0, 2.4, 1.4);
  const invMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.6, roughness: 0.4 });
  const inv = new THREE.Mesh(invGeo, invMat);
  inv.position.set(0, 1.4, 5.5);
  inv.castShadow = true;
  group.add(inv);

  // Inverter Status Glowing Screen
  const screenGeo = new THREE.PlaneGeometry(1.2, 0.8);
  const screenMat = new THREE.MeshBasicMaterial({ color: THEME.solarEnergy });
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.position.set(0, 1.6, 6.22);
  group.add(screen);

  return group;
}

// 2. Build Wind Energy Station (with animated rotors)
export function createWindStation(x = -26, z = -26) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.name = 'station_wind';
  group.userData = { id: 'station_wind', name: 'Wind Energy Station', type: 'wind' };

  // Elevated Ridge Platform
  const platGeo = new THREE.CylinderGeometry(13, 14, 1.2, 8);
  const platMat = new THREE.MeshStandardMaterial({ color: 0x0D1D30, roughness: 0.9 });
  const plat = new THREE.Mesh(platGeo, platMat);
  plat.position.y = 0.6;
  plat.receiveShadow = true;
  group.add(plat);

  const ringGeo = new THREE.RingGeometry(12.6, 13.0, 32);
  const ringMat = new THREE.MeshBasicMaterial({ color: THEME.windGreen, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 1.22;
  group.add(ring);

  const windTurbinePositions = [
    { x: -5, z: -3, height: 16, scale: 1.0 },
    { x: 4, z: -4, height: 18, scale: 1.15 },
    { x: 0, z: 5, height: 15, scale: 0.95 },
  ];

  const rotors = [];

  windTurbinePositions.forEach((pos, idx) => {
    const turbine = new THREE.Group();
    turbine.position.set(pos.x, 1.2, pos.z);

    // Tapered tower
    const towerGeo = new THREE.CylinderGeometry(0.35, 0.75, pos.height, 16);
    const towerMat = new THREE.MeshStandardMaterial({
      color: THEME.windWhite,
      roughness: 0.3,
      metalness: 0.2,
    });
    const tower = new THREE.Mesh(towerGeo, towerMat);
    tower.position.y = pos.height / 2;
    tower.castShadow = true;
    turbine.add(tower);

    // Nacelle (top generator pod)
    const nacelleGeo = new THREE.BoxGeometry(1.0, 0.9, 2.4);
    const nacelle = new THREE.Mesh(nacelleGeo, towerMat);
    nacelle.position.set(0, pos.height, 0);
    nacelle.castShadow = true;
    turbine.add(nacelle);

    // Warning aviation red light
    const lightGeo = new THREE.SphereGeometry(0.12, 8, 8);
    const lightMat = new THREE.MeshBasicMaterial({ color: 0xFF2222 });
    const light = new THREE.Mesh(lightGeo, lightMat);
    light.position.set(0, pos.height + 0.55, -0.6);
    turbine.add(light);

    // Rotor Hub
    const hubGeo = new THREE.ConeGeometry(0.5, 0.8, 16);
    hubGeo.rotateX(Math.PI / 2);
    const hub = new THREE.Mesh(hubGeo, towerMat);
    hub.position.set(0, pos.height, 1.3);

    // 3 Aerodynamic Blades
    const bladeGeo = new THREE.ConeGeometry(0.22, pos.height * 0.45, 6);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xF1F5F9, roughness: 0.2 });

    for (let b = 0; b < 3; b++) {
      const angle = (b * Math.PI * 2) / 3;
      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      blade.position.set(Math.sin(angle) * (pos.height * 0.22), Math.cos(angle) * (pos.height * 0.22), 0);
      blade.rotation.z = -angle;
      blade.castShadow = true;
      hub.add(blade);
    }

    turbine.add(hub);
    group.add(turbine);
    rotors.push({ hub, speed: 0.025 + idx * 0.005 });
  });

  group.userData.rotors = rotors;
  return group;
}

// 3. Build National Electricity Grid Transmission Tower (High-Voltage Pylon)
export function createGridPylon(x = -6, z = -30) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.name = 'station_grid';
  group.userData = { id: 'station_grid', name: 'National Electricity Grid & Substation', type: 'grid' };

  // Base Yard
  const yardGeo = new THREE.BoxGeometry(14, 0.4, 14);
  const yardMat = new THREE.MeshStandardMaterial({ color: 0x0E1A2B, roughness: 0.9 });
  const yard = new THREE.Mesh(yardGeo, yardMat);
  yard.position.y = 0.2;
  yard.receiveShadow = true;
  group.add(yard);

  // Tower Steel Truss
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8, roughness: 0.3 });

  // 4 Main corner legs
  const legH = 22;
  const legGeo = new THREE.CylinderGeometry(0.12, 0.18, legH, 8);
  for (let i = 0; i < 4; i++) {
    const leg = new THREE.Mesh(legGeo, steelMat);
    const signX = (i % 2 === 0 ? 1 : -1);
    const signZ = (i < 2 ? 1 : -1);
    leg.position.set(signX * 1.5, legH / 2, signZ * 1.5);
    leg.rotation.z = -signX * 0.07;
    leg.rotation.x = signZ * 0.07;
    leg.castShadow = true;
    group.add(leg);
  }

  // Crossarms
  const arm1Geo = new THREE.BoxGeometry(10, 0.3, 0.8);
  const arm1 = new THREE.Mesh(arm1Geo, steelMat);
  arm1.position.set(0, 16, 0);
  group.add(arm1);

  const arm2Geo = new THREE.BoxGeometry(12, 0.3, 0.8);
  const arm2 = new THREE.Mesh(arm2Geo, steelMat);
  arm2.position.set(0, 19, 0);
  group.add(arm2);

  // Ceramic Insulators
  const insulGeo = new THREE.CylinderGeometry(0.18, 0.18, 1.2, 8);
  const insulMat = new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.1 });
  [-5, -3, 3, 5].forEach((pos) => {
    const insul = new THREE.Mesh(insulGeo, insulMat);
    insul.position.set(pos, 18.2, 0);
    group.add(insul);
  });

  // Step-Down Substation Transformers
  for (let t = -1; t <= 1; t += 2) {
    const transGeo = new THREE.BoxGeometry(2.4, 2.2, 2.0);
    const transMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.7, roughness: 0.4 });
    const trans = new THREE.Mesh(transGeo, transMat);
    trans.position.set(t * 4.2, 1.2, 3.5);
    trans.castShadow = true;
    group.add(trans);

    // Glowing transformer core coil
    const coilGeo = new THREE.CylinderGeometry(0.6, 0.6, 1.8, 16);
    const coilMat = new THREE.MeshBasicMaterial({ color: 0xEF4444 });
    const coil = new THREE.Mesh(coilGeo, coilMat);
    coil.position.set(t * 4.2, 2.4, 3.5);
    group.add(coil);
  }

  return group;
}

// 4. Build Futuristic Central Energy Distribution Hub (SCADA Heart)
export function createCentralHub(x = 0, z = 0) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.name = 'central_hub';
  group.userData = { id: 'central_hub', name: 'Central Energy Distribution Hub', type: 'hub' };

  // Multi-tier octagonal pedestal
  const base1 = new THREE.Mesh(
    new THREE.CylinderGeometry(9, 10, 1.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x0F1B2B, roughness: 0.7, metalness: 0.4 })
  );
  base1.position.y = 0.6;
  base1.receiveShadow = true;
  group.add(base1);

  const base2 = new THREE.Mesh(
    new THREE.CylinderGeometry(7, 8, 1.0, 8),
    new THREE.MeshStandardMaterial({ color: 0x16283D, roughness: 0.5, metalness: 0.6 })
  );
  base2.position.y = 1.7;
  group.add(base2);

  // Outer glowing conduit ring
  const conduitRing = new THREE.Mesh(
    new THREE.TorusGeometry(7.2, 0.18, 16, 64),
    new THREE.MeshBasicMaterial({ color: THEME.hubGlow })
  );
  conduitRing.rotation.x = Math.PI / 2;
  conduitRing.position.y = 1.8;
  group.add(conduitRing);

  // 4 Sci-Fi Containment Pillars
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 7.5, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.8, roughness: 0.2 })
    );
    pillar.position.set(Math.cos(angle) * 4.6, 5.0, Math.sin(angle) * 4.6);
    pillar.castShadow = true;
    group.add(pillar);

    // Vertical neon light strip on pillar
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 6.8, 0.12),
      new THREE.MeshBasicMaterial({ color: THEME.hubGlow })
    );
    strip.position.set(Math.cos(angle) * 4.0, 5.0, Math.sin(angle) * 4.0);
    group.add(strip);
  }

  // Central Plasma Energy Sphere (Pulsing Core)
  const coreGeo = new THREE.SphereGeometry(2.2, 32, 32);
  const coreMat = new THREE.MeshStandardMaterial({
    color: THEME.plasmaCore,
    emissive: THEME.plasmaCore,
    emissiveIntensity: 0.9,
    roughness: 0.1,
    metalness: 0.9,
    transparent: true,
    opacity: 0.92,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.position.y = 5.2;
  group.add(core);

  // Outer orbital energy rings
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.08, 16, 64),
    new THREE.MeshBasicMaterial({ color: 0x7CFFB2 })
  );
  ring1.position.y = 5.2;
  group.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(3.6, 0.08, 16, 64),
    new THREE.MeshBasicMaterial({ color: 0x20D9F5 })
  );
  ring2.position.y = 5.2;
  ring2.rotation.x = Math.PI / 3;
  group.add(ring2);

  group.userData.core = core;
  group.userData.ring1 = ring1;
  group.userData.ring2 = ring2;

  return group;
}

// 5. Build Modern Smart Home (with cutaway server room)
export function createSmartHome({
  id = 'HOME001',
  name = 'Home A',
  x = 24,
  z = -16,
  rotationY = -0.4,
  solarCapacity = 4.8,
  deviceType = 'Raspberry Pi 5 Octa-Cluster',
  isBusy = false,
}) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotationY;
  group.name = id;
  group.userData = { id, name, type: 'smarthome', solarCapacity, deviceType, isBusy };

  // Plot Platform
  const plotGeo = new THREE.BoxGeometry(14, 0.4, 12);
  const plotMat = new THREE.MeshStandardMaterial({ color: 0x0F1C2E, roughness: 0.8 });
  const plot = new THREE.Mesh(plotGeo, plotMat);
  plot.position.y = 0.2;
  plot.receiveShadow = true;
  group.add(plot);

  // Main Home Body
  const bodyGeo = new THREE.BoxGeometry(8.5, 4.2, 7.5);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x1E293B,
    roughness: 0.4,
    metalness: 0.2,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.set(0, 2.3, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Sloped modern roof
  const roofGeo = new THREE.BoxGeometry(9.0, 0.4, 8.0);
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x09121E, roughness: 0.3 });
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.set(0, 4.5, 0);
  roof.rotation.x = 0.08;
  group.add(roof);

  // Rooftop Solar Array (2x3 dark panels)
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const pv = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.08, 1.6),
        new THREE.MeshStandardMaterial({ color: THEME.solarBlue, metalness: 0.8, roughness: 0.2 })
      );
      pv.position.set((c - 1) * 2.6, 4.75, (r - 0.5) * 2.0);
      pv.rotation.x = 0.08;
      group.add(pv);
    }
  }

  // Large Cutaway Panoramic Window into the Server Room
  const winGeo = new THREE.PlaneGeometry(5.2, 2.6);
  const winMat = new THREE.MeshStandardMaterial({
    color: 0x20D9F5,
    transparent: true,
    opacity: 0.35,
    roughness: 0.05,
    metalness: 0.9,
  });
  const win = new THREE.Mesh(winGeo, winMat);
  win.position.set(0, 2.4, 3.77);
  group.add(win);

  // INSIDE SERVER ROOM (Visible through panoramic cutaway)
  // Multi-tier Computing Server Rack
  const rackGeo = new THREE.BoxGeometry(1.6, 2.4, 1.2);
  const rackMat = new THREE.MeshStandardMaterial({ color: 0x0B1320, metalness: 0.8 });
  const rack = new THREE.Mesh(rackGeo, rackMat);
  rack.position.set(-1.4, 2.2, 2.4);
  group.add(rack);

  // Glowing Server Activity LEDs
  const ledColors = isBusy ? [0xF59E0B, 0xEF4444, 0xF59E0B] : [0x00D68F, 0x20D9F5, 0x00D68F];
  ledColors.forEach((col, idx) => {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.15, 0.1),
      new THREE.MeshBasicMaterial({ color: col })
    );
    led.position.set(-1.4, 1.6 + idx * 0.45, 3.02);
    group.add(led);
  });

  // Desktop Computer & Monitor on Desk
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 1.1, 1.0),
    new THREE.MeshStandardMaterial({ color: 0x334155 })
  );
  desk.position.set(1.4, 1.55, 2.4);
  group.add(desk);

  // Glowing Monitor Screen
  const monitor = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.8, 0.08),
    new THREE.MeshBasicMaterial({ color: isBusy ? 0xF59E0B : 0x00D68F })
  );
  monitor.position.set(1.4, 2.4, 2.6);
  group.add(monitor);

  // Exterior Tesla Powerwall (BESS Battery Unit on Garage Wall)
  const bess = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 2.2, 1.4),
    new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.3 })
  );
  bess.position.set(4.35, 2.0, 1.0);
  group.add(bess);

  // Glowing Battery LED Strip
  const bessLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 1.8, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x00D68F })
  );
  bessLed.position.set(4.55, 2.0, 1.0);
  group.add(bessLed);

  // Exterior EV Charger
  const evBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.8, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x0284C7 })
  );
  evBox.position.set(4.35, 1.8, -1.8);
  group.add(evBox);

  // 3D Floating Nameplate
  const nameplate = createTextLabel(name, id);
  nameplate.position.set(0, 5.8, 0);
  group.add(nameplate);

  return group;
}

// 6. Floating Text Label Sprite
export function createTextLabel(text, subtext = '') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = 'rgba(7, 20, 38, 0.85)';
  ctx.roundRect(10, 10, 236, 108, 16);
  ctx.fill();

  ctx.strokeStyle = '#00D68F';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Text
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 30px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 128, 55);

  if (subtext) {
    ctx.fillStyle = '#20D9F5';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(subtext, 128, 88);
  }

  const texture = new THREE.CanvasTexture(canvas);
  const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(4.5, 2.25, 1);
  return sprite;
}

// 7. High-Voltage Transmission Line Curves
export function createPowerConduit(startVec, endVec, color = 0x20D9F5) {
  // Create realistic sagging catenary cable using quadratic bezier
  const midX = (startVec.x + endVec.x) / 2;
  const midZ = (startVec.z + endVec.z) / 2;
  const midY = Math.min(startVec.y, endVec.y) - 1.2; // sag down

  const curve = new THREE.QuadraticBezierCurve3(
    startVec,
    new THREE.Vector3(midX, midY, midZ),
    endVec
  );

  const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.12, 8, false);
  const tubeMat = new THREE.MeshStandardMaterial({
    color: 0x1E293B,
    roughness: 0.6,
  });
  const tube = new THREE.Mesh(tubeGeo, tubeMat);

  // Core glow line
  const glowGeo = new THREE.TubeGeometry(curve, 32, 0.05, 6, false);
  const glowMat = new THREE.MeshBasicMaterial({ color });
  const glow = new THREE.Mesh(glowGeo, glowMat);

  const conduitGroup = new THREE.Group();
  conduitGroup.add(tube);
  conduitGroup.add(glow);

  return { conduitGroup, curve };
}

// 8. Animated Flowing Particle Stream System
export class EnergyParticleStream {
  constructor(curve, color = 0x20D9F5, count = 24, speed = 0.006) {
    this.curve = curve;
    this.count = count;
    this.speed = speed;
    this.offsets = Array.from({ length: count }, (_, i) => i / count);

    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Canvas particle texture
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.4, color === 0xFBBF24 ? '#FBBF24' : color === 0x00D68F ? '#00D68F' : '#20D9F5');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);

    const texture = new THREE.CanvasTexture(canvas);

    const mat = new THREE.PointsMaterial({
      size: 1.2,
      map: texture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.points = new THREE.Points(geo, mat);
    this.update();
  }

  update(deltaMultiplier = 1.0) {
    const posAttr = this.points.geometry.attributes.position;
    for (let i = 0; i < this.count; i++) {
      this.offsets[i] = (this.offsets[i] + this.speed * deltaMultiplier) % 1.0;
      const pt = this.curve.getPointAt(this.offsets[i]);
      posAttr.setXYZ(i, pt.x, pt.y, pt.z);
    }
    posAttr.needsUpdate = true;
  }
}

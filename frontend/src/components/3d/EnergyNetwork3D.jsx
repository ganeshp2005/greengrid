import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { 
  THEME, 
  createSolarStation, 
  createWindStation, 
  createGridPylon, 
  createCentralHub, 
  createSmartHome, 
  createPowerConduit, 
  EnergyParticleStream 
} from './sceneBuilders';

export const EnergyNetwork3D = ({ 
  nodes = [], 
  currentHour = 12, 
  isComputing = false,
  selectedNodeId = null,
  onSelectNode = () => {} 
}) => {
  const mountRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(THEME.bgNavy);
    scene.fog = new THREE.FogExp2(THEME.bgNavy, 0.007);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 300);
    camera.position.set(38, 32, 54);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    // Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2.05; // Prevent camera from going under ground
    controls.minDistance = 12;
    controls.maxDistance = 120;
    controls.target.set(0, 4, 0);
    controlsRef.current = controls;

    // 2. Realistic Ground Grid & Lighting
    const gridHelper = new THREE.GridHelper(120, 60, 0x1F3A5E, 0x0C182A);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);

    // Ambient night/day fill light
    const ambientLight = new THREE.AmbientLight(0x1B2C42, 1.4);
    scene.add(ambientLight);

    // Directional Sunlight (moves with time of day)
    const sunLight = new THREE.DirectionalLight(0xFFF7ED, 1.6);
    sunLight.position.set(-30, 45, 30);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 140;
    sunLight.shadow.camera.left = -40;
    sunLight.shadow.camera.right = 40;
    sunLight.shadow.camera.top = 40;
    sunLight.shadow.camera.bottom = -40;
    scene.add(sunLight);

    // Cyber Electric Cyan Point Light at Central Hub
    const hubLight = new THREE.PointLight(0x20D9F5, 3.5, 40);
    hubLight.position.set(0, 6, 0);
    scene.add(hubLight);

    // 3. Add 3D Stations & Objects
    // A. Solar Energy Station
    const solarStation = createSolarStation(-28, 12);
    scene.add(solarStation);

    // B. Wind Energy Station
    const windStation = createWindStation(-26, -26);
    scene.add(windStation);

    // C. Electricity Grid Transmission Pylon
    const gridStation = createGridPylon(-6, -32);
    scene.add(gridStation);

    // D. Central Energy Hub
    const centralHub = createCentralHub(0, 0);
    scene.add(centralHub);

    // E. 4 Smart Homes with Cutaways
    const homeConfig = [
      { id: 'HOME001', name: 'Home A (Green Oasis)', x: 18, z: -14, rotationY: -0.3, solar: 4.8, dev: 'Raspberry Pi 5 Octa-Cluster' },
      { id: 'HOME002', name: 'Home B (Solar Ridge)', x: 30, z: 0, rotationY: -0.7, solar: 3.2, dev: 'Intel NUC 13 Pro Mini-PC' },
      { id: 'HOME003', name: 'Home C (Windy Peak)', x: 22, z: 18, rotationY: -1.2, solar: 6.0, dev: 'Ryzen 9 + Jetson Orin AI Workstation', isBusy: true },
      { id: 'HOME004', name: 'Home D (Harbor Pod)', x: 6, z: 28, rotationY: -1.7, solar: 2.5, dev: 'Synology Eco-NAS' },
    ];

    const homeGroups = [];
    homeConfig.forEach((cfg) => {
      const home = createSmartHome({
        id: cfg.id,
        name: cfg.name,
        x: cfg.x,
        z: cfg.z,
        rotationY: cfg.rotationY,
        solarCapacity: cfg.solar,
        deviceType: cfg.dev,
        isBusy: cfg.isBusy,
      });
      scene.add(home);
      homeGroups.push(home);
    });

    // 4. Power Conduits & Flowing Energy Particle Streams
    const particleStreams = [];

    // Hub top attachment point
    const hubAttach = new THREE.Vector3(0, 5.2, 0);

    // A. Solar Station to Hub
    const solarConduit = createPowerConduit(new THREE.Vector3(-28, 2.5, 12), hubAttach, THEME.solarEnergy);
    scene.add(solarConduit.conduitGroup);
    const solarStream = new EnergyParticleStream(solarConduit.curve, 0xFBBF24, 28, 0.007);
    scene.add(solarStream.points);
    particleStreams.push(solarStream);

    // B. Wind Station to Hub
    const windConduit = createPowerConduit(new THREE.Vector3(-26, 4.0, -26), hubAttach, THEME.windGreen);
    scene.add(windConduit.conduitGroup);
    const windStream = new EnergyParticleStream(windConduit.curve, 0x00D68F, 28, 0.007);
    scene.add(windStream.points);
    particleStreams.push(windStream);

    // C. Grid Pylon to Hub
    const gridConduit = createPowerConduit(new THREE.Vector3(-6, 16.0, -32), hubAttach, 0xEF4444);
    scene.add(gridConduit.conduitGroup);
    const gridStream = new EnergyParticleStream(gridConduit.curve, 0xEF4444, 20, 0.005);
    scene.add(gridStream.points);
    particleStreams.push(gridStream);

    // D. Hub to Each Smart Home (Cyan high-voltage lines)
    homeConfig.forEach((cfg) => {
      const homeAttach = new THREE.Vector3(cfg.x, 3.2, cfg.z);
      const homeConduit = createPowerConduit(hubAttach, homeAttach, THEME.hubGlow);
      scene.add(homeConduit.conduitGroup);
      const homeStream = new EnergyParticleStream(homeConduit.curve, 0x20D9F5, 24, 0.006);
      scene.add(homeStream.points);
      particleStreams.push(homeStream);
    });

    // 5. Raycasting for Click & Hover Selection
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const selectableObjects = [
      solarStation,
      windStation,
      gridStation,
      centralHub,
      ...homeGroups,
    ];

    const onPointerDown = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(selectableObjects, true);

      if (intersects.length > 0) {
        // Find top-level group with userData
        let curr = intersects[0].object;
        while (curr.parent && !curr.userData?.id) {
          curr = curr.parent;
        }
        if (curr && curr.userData?.id) {
          onSelectNode(curr.userData);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    // 6. Animation Loop
    let animationFrameId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsedTime = clock.getElapsedTime();

      // Rotate Wind Turbines
      if (windStation.userData.rotors) {
        windStation.userData.rotors.forEach((r) => {
          r.hub.rotation.z += r.speed;
        });
      }

      // Pulse Central Plasma Core
      if (centralHub.userData.core) {
        const pulse = 1.0 + Math.sin(elapsedTime * 3) * 0.08;
        centralHub.userData.core.scale.set(pulse, pulse, pulse);
        centralHub.userData.ring1.rotation.z += 0.02;
        centralHub.userData.ring2.rotation.y += 0.025;
      }

      // Update Flowing Energy Particles along Conduits
      const particleSpeedMult = isComputing ? 2.2 : 1.0;
      particleStreams.forEach((stream) => stream.update(particleSpeedMult));

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // 7. Window Resize Handler
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      cancelAnimationFrame(animationFrameId);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [isComputing]);

  // Adjust Sun & Lighting when simulated hour changes
  useEffect(() => {
    // High sun at 12 PM, sunset at 7 PM
    if (cameraRef.current) {
      // Keep camera responsive
    }
  }, [currentHour]);

  // Camera presets controller
  const setCameraView = (viewKey) => {
    if (!cameraRef.current || !controlsRef.current) return;
    const camera = cameraRef.current;
    const controls = controlsRef.current;

    switch (viewKey) {
      case 'overview':
        camera.position.set(38, 32, 54);
        controls.target.set(0, 4, 0);
        break;
      case 'solar':
        camera.position.set(-18, 12, 28);
        controls.target.set(-28, 3, 12);
        break;
      case 'wind':
        camera.position.set(-16, 18, -14);
        controls.target.set(-26, 8, -26);
        break;
      case 'grid':
        camera.position.set(6, 16, -20);
        controls.target.set(-6, 12, -32);
        break;
      case 'homes':
        camera.position.set(36, 14, 18);
        controls.target.set(22, 4, 4);
        break;
      case 'hub':
        camera.position.set(8, 9, 14);
        controls.target.set(0, 5, 0);
        break;
      default:
        camera.position.set(38, 32, 54);
        controls.target.set(0, 4, 0);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[580px] select-none overflow-hidden rounded-2xl border border-slate-border/80 shadow-2xl bg-navy-950">
      {/* 3D WebGL Canvas Mount */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Floating Camera View Director Controls */}
      <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-navy-900/80 backdrop-blur-md border border-slate-700/60 shadow-lg text-xs">
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider px-2">
          3D Camera:
        </span>
        <button
          onClick={() => setCameraView('overview')}
          className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-200 hover:text-white font-medium transition-colors"
        >
          🌐 Global Grid
        </button>
        <button
          onClick={() => setCameraView('solar')}
          className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-amber-300 font-medium transition-colors"
        >
          ☀️ Solar Array
        </button>
        <button
          onClick={() => setCameraView('wind')}
          className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-emerald-300 font-medium transition-colors"
        >
          💨 Wind Farm
        </button>
        <button
          onClick={() => setCameraView('grid')}
          className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-rose-300 font-medium transition-colors"
        >
          ⚡ National Pylon
        </button>
        <button
          onClick={() => setCameraView('homes')}
          className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-neon-cyan font-medium transition-colors"
        >
          🏠 Smart Homes
        </button>
        <button
          onClick={() => setCameraView('hub')}
          className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-cyan-200 font-medium transition-colors"
        >
          🎛️ Central Core
        </button>
      </div>

      {/* Floating 3D Navigation Hint */}
      <div className="absolute bottom-4 left-4 z-20 hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-navy-900/70 backdrop-blur-md border border-slate-800 text-[11px] text-slate-400">
        <span className="w-2 h-2 rounded-full bg-emerald-glow animate-ping" />
        <span>Left-click + drag to rotate • Scroll to zoom • Right-click to pan • Click objects to inspect</span>
      </div>
    </div>
  );
};

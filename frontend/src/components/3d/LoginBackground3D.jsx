import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { THEME, createSmartHome, createWindStation, createPowerConduit, EnergyParticleStream } from './sceneBuilders';

export const LoginBackground3D = () => {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06101E);
    scene.fog = new THREE.FogExp2(0x06101E, 0.015);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.5, 200);
    camera.position.set(16, 12, 28);
    camera.lookAt(0, 3, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);

    // Ground Grid
    const gridHelper = new THREE.GridHelper(80, 40, 0x1E3A5F, 0x0A1626);
    scene.add(gridHelper);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x1B2C42, 1.2);
    scene.add(ambientLight);

    const cyanLight = new THREE.PointLight(0x00D68F, 2.5, 30);
    cyanLight.position.set(4, 8, 6);
    scene.add(cyanLight);

    const windLight = new THREE.PointLight(0x20D9F5, 2.0, 30);
    windLight.position.set(-12, 12, -10);
    scene.add(windLight);

    // Centerpiece Smart Home
    const home = createSmartHome({
      id: 'LOGIN_HOME',
      name: 'GreenGrid Eco-Home',
      x: 0,
      z: 0,
      rotationY: -0.4,
      solarCapacity: 6.0,
      deviceType: 'Decentralized Compute Hub',
      isBusy: true,
    });
    scene.add(home);

    // Wind Turbines in background
    const windStation = createWindStation(-18, -12);
    scene.add(windStation);

    // Animated Green Conduit
    const conduit = createPowerConduit(new THREE.Vector3(-18, 4, -12), new THREE.Vector3(0, 3, 0), 0x00D68F);
    scene.add(conduit.conduitGroup);
    const stream = new EnergyParticleStream(conduit.curve, 0x00D68F, 20, 0.005);
    scene.add(stream.points);

    // Animation Loop with gentle cinematic camera drift
    let animId;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      // Rotate wind turbines
      if (windStation.userData.rotors) {
        windStation.userData.rotors.forEach((r) => {
          r.hub.rotation.z += r.speed * 0.8;
        });
      }

      // Update particle stream
      stream.update(1.0);

      // Gentle camera sway
      camera.position.x = 16 + Math.sin(time * 0.15) * 2.5;
      camera.position.z = 28 + Math.cos(time * 0.15) * 2.0;
      camera.lookAt(0, 3, 0);

      renderer.render(scene, camera);
    };

    animate();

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
      cancelAnimationFrame(animId);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={mountRef} className="absolute inset-0 w-full h-full pointer-events-none opacity-80" />
  );
};

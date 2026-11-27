import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/**
 * Glossy black-chrome torus knot for the scroll scene.
 * Rotation is driven by scroll progress and gently tilted by the cursor.
 */
export function createKnotScene(canvas, { reducedMotion = false } = {}) {
  if (!canvas) return null;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 8.6);

  /* Studio reflections for the black-chrome material */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envMap = pmrem.fromScene(envScene, 0.04).texture;
  scene.environment = envMap;
  envScene.dispose?.();
  pmrem.dispose();

  const group = new THREE.Group();
  scene.add(group);

  const knotGeometry = new THREE.TorusKnotGeometry(1.72, 0.5, 280, 36, 2, 3);
  const knotMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x050506,
    metalness: 1,
    roughness: 0.14,
    envMapIntensity: 2.4,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    iridescence: 0.65,
    iridescenceIOR: 1.55,
    iridescenceThicknessRange: [120, 520],
  });
  const knot = new THREE.Mesh(knotGeometry, knotMaterial);
  group.add(knot);

  /* Thin chromatic contour makes the silhouette readable on black */
  const edgeMaterial = new THREE.LineBasicMaterial({
    color: 0x8b5cf6,
    transparent: true,
    opacity: 0.18,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(knotGeometry, 32), edgeMaterial);
  group.add(edges);

  const lightCyan = new THREE.PointLight(0x22d3ee, 22, 24);
  lightCyan.position.set(-4.5, 3.5, 4.5);
  scene.add(lightCyan);

  const lightPink = new THREE.PointLight(0xe879f9, 18, 24);
  lightPink.position.set(4.5, -2.5, 3.5);
  scene.add(lightPink);

  const lightAmber = new THREE.PointLight(0xfbbf24, 10, 22);
  lightAmber.position.set(0, 5, -4);
  scene.add(lightAmber);

  scene.add(new THREE.AmbientLight(0xffffff, 0.35));

  let scrollProgress = 0;
  let pointerX = 0;
  let pointerY = 0;
  let currentX = 0;
  let currentY = 0;
  let idleSpin = 0;
  let visible = true;
  let running = false;
  let rafId = 0;
  let lastTime = 0;

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderFrame();
  }

  function renderFrame() {
    renderer.render(scene, camera);
  }

  function loop(time) {
    if (!running) return;
    rafId = requestAnimationFrame(loop);

    const delta = Math.min((time - lastTime) / 1000 || 0, 0.05);
    lastTime = time;

    idleSpin += delta * 0.08;

    const targetX = scrollProgress * 0.9 - pointerY * 0.32;
    const targetY = scrollProgress * Math.PI * 2.6 + pointerX * 0.55 + idleSpin;

    currentX += (targetX - currentX) * Math.min(1, delta * 4.5);
    currentY += (targetY - currentY) * Math.min(1, delta * 4.5);

    group.rotation.x = currentX;
    group.rotation.y = currentY;
    group.rotation.z = scrollProgress * -0.35 + pointerX * 0.08;

    renderFrame();
  }

  function start() {
    if (running || reducedMotion || !visible || document.hidden) return;
    running = true;
    lastTime = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  const visibility = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    },
    { threshold: 0.01 }
  );
  visibility.observe(canvas);

  function onVisibilityChange() {
    if (document.hidden) stop();
    else start();
  }
  document.addEventListener("visibilitychange", onVisibilityChange);

  resize();

  if (reducedMotion) {
    group.rotation.set(0.35, 0.8, -0.1);
    renderFrame();
  } else {
    start();
  }

  return {
    setScroll(progress) {
      scrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
      if (reducedMotion) {
        group.rotation.set(scrollProgress * 0.7, scrollProgress * 2.4, 0);
        renderFrame();
      }
    },
    setPointer(x, y) {
      pointerX = THREE.MathUtils.clamp(x, -1, 1);
      pointerY = THREE.MathUtils.clamp(y, -1, 1);
    },
    dispose() {
      stop();
      resizeObserver.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      knotGeometry.dispose();
      knotMaterial.dispose();
      edges.geometry.dispose();
      edgeMaterial.dispose();
      envMap.dispose();
      renderer.dispose();
    },
  };
}

import * as THREE from "three";

/**
 * Full-screen prismatic refraction shader for the SahoraTech hero.
 * Diagonal serrated light beams pulse, shift colour and refract toward the pointer.
 */

const vertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform float uScroll;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float serratedBeam(vec2 p, float offset, float width, float freq, float amp, float phase) {
    float tri = abs(fract(p.y * freq + phase) - 0.5) * 2.0;
    float teeth = tri * amp;
    float wobble = sin(p.y * 1.7 + uTime * 0.35 + phase) * 0.018;
    float d = abs(p.x - offset - teeth - wobble);

    float core = 1.0 - smoothstep(0.0, width, d);
    float glow = 1.0 - smoothstep(0.0, width * 5.5, d);
    return core * 0.55 + glow * glow * 0.85;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = uv - 0.5;
    p.x *= uResolution.x / max(uResolution.y, 1.0);

    /* Pointer-driven glass refraction */
    vec2 m = uMouse;
    p += m * 0.055;
    p.x += sin(p.y * 3.0 + uTime * 0.4) * 0.012 * (1.0 + abs(m.x));
    p.y += cos(p.x * 2.4 - uTime * 0.3) * 0.008;

    /* Rotate into diagonal beams; scroll gently tilts the prism */
    float a = -0.62 + m.x * 0.06 + uScroll * 0.08;
    float c = cos(a);
    float s = sin(a);
    mat2 r = mat2(c, -s, s, c);
    vec2 q = r * p;

    q.y += uTime * 0.045;
    q.x += uScroll * 0.1;

    float b1 = serratedBeam(q, -0.34, 0.055, 9.0, 0.075, 0.0);
    float b2 = serratedBeam(q, -0.12, 0.075, 6.0, 0.110, 0.35 + uTime * 0.04);
    float b3 = serratedBeam(q,  0.12, 0.050, 12.0, 0.060, 0.70 - uTime * 0.03);
    float b4 = serratedBeam(q,  0.34, 0.090, 5.0, 0.130, 1.10 + uTime * 0.02);

    /* Exact requested palette */
    vec3 electricBlue = vec3(0.145, 0.388, 0.922); // #2563EB
    vec3 magenta      = vec3(0.851, 0.275, 0.937); // #D946EF
    vec3 cyan         = vec3(0.024, 0.714, 0.831); // #06B6D4
    vec3 golden       = vec3(0.961, 0.620, 0.043); // #F59E0B

    float pulseA = 0.78 + 0.22 * sin(uTime * 0.7 + q.y * 1.2);
    float pulseB = 0.82 + 0.18 * sin(uTime * 0.9 - q.y * 0.8 + 1.7);
    float shift = 0.5 + 0.5 * sin(uTime * 0.23 + q.y * 0.6);

    vec3 colBlue    = mix(electricBlue, cyan, shift * 0.55);
    vec3 colMagenta = mix(magenta, electricBlue, shift * 0.35);
    vec3 colCyan    = mix(cyan, golden, shift * 0.25);
    vec3 colGold    = mix(golden, magenta, shift * 0.40);

    vec3 col = vec3(0.0196078); /* #050505 */
    col += colBlue    * b1 * pulseA * 0.95;
    col += colMagenta * b2 * pulseB * 0.90;
    col += colCyan    * b3 * pulseA * 0.85;
    col += colGold    * b4 * pulseB * 0.80;

    /* Thin glass caustic shimmer across the beams */
    float shimmer = pow(max(0.0, sin((q.x + q.y) * 42.0 + uTime * 1.6)), 18.0) * 0.06;
    col += vec3(0.6, 0.8, 1.0) * shimmer * (b1 + b2 + b3 + b4);

    /* Fine grain keeps the black from banding */
    float grain = (hash(gl_FragCoord.xy + vec2(uTime)) - 0.5) * 0.018;
    col += grain;

    float vignette = 1.0 - smoothstep(0.35, 1.05, length(p));
    col *= mix(0.58, 1.0, vignette);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createHeroScene(canvas, { reducedMotion = false } = {}) {
  if (!canvas) return null;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x050505, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  camera.position.z = 1;

  const uniforms = {
    uTime: { value: reducedMotion ? 1.4 : 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uScroll: { value: 0 },
  };

  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
  });
  scene.add(new THREE.Mesh(geometry, material));

  const targetMouse = new THREE.Vector2(0, 0);
  const currentMouse = new THREE.Vector2(0, 0);
  let scrollTarget = 0;
  let running = false;
  let rafId = 0;
  let lastTime = 0;
  let visible = true;

  function render() {
    renderer.render(scene, camera);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    renderer.setSize(width, height, false);
    uniforms.uResolution.value.set(width, height);
    render();
  }

  function loop(time) {
    if (!running) return;
    rafId = requestAnimationFrame(loop);

    const delta = Math.min((time - lastTime) / 1000 || 0, 0.05);
    lastTime = time;

    uniforms.uTime.value += delta;
    currentMouse.lerp(targetMouse, Math.min(1, delta * 4.5));
    uniforms.uMouse.value.copy(currentMouse);
    uniforms.uScroll.value += (scrollTarget - uniforms.uScroll.value) * Math.min(1, delta * 3);

    render();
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

  function onPointerMove(event) {
    targetMouse.set(
      (event.clientX / window.innerWidth - 0.5) * 2,
      (0.5 - event.clientY / window.innerHeight) * 2
    );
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

  function onDocumentVisibility() {
    if (document.hidden) stop();
    else start();
  }

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("visibilitychange", onDocumentVisibility);

  resize();

  if (reducedMotion) render();
  else start();

  return {
    setScroll(progress) {
      scrollTarget = THREE.MathUtils.clamp(progress, 0, 1);
      if (reducedMotion) {
        uniforms.uScroll.value = scrollTarget;
        render();
      }
    },
    dispose() {
      stop();
      resizeObserver.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onDocumentVisibility);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}

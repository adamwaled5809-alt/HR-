import { gsap } from 'gsap';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const W = 1920;
const H = 1080;
const DURATION = 25;
const TAU = Math.PI * 2;
const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d', { alpha: false });
const playButton = document.getElementById('play');
const restartButton = document.getElementById('restart');
const exportButton = document.getElementById('export');
const timelineInput = document.getElementById('timeline');
const timestamp = document.getElementById('timestamp');
const status = document.getElementById('status');
const stagePlay = document.getElementById('stage-play');

const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const lerp = (a, b, amount) => a + (b - a) * amount;
const easeOutExpo = (value) => value >= 1 ? 1 : 1 - Math.pow(2, -10 * value);
const easeInOutCubic = (value) => value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2;
const easeOutCubic = (value) => 1 - Math.pow(1 - value, 3);

function mulberry32(seed) {
  return function random() {
    let value = seed += 0x6D2B79F5;
    value = Math.imul(value ^ value >>> 15, value | 1);
    value ^= value + Math.imul(value ^ value >>> 7, value | 61);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}

const random = mulberry32(0x4E455842);
const state = {
  hook: 0,
  rings: 0,
  form: 0,
  hookType: 0,
  burst: 0,
  travel: 0,
  word1: 0,
  word2: 0,
  word3: 0,
  word4: 0,
  word5: 0,
  reveal: 0,
  object: 0,
  camera: 0,
  brand: 0,
  logo: 0,
  tagline: 0,
  final: 0,
  endcard: 0,
  sweep: 0,
  end: 0
};

const timeline = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
timeline.to(state, { end: 1, duration: DURATION, ease: 'none' }, 0);
timeline.to(state, { hook: 1, duration: 0.7 }, 0.15);
timeline.to(state, { rings: 1, duration: 3.4, ease: 'none' }, 0.4);
timeline.to(state, { form: 1, duration: 2, ease: 'power2.inOut' }, 0.9);
timeline.to(state, { hookType: 1, duration: 1.3 }, 1.9);
timeline.to(state, { burst: 1, duration: 1.6, ease: 'power2.in' }, 4);
timeline.to(state, { travel: 1, duration: 5, ease: 'none' }, 4);
timeline.to(state, { word1: 1, duration: 0.75 }, 4.25);
timeline.to(state, { word2: 1, duration: 0.75 }, 4.85);
timeline.to(state, { word3: 1, duration: 0.75 }, 5.45);
timeline.to(state, { word4: 1, duration: 0.75 }, 6.05);
timeline.to(state, { word5: 1, duration: 0.75 }, 6.65);
timeline.to(state, { reveal: 1, duration: 1.4, ease: 'power2.inOut' }, 9);
timeline.to(state, { object: 1, duration: 2.2 }, 9.1);
timeline.to(state, { camera: 1, duration: 6, ease: 'none' }, 9);
timeline.to(state, { brand: 1, duration: 1.6, ease: 'power2.inOut' }, 15);
timeline.to(state, { logo: 1, duration: 1.4 }, 15.3);
timeline.to(state, { tagline: 1, duration: 1.2 }, 16.2);
timeline.to(state, { final: 1, duration: 1, ease: 'power2.inOut' }, 21);
timeline.to(state, { endcard: 1, duration: 1.3 }, 21.15);
timeline.to(state, { sweep: 1, duration: 3.6, ease: 'none' }, 21.2);

const glCanvas = document.createElement('canvas');
const renderer = new THREE.WebGLRenderer({
  canvas: glCanvas,
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.setClearColor(0x000000, 0);

const scene3 = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene3.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const camera3 = new THREE.PerspectiveCamera(32, W / H, 0.1, 100);
scene3.add(new THREE.AmbientLight(0x8296ff, 0.45));
const keyLight = new THREE.DirectionalLight(0xffffff, 3);
keyLight.position.set(4, 5, 6);
scene3.add(keyLight);
const rimLight = new THREE.DirectionalLight(0x1755ff, 5);
rimLight.position.set(-5, -2, -4);
scene3.add(rimLight);
const blueLight = new THREE.PointLight(0x1648ff, 35, 20);
blueLight.position.set(0, 0, 3);
scene3.add(blueLight);

const core = new THREE.Group();
const silverMaterial = new THREE.MeshStandardMaterial({ color: 0xb8c4d8, metalness: 1, roughness: 0.2 });
const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x111a2c, metalness: 0.92, roughness: 0.22, emissive: 0x061a4a, emissiveIntensity: 0.7 });
const blueMaterial = new THREE.MeshStandardMaterial({ color: 0x0644ff, emissive: 0x0238ff, emissiveIntensity: 3.5, metalness: 0.35, roughness: 0.24 });
const outerRing = new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.16, 256, 32, 2, 3), silverMaterial);
const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.03, 32, 192), blueMaterial);
const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), darkMaterial);
const crystalEdges = new THREE.LineSegments(
  new THREE.EdgesGeometry(crystal.geometry),
  new THREE.LineBasicMaterial({ color: 0x4c7dff, transparent: true, opacity: 0.85 })
);
crystal.add(crystalEdges);
const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.012, 16, 256), blueMaterial);
orbit.rotation.x = Math.PI / 2.4;
orbit.rotation.y = Math.PI / 5;
core.add(outerRing, innerRing, crystal, orbit);
core.rotation.set(0.45, -0.4, 0.1);
scene3.add(core);

const particles = [];
const PARTICLE_COUNT = 1100;
for (let index = 0; index < PARTICLE_COUNT; index += 1) {
  const u = index / PARTICLE_COUNT * TAU;
  const radius = 0.72 + 0.24 * Math.cos(3 * u + 0.4);
  const direction = new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize();
  particles.push({
    tx: radius * Math.cos(2 * u) + (random() - 0.5) * 0.035,
    ty: radius * Math.sin(2 * u) + (random() - 0.5) * 0.035,
    tz: 0.34 * Math.sin(3 * u) + (random() - 0.5) * 0.035,
    dx: direction.x,
    dy: direction.y,
    dz: direction.z,
    speed: 0.55 + random() * 1.25,
    birth: 0.9 + random() * 1.25,
    size: 0.8 + random() * 2.1,
    tone: random(),
    phase: random() * TAU,
    offsetX: (random() - 0.5) * 24,
    offsetY: (random() - 0.5) * 24
  });
}

function rotatePoint(x, y, z, rotationX, rotationY) {
  const cosX = Math.cos(rotationX);
  const sinX = Math.sin(rotationX);
  const cosY = Math.cos(rotationY);
  const sinY = Math.sin(rotationY);
  const y1 = y * cosX - z * sinX;
  const z1 = y * sinX + z * cosX;
  const x2 = x * cosY + z1 * sinY;
  const z2 = -x * sinY + z1 * cosY;
  return { x: x2, y: y1, z: z2 };
}

function projectPoint(x, y, z, rotationX, rotationY, scale, centerX, centerY) {
  const rotated = rotatePoint(x, y, z, rotationX, rotationY);
  const perspective = 5.2 / (5.2 - rotated.z);
  return {
    x: centerX + rotated.x * scale * perspective,
    y: centerY + rotated.y * scale * perspective,
    z: rotated.z,
    perspective
  };
}

function knotTarget(particle, time) {
  return projectPoint(
    particle.tx,
    particle.ty,
    particle.tz,
    0.35 + Math.sin(time * 0.4) * 0.1,
    time * 0.25,
    190,
    960,
    420
  );
}

function particlePosition(particle, time) {
  const target = knotTarget(particle, Math.min(time, 4));
  if (time < 4) {
    const progress = easeInOutCubic(clamp((time - particle.birth) / 1.4));
    const startX = 960 + particle.offsetX;
    const startY = 420 + particle.offsetY;
    const swirl = Math.sin(progress * Math.PI) * 46;
    return {
      x: lerp(startX, target.x, progress) + Math.cos(particle.phase) * swirl,
      y: lerp(startY, target.y, progress) + Math.sin(particle.phase) * swirl,
      z: target.z,
      perspective: target.perspective
    };
  }
  const breakProgress = easeInOutCubic(clamp((time - 4 - particle.birth * 0.12) / 3.8));
  const distance = 260 + particle.speed * 460;
  const revealPull = clamp((time - 9) / 2) * 0.35;
  const x = target.x + particle.dx * distance * breakProgress;
  const y = target.y + particle.dy * distance * breakProgress + Math.sin(time * 1.4 + particle.phase) * 18 * breakProgress;
  return {
    x: lerp(x, 960 + particle.dx * 90, revealPull),
    y: lerp(y, 500 + particle.dy * 90, revealPull),
    z: target.z + particle.dz * breakProgress * 420,
    perspective: target.perspective * (1 + breakProgress * 0.35)
  };
}

function drawBackground(time) {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);
  if (time < 0.12) return;
  const finalGlow = state.final * 0.5;
  const revealGlow = state.reveal * (1 - state.final) * 0.35;
  const intensity = 0.12 + finalGlow + revealGlow + state.hook * 0.08;
  const gradient = ctx.createRadialGradient(960, 480, 0, 960, 480, 980);
  gradient.addColorStop(0, `rgba(8, 28, 92, ${intensity})`);
  gradient.addColorStop(0.42, `rgba(3, 10, 34, ${intensity * 0.55})`);
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);
}

function drawHook(time) {
  if (time > 4.2) return;
  const appear = clamp((time - 0.15) / 0.5) * state.hook;
  const fade = 1 - clamp((time - 3.4) / 0.8);
  const pulse = 0.5 + 0.5 * Math.sin(time * 5.5);
  const centerX = 960;
  const centerY = 420;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const glow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 70 + pulse * 34);
  glow.addColorStop(0, `rgba(210, 230, 255, ${0.95 * appear * fade})`);
  glow.addColorStop(0.12, `rgba(60, 120, 255, ${0.8 * appear * fade})`);
  glow.addColorStop(0.42, `rgba(20, 70, 255, ${0.22 * appear * fade})`);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(centerX - 130, centerY - 130, 260, 260);
  for (let index = 0; index < 6; index += 1) {
    const start = 0.45 + index * 0.5;
    const progress = clamp((time - start) / 1.8);
    if (progress <= 0 || progress >= 1) continue;
    const radius = 18 + easeOutCubic(progress) * 430;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, TAU);
    ctx.strokeStyle = `rgba(50, 110, 255, ${(1 - progress) * 0.34 * fade})`;
    ctx.lineWidth = 0.6 + (1 - progress) * 1.8;
    ctx.stroke();
  }
  ctx.restore();
}

function drawParticles(time) {
  const fade = 1 - state.reveal;
  if (fade <= 0 || time < 0.8) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const particle of particles) {
    const appear = clamp((time - particle.birth) / 0.35);
    if (appear <= 0) continue;
    const position = particlePosition(particle, time);
    const twinkle = 0.68 + 0.32 * Math.sin(time * 3 + particle.phase);
    const alpha = appear * fade * twinkle * 0.82;
    if (time > 4 && time < 9.4) {
      const previous = particlePosition(particle, Math.max(4, time - 0.075));
      ctx.beginPath();
      ctx.moveTo(previous.x, previous.y);
      ctx.lineTo(position.x, position.y);
      ctx.strokeStyle = `rgba(35, 95, 255, ${alpha * 0.28})`;
      ctx.lineWidth = Math.max(0.5, particle.size * 0.55);
      ctx.stroke();
    }
    const size = particle.size * position.perspective;
    ctx.beginPath();
    ctx.arc(position.x, position.y, size, 0, TAU);
    ctx.fillStyle = particle.tone > 0.78
      ? `rgba(190, 215, 255, ${alpha})`
      : `rgba(35, 95, 255, ${alpha * 0.9})`;
    ctx.fill();
  }
  ctx.restore();
}

function renderCore(time, alpha, scale) {
  if (alpha <= 0.001) return;
  const local = Math.max(0, time - 9);
  core.rotation.x = 0.35 + local * 0.16;
  core.rotation.y = -0.5 + local * 0.38;
  core.rotation.z = 0.12 + Math.sin(local * 0.35) * 0.08;
  core.scale.setScalar(scale);
  const cameraAngle = lerp(-0.65, 0.75, state.camera);
  camera3.position.set(Math.sin(cameraAngle) * 7.4, 0.5 + Math.sin(local * 0.25) * 0.35, Math.cos(cameraAngle) * 7.4);
  camera3.lookAt(0, 0, 0);
  renderer.render(scene3, camera3);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'screen';
  ctx.drawImage(glCanvas, 0, 0);
  ctx.restore();
}

function drawTechnicalGraphics(time) {
  const alpha = clamp((time - 8.7) / 1.2) * (1 - clamp((time - 14.7) / 0.8));
  if (alpha <= 0) return;
  ctx.save();
  ctx.translate(960, 500);
  ctx.globalAlpha = alpha * 0.24;
  ctx.strokeStyle = '#2d5bff';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 16]);
  ctx.lineDashOffset = -time * 18;
  ctx.beginPath();
  ctx.arc(0, 0, 330, 0, TAU);
  ctx.stroke();
  ctx.lineDashOffset = time * 12;
  ctx.beginPath();
  ctx.arc(0, 0, 420, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = alpha * 0.16;
  ctx.beginPath();
  ctx.moveTo(-520, 0);
  ctx.lineTo(-390, 0);
  ctx.moveTo(390, 0);
  ctx.lineTo(520, 0);
  ctx.moveTo(0, -390);
  ctx.lineTo(0, -330);
  ctx.moveTo(0, 330);
  ctx.lineTo(0, 390);
  ctx.stroke();
  ctx.restore();
}

function drawStreaks(time, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.translate(960, 540);
  ctx.rotate(-0.22);
  for (let index = 0; index < 3; index += 1) {
    const x = ((time * 190 + index * 760) % 2500) - 1250;
    const gradient = ctx.createLinearGradient(x - 220, 0, x + 220, 0);
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(0.5, `rgba(40, 95, 255, ${alpha * (0.08 + index * 0.025)})`);
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x - 220, -620 + index * 170, 440, 2 + index);
  }
  ctx.restore();
}

function trackedWidth(text, tracking) {
  let width = 0;
  for (const character of text) width += ctx.measureText(character).width + tracking;
  return Math.max(0, width - tracking);
}

function drawTrackedText(text, centerX, y, tracking, fill, alpha = 1) {
  if (alpha <= 0) return;
  const width = trackedWidth(text, tracking);
  let x = centerX - width / 2;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  for (const character of text) {
    ctx.fillText(character, x, y);
    x += ctx.measureText(character).width + tracking;
  }
  ctx.restore();
}

function silverGradient(y, size) {
  const gradient = ctx.createLinearGradient(0, y - size, 0, y);
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(0.52, '#dce5f5');
  gradient.addColorStop(1, '#8794ad');
  return gradient;
}

function drawKineticText(text, centerX, y, size, progress, tracking = 8, alpha = 1) {
  if (progress <= 0 || alpha <= 0) return;
  ctx.font = `800 ${size}px InterLocal, Inter, "Helvetica Neue", Arial, sans-serif`;
  const characters = [...text];
  const widths = characters.map((character) => ctx.measureText(character).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + tracking * (characters.length - 1);
  let x = centerX - total / 2;
  const fill = silverGradient(y, size);
  characters.forEach((character, index) => {
    const local = clamp((progress - index * 0.022) / 0.72);
    const eased = easeOutExpo(local);
    ctx.save();
    ctx.globalAlpha = local * alpha;
    ctx.fillStyle = fill;
    ctx.shadowColor = 'rgba(45, 105, 255, 0.35)';
    ctx.shadowBlur = (1 - eased) * 28;
    ctx.fillText(character, x, y + (1 - eased) * size * 0.55);
    ctx.restore();
    x += widths[index] + tracking;
  });
}

function drawWordLine(words, y, size, progresses, tracking = 5) {
  ctx.font = `750 ${size}px InterLocal, Inter, "Helvetica Neue", Arial, sans-serif`;
  const spaceWidth = size * 0.28;
  const widths = words.map((word) => trackedWidth(word, tracking));
  const total = widths.reduce((sum, width) => sum + width, 0) + spaceWidth * (words.length - 1);
  let x = 960 - total / 2;
  const fill = silverGradient(y, size);
  words.forEach((word, index) => {
    const progress = progresses[index];
    const eased = easeOutExpo(progress);
    if (progress > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 12, y - size * 1.08, widths[index] + 24, size * 1.28);
      ctx.clip();
      ctx.globalAlpha = progress;
      ctx.fillStyle = fill;
      ctx.shadowColor = 'rgba(45, 105, 255, 0.28)';
      ctx.shadowBlur = (1 - eased) * 24;
      ctx.fillText(word, x, y + (1 - eased) * size * 0.48);
      ctx.restore();
    }
    x += widths[index] + spaceWidth;
  });
}

function strokeSegment(x1, y1, x2, y2, progress, color, width) {
  const eased = easeOutCubic(clamp(progress));
  if (eased <= 0) return;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(lerp(x1, x2, eased), lerp(y1, y2, eased));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawNexoraMark(centerX, centerY, size, progress, alpha) {
  if (alpha <= 0 || progress <= 0) return;
  const eased = easeOutExpo(progress);
  const radius = size * 0.5;
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.scale(0.82 + eased * 0.18, 0.82 + eased * 0.18);
  ctx.globalAlpha = alpha;
  const hexGradient = ctx.createLinearGradient(-radius, -radius, radius, radius);
  hexGradient.addColorStop(0, '#8fb4ff');
  hexGradient.addColorStop(0.5, '#2457ff');
  hexGradient.addColorStop(1, '#8fb4ff');
  ctx.beginPath();
  for (let index = 0; index < 6; index += 1) {
    const angle = -Math.PI / 2 + index * TAU / 6;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.strokeStyle = hexGradient;
  ctx.lineWidth = size * 0.022;
  ctx.globalAlpha = alpha * eased * 0.85;
  ctx.stroke();
  ctx.globalAlpha = alpha;
  const left = -radius * 0.28;
  const right = radius * 0.28;
  const top = -radius * 0.45;
  const bottom = radius * 0.45;
  const lineWidth = size * 0.065;
  strokeSegment(left, bottom, left, top, progress * 1.5, '#f4f8ff', lineWidth);
  strokeSegment(left, top, right, bottom, progress * 1.5 - 0.45, '#f4f8ff', lineWidth);
  strokeSegment(right, bottom, right, top, progress * 1.5 - 0.9, '#f4f8ff', lineWidth);
  ctx.restore();
}

function drawTypography(time) {
  if (time < 4.2) {
    const fade = 1 - clamp((time - 3.65) / 0.55);
    drawKineticText('THE FUTURE', 960, 790, 150, state.hookType, 12, fade);
  }
  if (time >= 4 && time < 10) {
    const fade = 1 - clamp((time - 8.7) / 0.8);
    ctx.save();
    ctx.globalAlpha = fade;
    drawWordLine(["ISN'T", 'SOMETHING'], 500, 122, [state.word1 * fade, state.word2 * fade], 5);
    drawWordLine(['YOU', 'WAIT', 'FOR.'], 650, 122, [state.word3 * fade, state.word4 * fade, state.word5 * fade], 5);
    ctx.restore();
  }
  if (time >= 15 && time < 22.2) {
    const fade = 1 - state.final;
    drawNexoraMark(960, 330, 148, state.logo, fade);
    drawKineticText('NEXORA', 960, 590, 124, state.logo, 24, fade);
    ctx.font = '500 32px InterLocal, Inter, "Helvetica Neue", Arial, sans-serif';
    const taglineProgress = easeOutExpo(state.tagline);
    drawTrackedText(
      "THINK BEYOND. BUILD WHAT'S NEXT.",
      960,
      720 + (1 - taglineProgress) * 24,
      7,
      '#9fb2d8',
      state.tagline * fade
    );
  }
  if (time >= 21) {
    const alpha = state.endcard;
    drawNexoraMark(960, 320, 132, alpha, alpha);
    drawKineticText('NEXORA', 960, 570, 138, alpha, 26);
    ctx.font = '500 38px InterLocal, Inter, "Helvetica Neue", Arial, sans-serif';
    drawTrackedText('THE FUTURE IS YOURS.', 960, 710, 10, '#b7c8ec', alpha);
  }
}

function drawFinalSweep(time) {
  if (time < 21) return;
  const progress = state.sweep;
  const x = lerp(-500, 2420, progress);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const gradient = ctx.createRadialGradient(x, 480, 0, x, 480, 520);
  gradient.addColorStop(0, `rgba(35, 90, 255, ${0.2 * (1 - Math.abs(progress - 0.5) * 1.2)})`);
  gradient.addColorStop(0.45, 'rgba(20, 60, 180, 0.06)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function drawVignette() {
  const vignette = ctx.createRadialGradient(960, 540, 320, 960, 540, 1120);
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(0.72, 'rgba(0, 0, 0, 0.12)');
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.62)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);
}

function drawTransitions(time) {
  for (const cut of [4, 9, 15, 21]) {
    const elapsed = time - cut;
    if (elapsed < 0 || elapsed > 0.45) continue;
    const alpha = (1 - elapsed / 0.45) * 0.075;
    ctx.fillStyle = `rgba(70, 120, 255, ${alpha})`;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = `rgba(220, 235, 255, ${alpha * 0.5})`;
    ctx.fillRect(0, 539, W, 2);
  }
}

function render(time) {
  drawBackground(time);
  drawHook(time);
  drawTechnicalGraphics(time);
  drawParticles(time);
  const coreAlpha = state.object * (1 - state.brand);
  const coreScale = 0.5 + state.object * 0.5 - state.brand * 0.25;
  renderCore(time, coreAlpha, coreScale);
  drawStreaks(time, state.reveal * (1 - state.brand) * 0.9 + state.final * 0.45);
  drawTypography(time);
  drawFinalSweep(time);
  drawVignette();
  drawTransitions(time);
}

let currentTime = 0;
let playing = false;
let playStartedAt = 0;
let playStartTime = 0;
let recorder = null;
let recording = false;

function formatTime(time) {
  const minutes = Math.floor(time / 60);
  const seconds = time % 60;
  return `${String(minutes).padStart(2, '0')}:${seconds.toFixed(2).padStart(5, '0')}`;
}

function updateUI() {
  timelineInput.value = String(currentTime);
  timestamp.textContent = `${formatTime(currentTime)} / ${formatTime(DURATION)}`;
  playButton.textContent = playing ? 'Pause' : 'Play';
  stagePlay.textContent = playing ? '❚❚' : '▶';
}

function setPlaying(value) {
  if (value && !playing) {
    playStartedAt = performance.now();
    playStartTime = currentTime;
  }
  playing = value;
  updateUI();
}

function renderAt(time) {
  currentTime = clamp(time, 0, DURATION);
  timeline.seek(currentTime);
  render(currentTime);
  updateUI();
}

function togglePlay() {
  if (!playing && currentTime >= DURATION) renderAt(0);
  setPlaying(!playing);
}

function restart() {
  renderAt(0);
  setPlaying(true);
}

function chooseMimeType() {
  const candidates = [
    'video/mp4;codecs=avc1.42E01E',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm'
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || '';
}

function exportVideo() {
  if (recording) return;
  if (!canvas.captureStream || !window.MediaRecorder) {
    status.textContent = 'Video export is not supported in this browser.';
    return;
  }
  const mimeType = chooseMimeType();
  const stream = canvas.captureStream(30);
  const chunks = [];
  recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 16000000
  });
  recording = true;
  exportButton.disabled = true;
  playButton.disabled = true;
  restartButton.disabled = true;
  timelineInput.disabled = true;
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };
  recorder.onstop = () => {
    const type = mimeType || 'video/webm';
    const blob = new Blob(chunks, { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nexora-25s.${type.includes('mp4') ? 'mp4' : 'webm'}`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    recording = false;
    recorder = null;
    exportButton.disabled = false;
    playButton.disabled = false;
    restartButton.disabled = false;
    timelineInput.disabled = false;
    setPlaying(false);
    renderAt(DURATION);
    status.textContent = `Exported ${type.includes('mp4') ? 'MP4' : 'WebM'} · 25 seconds · 30 FPS`;
  };
  renderAt(0);
  recorder.start(100);
  setPlaying(true);
  status.textContent = 'Recording 25 seconds in real time…';
}

function tick(now) {
  if (playing) {
    currentTime = playStartTime + (now - playStartedAt) / 1000;
    if (currentTime >= DURATION) {
      currentTime = DURATION;
      setPlaying(false);
      if (recorder && recorder.state === 'recording') recorder.stop();
    }
    renderAt(currentTime);
  }
  requestAnimationFrame(tick);
}

playButton.addEventListener('click', togglePlay);
stagePlay.addEventListener('click', togglePlay);
restartButton.addEventListener('click', restart);
exportButton.addEventListener('click', exportVideo);
timelineInput.addEventListener('input', () => {
  setPlaying(false);
  renderAt(Number(timelineInput.value));
});

window.nexora = {
  canvas,
  duration: DURATION,
  renderAt,
  play: () => setPlaying(true),
  pause: () => setPlaying(false),
  restart,
  exportVideo,
  get time() {
    return currentTime;
  },
  get recording() {
    return recording;
  }
};

renderAt(0);
setPlaying(true);
requestAnimationFrame(tick);

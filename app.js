import * as THREE from 'three';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { DRACOLoader } from './vendor/DRACOLoader.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { MUSCLE_GROUPS } from './exercises.js';

const viewer = document.querySelector('#viewer');
const canvas = document.querySelector('#model');
const overlay = document.querySelector('#labels');
const leaders = document.querySelector('#leaders');
const toggle = document.querySelector('#annotations');
const panel = document.querySelector('#exercises');
const loading = document.querySelector('#loading');
const views = document.querySelectorAll('[data-view]');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const norm = (s) => (s || '').toLowerCase().replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
const HEAD_FIT = { scale: 1.30, dropY: 0.025, pushZ: 0.0, neckCut: 0.053 };
const angles = { front: 0, back: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 };
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(26, 1, 0.025, 60);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.12;
controls.autoRotate = false;
controls.zoomToCursor = true;
controls.rotateSpeed = 0.72;
const center = new THREE.Vector3();
const groupsByName = new Map();
const surfaces = [];
const groups = MUSCLE_GROUPS.map((data, index) => {
  const color = new THREE.Color(0xbc5d4f).offsetHSL((index % 3 - 1) * 0.005, 0, (index % 5 - 2) * 0.012);
  const group = {
    data, color, material: plaster(color), facing: new THREE.Vector3(...data.facing).normalize(),
    bounds: new THREE.Box3(), sideBounds: new THREE.Box3(), anchor: new THREE.Vector3()
  };
  for (const name of data.meshes) groupsByName.set(norm(name), group);
  return group;
});

let renderer, modelSize, fitDistance, flight;
let selected = null;
let hovered = null;
let frame = 0;
let width = 0;
let height = 0;

function plaster(color) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.84, metalness: 0 });
}

function setupStudio() {
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.localClippingEnabled = true;
  const studio = document.createElement('canvas');
  studio.width = 512;
  studio.height = 256;
  const context = studio.getContext('2d');
  const sky = context.createLinearGradient(0, 0, 0, studio.height);
  sky.addColorStop(0, '#ffffff');
  sky.addColorStop(0.45, '#f1f5fa');
  sky.addColorStop(0.65, '#c8d1da');
  sky.addColorStop(1, '#acb5bc');
  context.fillStyle = sky;
  context.fillRect(0, 0, studio.width, studio.height);
  const texture = new THREE.CanvasTexture(studio);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(texture).texture;
  scene.environmentIntensity = 0.62;
  pmrem.dispose();
  texture.dispose();

  scene.add(camera);
  for (const [color, intensity, position] of [
    [0xfff8f1, 2.1, [-3, 4, 4]], [0xeff7ff, 1.05, [4, 1, 2]], [0xffffff, 1.85, [1, 3, -4]]
  ]) {
    const light = new THREE.DirectionalLight(color, intensity);
    light.position.set(...position);
    camera.add(light, light.target);
  }
}

function groundShadow(floor) {
  const disk = document.createElement('canvas');
  disk.width = disk.height = 256;
  const context = disk.getContext('2d');
  const shade = context.createRadialGradient(128, 128, 0, 128, 128, 128);
  shade.addColorStop(0, 'rgba(77, 98, 114, 0.23)');
  shade.addColorStop(0.52, 'rgba(96, 116, 131, 0.10)');
  shade.addColorStop(1, 'rgba(112, 132, 149, 0)');
  context.fillStyle = shade;
  context.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(disk);
  texture.colorSpace = THREE.SRGBColorSpace;
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.89, 0.46),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(center.x, floor - 0.002, center.z);
  scene.add(shadow);
}

function setIndexedBounds(geom, kept) {
  geom.setIndex(kept);
  const pos = geom.getAttribute('position');
  const box = new THREE.Box3();
  const pt = new THREE.Vector3();
  for (let i = 0; i < kept.length; i++) {
    pt.fromBufferAttribute(pos, kept[i]);
    box.expandByPoint(pt);
  }
  geom.boundingBox = box;
  geom.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
}

function trimAbdominalSheath(root) {
  const rectusMeshes = [];
  const externalObliques = [];
  root.traverse(mesh => {
    if (!mesh.isMesh) return;
    const name = norm(mesh.userData.name || mesh.name);
    if (name === 'left rectus abdominis' || name === 'right rectus abdominis') {
      rectusMeshes.push(mesh);
    } else if (name === 'left external oblique' || name === 'right external oblique') {
      externalObliques.push(mesh);
    } else if (name === 'left internal oblique' || name === 'right internal oblique') {
      mesh.visible = false;
    }
  });
  if (!rectusMeshes.length || !externalObliques.length) return;

  // Compute rectus abdominis world-space silhouette (outer |x| per height slice)
  const SLICE = 0.012;
  const profile = new Map();
  let minY = Infinity, maxY = -Infinity, midZ = 0, countZ = 0;
  const v = new THREE.Vector3();
  for (const mesh of rectusMeshes) {
    const pos = mesh.geometry.getAttribute('position');
    if (!pos) continue;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
      const ax = Math.abs(v.x - center.x);
      const key = Math.round(v.y / SLICE);
      const prev = profile.get(key) || 0;
      if (ax > prev) profile.set(key, ax);
      if (v.y < minY) minY = v.y;
      if (v.y > maxY) maxY = v.y;
      midZ += v.z;
      countZ++;
    }
  }
  if (!countZ) return;
  midZ /= countZ;

  const rectusHalfWidth = (y) => {
    const k = Math.round(y / SLICE);
    return Math.max(profile.get(k) || 0, profile.get(k - 1) || 0, profile.get(k + 1) || 0);
  };

  // Remove external oblique aponeurosis triangles lying directly over rectus abdominis
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const triCenter = new THREE.Vector3();
  for (const mesh of externalObliques) {
    const geom = mesh.geometry;
    const pos = geom.getAttribute('position');
    if (!pos) continue;
    const idx = geom.getIndex();
    const triCount = idx ? idx.count / 3 : pos.count / 3;
    const kept = [];
    for (let t = 0; t < triCount; t++) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      a.fromBufferAttribute(pos, i0).applyMatrix4(mesh.matrixWorld);
      b.fromBufferAttribute(pos, i1).applyMatrix4(mesh.matrixWorld);
      c.fromBufferAttribute(pos, i2).applyMatrix4(mesh.matrixWorld);
      triCenter.copy(a).add(b).add(c).multiplyScalar(1 / 3);

      const inY = triCenter.y >= minY - 0.015 && triCenter.y <= maxY + 0.015;
      const inFront = triCenter.z > midZ - 0.015;
      const limitX = rectusHalfWidth(triCenter.y);
      const overRectus = inY && inFront && limitX > 0 && Math.abs(triCenter.x - center.x) < limitX + 0.004;
      if (!overRectus) kept.push(i0, i1, i2);
    }
    if (kept.length) {
      setIndexedBounds(geom, kept);
    }
  }
}

function trimBackAponeurosis(root) {
  const lats = [];
  const lumbarErectors = [];
  let trapsBottomY = Infinity;
  const tmpBox = new THREE.Box3();
  root.traverse(mesh => {
    if (!mesh.isMesh) return;
    const name = norm(mesh.userData.name || mesh.name);
    if (name === 'left latissimus dorsi' || name === 'right latissimus dorsi') {
      lats.push(mesh);
    } else if (
      name === 'left iliocostalis lumborum' || name === 'right iliocostalis lumborum' ||
      name === 'left longissimus thoracis' || name === 'right longissimus thoracis'
    ) {
      lumbarErectors.push(mesh);
    } else if (name === 'ascending part of left trapezius' || name === 'ascending part of right trapezius') {
      tmpBox.setFromObject(mesh);
      if (tmpBox.min.y < trapsBottomY) trapsBottomY = tmpBox.min.y;
    } else if (
      name === 'left posterior layer of thoracolumbar fascia' ||
      name === 'right posterior layer of thoracolumbar fascia' ||
      name === 'left middle layer of thoracolumbar fascia' ||
      name === 'right middle layer of thoracolumbar fascia' ||
      name === 'left serratus posterior inferior' ||
      name === 'right serratus posterior inferior'
    ) {
      mesh.visible = false;
    }
  });

  if (!lats.length || !lumbarErectors.length) return;

  // Lumbar window: from bottom of erectors up to just above the lower tip of trapezius
  let lumbarMinY = Infinity;
  for (const mesh of lumbarErectors) {
    tmpBox.setFromObject(mesh);
    if (tmpBox.min.y < lumbarMinY) lumbarMinY = tmpBox.min.y;
  }
  const lumbarTopY = Number.isFinite(trapsBottomY) ? trapsBottomY + 0.025 : lumbarMinY + 0.24;

  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const triCenter = new THREE.Vector3();

  // 1) Trim erector spinae meshes above lumbarTopY so "下背" stays strictly in the lumbar region
  for (const mesh of lumbarErectors) {
    const geom = mesh.geometry;
    const pos = geom.getAttribute('position');
    if (!pos) continue;
    const idx = geom.getIndex();
    const triCount = idx ? idx.count / 3 : pos.count / 3;
    const kept = [];
    for (let t = 0; t < triCount; t++) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      a.fromBufferAttribute(pos, i0).applyMatrix4(mesh.matrixWorld);
      b.fromBufferAttribute(pos, i1).applyMatrix4(mesh.matrixWorld);
      c.fromBufferAttribute(pos, i2).applyMatrix4(mesh.matrixWorld);
      triCenter.copy(a).add(b).add(c).multiplyScalar(1 / 3);
      if (triCenter.y <= lumbarTopY + 0.015) kept.push(i0, i1, i2);
    }
    if (kept.length) {
      setIndexedBounds(geom, kept);
    }
  }

  // 2) Trim latissimus dorsi thoracolumbar aponeurosis covering the central lumbar erectors
  // Form a smooth anatomical arch: wider near the sacrum/iliac crest, tapering toward T12
  for (const mesh of lats) {
    const geom = mesh.geometry;
    const pos = geom.getAttribute('position');
    if (!pos) continue;
    const idx = geom.getIndex();
    const triCount = idx ? idx.count / 3 : pos.count / 3;
    const kept = [];
    for (let t = 0; t < triCount; t++) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      a.fromBufferAttribute(pos, i0).applyMatrix4(mesh.matrixWorld);
      b.fromBufferAttribute(pos, i1).applyMatrix4(mesh.matrixWorld);
      c.fromBufferAttribute(pos, i2).applyMatrix4(mesh.matrixWorld);
      triCenter.copy(a).add(b).add(c).multiplyScalar(1 / 3);

      const u = THREE.MathUtils.clamp((triCenter.y - lumbarMinY) / Math.max(0.05, lumbarTopY - lumbarMinY), 0, 1);
      // Smooth arch half-width: ~0.088m at base tapering gently to ~0.025m at lumbarTopY
      const archHalfWidth = 0.088 * (1 - 0.72 * u * u);
      const inLumbarArch = triCenter.y <= lumbarTopY && Math.abs(triCenter.x - center.x) < archHalfWidth;
      if (!inLumbarArch) kept.push(i0, i1, i2);
    }
    if (kept.length) {
      setIndexedBounds(geom, kept);
    }
  }
}

function assemble(root, head) {
  root.rotation.x = -Math.PI / 2;
  root.scale.setScalar(0.001);
  root.updateMatrixWorld(true);
  const full = new THREE.Box3().setFromObject(root);
  modelSize = full.getSize(new THREE.Vector3());
  full.getCenter(center);
  trimAbdominalSheath(root);
  trimBackAponeurosis(root);
  const chin = full.max.y - 0.145 * modelSize.y;
  const gray = plaster(0xd6d2cb);
  const neckY = chin + HEAD_FIT.neckCut;
  const neckPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), neckY + 0.003);
  const each = new THREE.Box3();
  root.traverse(mesh => {
    if (!mesh.isMesh || !mesh.visible) return;
    each.setFromObject(mesh);
    const span = each.max.y - each.min.y;
    if (each.min.y > chin || ((each.min.y + each.max.y) / 2 > chin && span < 0.05 * modelSize.y)) {
      mesh.visible = false;
      return;
    }
    const name = norm(mesh.userData.name || mesh.name);
    const group = groupsByName.get(name);
    mesh.material = group ? group.material : gray;
    if (each.max.y > neckY) mesh.material.clippingPlanes = [neckPlane];
    if (group) {
      mesh.userData.group = group;
      group.bounds.union(each);
      if (name.includes(group.data.labelSide)) group.sideBounds.union(each);
    }
    surfaces.push(mesh);
  });

  const headBox = new THREE.Box3().setFromObject(head);
  const headCenter = headBox.getCenter(new THREE.Vector3());
  const scale = (full.max.y - chin) * HEAD_FIT.scale / (headBox.max.y - headBox.min.y);
  head.scale.setScalar(scale);
  head.position.set(center.x, (full.max.y + chin) / 2 - HEAD_FIT.dropY, center.z + HEAD_FIT.pushZ);
  head.position.addScaledVector(headCenter, -scale);
  const stone = plaster(0xdfd9d0);
  stone.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -neckY)];
  head.traverse(mesh => {
    if (!mesh.isMesh) return;
    mesh.material = stone;
    surfaces.push(mesh);
  });
  scene.add(root, head);
  groundShadow(full.min.y);
  for (const group of groups) {
    const bounds = group.sideBounds.isEmpty() ? group.bounds : group.sideBounds;
    if (bounds.isEmpty()) throw new Error(`未匹配肌群：${group.data.name}`);
    bounds.getCenter(group.anchor).add(new THREE.Vector3(...group.data.labelOffset));
    createLabel(group);
  }
}

function syncHighlights() {
  for (const group of groups) {
    const active = group === selected;
    const hover = group === hovered && !active;
    group.material.color.set(active ? 0x0d9488 : hover ? 0xdc6c5b : group.color);
    group.material.emissive.set(active ? 0x064d47 : 0x000000);
    group.material.emissiveIntensity = 0.24;
    group.button.setAttribute('aria-pressed', String(active));
    for (const element of [group.button, group.line]) {
      element.classList.toggle('active', active);
      element.classList.toggle('hover', hover);
    }
  }
  invalidate();
}

function hoverGroup(group) {
  if (group === hovered) return;
  hovered = group;
  syncHighlights();
}

function selectGroup(group) {
  if (group === selected) return;
  selected = group;
  hovered = null;
  canvas.style.cursor = '';
  panel.hidden = !group;
  if (group) {
    const { name, region, primary, secondary } = group.data;
    document.querySelector('#muscle-name').textContent = name;
    document.querySelector('#region').textContent = region;
    const lists = document.querySelector('#lists');
    const template = document.querySelector('#exercise-link');
    lists.replaceChildren();
    for (const [title, exercises] of [['主力动作', primary], ['辅助动作', secondary]]) {
      if (!exercises.length) continue;
      const section = document.createElement('section');
      const heading = document.createElement('h3');
      heading.textContent = title;
      section.append(heading);
      for (const exercise of exercises) {
        const link = template.content.firstElementChild.cloneNode(true);
        link.href = exercise.url;
        link.prepend(exercise.name);
        section.append(link);
      }
      lists.append(section);
    }
    lists.scrollTop = 0;
  }
  syncHighlights();
}

function createLabel(group) {
  const svg = tag => document.createElementNS('http://www.w3.org/2000/svg', tag);
  const line = svg('g');
  const path = svg('path');
  const dot = svg('circle');
  dot.setAttribute('r', '3');
  line.append(path, dot);
  leaders.append(line);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'label';
  button.textContent = group.data.name;
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => selectGroup(group));
  button.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch' && !event.buttons) hoverGroup(group);
  });
  button.addEventListener('pointerleave', () => hoverGroup(null));
  overlay.append(button);
  Object.assign(group, { line, path, dot, button });
}

const projected = new THREE.Vector3();
const toCamera = new THREE.Vector3();
function positionLabels() {
  if (overlay.hidden) return;
  const left = [];
  const right = [];
  const axis = (projected.copy(center).project(camera).x + 1) * width / 2;
  for (const group of groups) {
    const { anchor, facing, button, line } = group;
    const dot = facing.dot(toCamera.subVectors(camera.position, anchor).normalize());
    projected.copy(anchor).project(camera);
    const visible = dot > 0.15 && Math.abs(projected.z) < 1 &&
      Math.abs(projected.x) <= 1 && Math.abs(projected.y) <= 1;
    button.classList.toggle('visible', visible);
    line.classList.toggle('visible', visible);
    button.disabled = !visible;
    if (!visible) continue;
    group.screenX = THREE.MathUtils.clamp((1 + projected.x) * width / 2, 0, width);
    group.screenY = THREE.MathUtils.clamp((1 - projected.y) * height / 2, 0, height);
    const onLeft = Math.abs(group.screenX - axis) < 3 ? left.length <= right.length : group.screenX < axis;
    (onLeft ? left : right).push(group);
  }
  layoutColumn(left, -1);
  layoutColumn(right, 1);
}

function layoutColumn(column, sign) {
  if (!column.length) return;
  column.sort((first, second) => first.screenY - second.screenY);
  const labelHeight = column[0].labelHeight;
  const top = labelHeight / 2 + (height < 250 ? 3 : 8);
  const bottom = height - top - (height < 250 ? 20 : 28);
  const gap = Math.min(Math.max(labelHeight + 7, Math.min(70, height * 0.081)),
    (bottom - top) / Math.max(1, column.length - 1));
  const inner = width / 2 + sign * Math.min(height * 0.287, width * 0.29);
  let next = top;
  for (const item of column) {
    item.labelY = Math.max(next, item.screenY);
    next = item.labelY + gap;
  }
  next = bottom;
  for (let index = column.length - 1; index >= 0; index--) {
    const item = column[index];
    const { screenX, screenY, labelWidth, button, path, dot } = item;
    const balanced = (item.labelY + Math.min(screenY, next)) / 2;
    const labelY = THREE.MathUtils.clamp(balanced, top + gap * index, next);
    next = labelY - gap;
    const edge = width < 540 ? 9 : 22;
    const labelX = THREE.MathUtils.clamp(inner - (sign < 0 ? labelWidth : 0), edge, width - labelWidth - edge);
    button.style.transform = `translate(${Math.round(labelX)}px, ${Math.round(labelY - labelHeight / 2)}px)`;
    const endX = sign < 0 ? labelX + labelWidth : labelX;
    const bendX = screenX + (endX - screenX) * 0.52;
    path.setAttribute('d', `M${screenX} ${screenY} L${bendX} ${labelY} H${endX}`);
    dot.setAttribute('cx', screenX);
    dot.setAttribute('cy', screenY);
  }
}

function measureLabels() {
  for (const group of groups) {
    group.labelWidth = group.button.offsetWidth;
    group.labelHeight = group.button.offsetHeight;
  }
}

function resize() {
  width = viewer.clientWidth;
  height = viewer.clientHeight;
  if (!width || !height) return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  const previous = fitDistance;
  const vertical = modelSize.y / Math.min(0.9, 1 - 55 / Math.max(150, height));
  const horizontal = modelSize.x / (width <= 540 ? 0.61 : 0.70) / camera.aspect;
  fitDistance = Math.max(vertical, horizontal) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  controls.minDistance = fitDistance * 0.19;
  controls.maxDistance = fitDistance * 2.3;
  if (previous) {
    camera.position.sub(controls.target).multiplyScalar(fitDistance / previous).add(controls.target);
  } else {
    controls.target.copy(center);
    camera.position.copy(center);
    camera.position.z += fitDistance;
  }
  flight = null;
  if (!overlay.hidden) measureLabels();
  invalidate();
}

function invalidate() {
  if (!frame) frame = requestAnimationFrame(draw);
}

function draw(time) {
  frame = 0;
  if (flight) {
    const progress = reducedMotion.matches ? 1 : THREE.MathUtils.clamp((time - flight.start) / flight.duration, 0, 1);
    const eased = progress * progress * (3 - 2 * progress);
    const { origin, destination } = flight;
    controls.target.lerpVectors(flight.from, flight.to, eased);
    const position = new THREE.Spherical(
      THREE.MathUtils.lerp(origin.radius, destination.radius, eased),
      THREE.MathUtils.lerp(origin.phi, destination.phi, eased),
      THREE.MathUtils.lerp(origin.theta, destination.theta, eased)
    );
    camera.position.setFromSpherical(position).add(controls.target);
    if (progress === 1) flight = null;
    else invalidate();
  }
  controls.update();
  renderer.render(scene, camera);
  positionLabels();
  for (const button of views) {
    const delta = controls.getAzimuthalAngle() - angles[button.dataset.view];
    const current = flight?.view ? button.dataset.view === flight.view :
      Math.cos(delta) > 0.995 && Math.abs(controls.getPolarAngle() - Math.PI / 2) < 0.1;
    button.setAttribute('aria-pressed', String(current));
  }
}

function moveTo(view, radius = controls.getDistance()) {
  const origin = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
  const destination = origin.clone();
  destination.radius = THREE.MathUtils.clamp(radius, controls.minDistance, controls.maxDistance);
  if (view) {
    const delta = angles[view] - origin.theta;
    destination.theta += Math.atan2(Math.sin(delta), Math.cos(delta));
    destination.phi = Math.PI / 2;
  }
  flight = {
    start: performance.now(), duration: view ? 520 : 200, view, origin, destination,
    from: controls.target.clone(), to: view ? center : controls.target.clone()
  };
  hoverGroup(null);
  invalidate();
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
function pick(event) {
  const rect = canvas.getBoundingClientRect();
  pointer.set(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height);
  raycaster.setFromCamera(pointer, camera);
  return raycaster.intersectObjects(surfaces, false).find(hit =>
    !hit.object.material.clippingPlanes?.some(plane => plane.distanceToPoint(hit.point) < 0));
}

function bindEvents() {
  const pointers = new Set();
  let press = null;
  const moved = event => Math.hypot(event.clientX - press.clientX, event.clientY - press.clientY) >= 6;
  canvas.addEventListener('pointerdown', event => {
    pointers.add(event.pointerId);
    press = pointers.size === 1 && event.isPrimary && event.button === 0 ? event : null;
    canvas.style.cursor = '';
    hoverGroup(null);
  });
  canvas.addEventListener('pointermove', event => {
    if (press && moved(event)) press = null;
    if (pointers.size || event.buttons || event.pointerType === 'touch' || flight) return;
    const group = pick(event)?.object.userData.group ?? null;
    canvas.style.cursor = group ? 'pointer' : '';
    hoverGroup(group);
  });
  canvas.addEventListener('pointerup', event => {
    const click = press?.pointerId === event.pointerId && pointers.size === 1 && event.button === 0 && !moved(event);
    pointers.delete(event.pointerId);
    press = null;
    if (!click) return;
    const hit = pick(event);
    if (!hit) selectGroup(null);
    else if (hit.object.userData.group) selectGroup(hit.object.userData.group);
  });
  canvas.addEventListener('pointercancel', event => {
    pointers.delete(event.pointerId);
    press = null;
  });
  canvas.addEventListener('pointerleave', () => hoverGroup(null));
  controls.addEventListener('start', () => {
    flight = null;
    hoverGroup(null);
  });
  controls.addEventListener('change', invalidate);
  for (const button of views) button.addEventListener('click', () => moveTo(button.dataset.view));
  document.querySelector('#zoom-in').addEventListener('click', () => moveTo(null, controls.getDistance() / 1.24));
  document.querySelector('#zoom-out').addEventListener('click', () => moveTo(null, controls.getDistance() * 1.24));
  document.querySelector('#reset').addEventListener('click', () => moveTo('front', fitDistance));
  toggle.addEventListener('click', () => {
    overlay.hidden = !overlay.hidden;
    toggle.setAttribute('aria-checked', String(!overlay.hidden));
    if (!overlay.hidden) measureLabels();
    hoverGroup(null);
    invalidate();
  });
  document.querySelector('#close').addEventListener('click', () => selectGroup(null));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') selectGroup(null);
  });
  new ResizeObserver(resize).observe(viewer);
}

function progress(percent) {
  loading.setAttribute('aria-valuenow', percent);
  loading.querySelector('span').textContent = `${percent}%`;
  loading.querySelector('.track div').style.transform = `scaleX(${percent / 100})`;
}

async function init() {
  const draco = new DRACOLoader().setDecoderPath('./vendor/draco/');
  try {
    setupStudio();
    const loader = new GLTFLoader().setDRACOLoader(draco);
    const [body, head] = await Promise.all([
      loader.loadAsync('./assets/anatomy.glb', event => {
        if (event.total) progress(Math.round(90 * event.loaded / event.total));
      }),
      loader.loadAsync('./assets/head.glb')
    ]);
    progress(95);
    assemble(body.scene, head.scene);
    resize();
    bindEvents();
    requestAnimationFrame(() => {
      progress(100);
      loading.classList.add('done');
    });
  } catch (error) {
    console.error(error);
    loading.setAttribute('role', 'alert');
    loading.removeAttribute('aria-valuenow');
    loading.textContent = '模型加载失败，请刷新重试';
  } finally {
    draco.dispose();
  }
}

init();

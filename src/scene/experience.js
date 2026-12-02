// Moteur de la scène : rendu à la demande (aucune boucle permanente), points de vue,
// transitions courtes, visite guidée optionnelle et ambiances jour / nuit.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildSky } from './sky.js';
import { buildLights, AMBIANCES } from './lights.js';
import { buildGround } from './ground.js';
import { buildBrandenburgGate } from '../model/index.js';
import { VIEWPOINTS, DEFAULT_VIEW, viewById } from '../viewpoints.js';

export function createExperience(host, { onState } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // l'ombre n'est recalculée que si la lumière change
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.5, 4000);

  const sky = buildSky();
  scene.add(sky.group);
  scene.fog = new THREE.Fog('#cfdfee', 260, 1100);

  const lights = buildLights();
  scene.add(lights.hemi, lights.sun, lights.sun.target);
  for (const f of lights.flood) scene.add(f, f.target);

  const ground = buildGround();
  scene.add(ground);
  const model = buildBrandenburgGate();
  scene.add(model.group);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = false;
  controls.minDistance = 8;
  controls.maxDistance = 340;
  controls.maxPolarAngle = Math.PI * 0.49; // jamais sous le sol
  controls.screenSpacePanning = true;

  let night = false;
  let view = DEFAULT_VIEW;
  let touring = false;
  let raf = 0;
  let anim = null;

  const emit = () => onState && onState({ night, view, touring });

  // --- rendu à la demande ---------------------------------------------------
  let queued = false;
  function renderNow() {
    queued = false;
    renderer.render(scene, camera);
  }
  function requestRender() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(renderNow);
  }

  function clampTarget() {
    if (controls.target.y < 0.5) controls.target.y = 0.5;
    if (camera.position.y < 1.2) camera.position.y = 1.2;
    const lim = 260;
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -lim, lim);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -lim, lim);
  }
  controls.addEventListener('change', () => {
    clampTarget();
    if (!anim && !touring && view) {
      view = null;
      emit();
    }
    requestRender();
  });

  // --- ambiances ---------------------------------------------------------------
  function applyAmbiance() {
    const a = night ? AMBIANCES.nuit : AMBIANCES.jour;
    sky.uniforms.topColor.value.set(a.sky.top);
    sky.uniforms.horizonColor.value.set(a.sky.horizon);
    sky.uniforms.bottomColor.value.set(a.sky.bottom);
    sky.uniforms.sunColor.value.set(a.sky.sun);
    sky.uniforms.sunDir.value.set(...a.sun.position).normalize();
    sky.uniforms.sunSize.value = night ? 0.9993 : 0.9985;
    sky.stars.visible = a.stars;
    scene.fog.color.set(a.fog);
    lights.hemi.color.set(a.hemi.sky);
    lights.hemi.groundColor.set(a.hemi.ground);
    lights.hemi.intensity = a.hemi.intensity;
    lights.sun.color.set(a.sun.color);
    lights.sun.intensity = a.sun.intensity;
    lights.sun.position.set(...a.sun.position);
    for (const f of lights.flood) f.intensity = a.flood;
    renderer.toneMappingExposure = a.exposure;
    for (const m of model.materials.floodlit) {
      m.emissive.set('#ff9d45');
      m.emissiveIntensity = m === model.materials.gatehouse ? a.emissive * 0.38 : a.emissive;
    }
    model.materials.patina.emissive.set('#2f7a63');
    model.materials.patina.emissiveIntensity = night ? 0.35 : 0;
    const nm = ground.userData.nightMaterials;
    nm.buildingMat.emissiveIntensity = a.windows;
    nm.lampMat.emissiveIntensity = a.lamps;
    renderer.shadowMap.needsUpdate = true;
  }

  function setNight(value) {
    night = !!value;
    applyAmbiance();
    emit();
    requestRender();
  }

  // --- points de vue et transitions -----------------------------------------
  function placeCamera(v) {
    const was = anim;
    anim = true; // évite que l'événement 'change' efface le point de vue courant
    camera.position.set(...v.position);
    controls.target.set(...v.target);
    controls.update();
    anim = was;
  }

  function stopAnim() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    anim = null;
  }

  function goTo(id, { instant = false } = {}) {
    const v = viewById(id);
    if (!v) return;
    stopTour();
    stopAnim();
    view = id;
    emit();
    if (instant) {
      placeCamera(v);
      renderNow();
      return;
    }
    const fromP = camera.position.clone();
    const fromT = controls.target.clone();
    const toP = new THREE.Vector3(...v.position);
    const toT = new THREE.Vector3(...v.target);
    const start = performance.now();
    const duration = 1200; // transition courte, qui s'arrête seule
    anim = true;
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      camera.position.lerpVectors(fromP, toP, e);
      controls.target.lerpVectors(fromT, toT, e);
      controls.update();
      renderer.render(scene, camera);
      if (t < 1) raf = requestAnimationFrame(step);
      else {
        raf = 0;
        anim = null;
        view = id;
        emit();
      }
    };
    raf = requestAnimationFrame(step);
  }

  // --- visite guidée (désactivée par défaut) ------------------------------
  let tourRaf = 0;
  function startTour() {
    if (touring) return;
    stopAnim();
    touring = true;
    view = null;
    emit();
    let last = performance.now();
    const spin = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const off = camera.position.clone().sub(controls.target);
      off.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.12);
      camera.position.copy(controls.target).add(off);
      camera.lookAt(controls.target);
      renderer.render(scene, camera);
      tourRaf = requestAnimationFrame(spin);
    };
    tourRaf = requestAnimationFrame(spin);
  }
  function stopTour() {
    if (!touring) return;
    touring = false;
    cancelAnimationFrame(tourRaf);
    tourRaf = 0;
    controls.update();
    emit();
    requestRender();
  }
  function toggleTour() {
    if (touring) stopTour();
    else startTour();
  }

  // --- redimensionnement --------------------------------------------------
  function resize() {
    const w = host.clientWidth || window.innerWidth;
    const h = host.clientHeight || window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    requestRender();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  window.addEventListener('resize', resize);

  // --- hash et thème ------------------------------------------------------------
  const onHash = () => {
    const id = decodeURIComponent(location.hash.replace('#', ''));
    if (viewById(id) && id !== view) goTo(id);
  };
  window.addEventListener('hashchange', onHash);

  const themeObserver = new MutationObserver(() => {
    const dark = document.documentElement.dataset.theme === 'dark';
    if (dark !== night) setNight(dark);
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const onKey = (e) => {
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    const n = Number.parseInt(e.key, 10);
    if (n >= 1 && n <= VIEWPOINTS.length) goTo(VIEWPOINTS[n - 1].id);
    else if (e.key === 'n' || e.key === 'N') setNight(!night);
    else if (e.key === 'v' || e.key === 'V') toggleTour();
  };
  window.addEventListener('keydown', onKey);

  // --- première image complète, dès le chargement ------------------------
  night = document.documentElement.dataset.theme === 'dark';
  applyAmbiance();
  const startId = decodeURIComponent(location.hash.replace('#', ''));
  const first = viewById(startId) || viewById(DEFAULT_VIEW);
  view = first.id;
  const w = host.clientWidth || window.innerWidth;
  const h = host.clientHeight || window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  placeCamera(first);
  renderer.shadowMap.needsUpdate = true;
  renderNow();
  emit();

  return {
    goTo: (id) => {
      if (location.hash !== `#${id}`) history.replaceState(null, '', `#${id}`);
      goTo(id);
    },
    setNight,
    toggleNight: () => setNight(!night),
    toggleTour,
    stats: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
    dispose() {
      stopAnim();
      stopTour();
      ro.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('keydown', onKey);
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

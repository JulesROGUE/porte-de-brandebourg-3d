// Ciel en dégradé (dôme), étoiles pour la nuit.
import * as THREE from 'three';

export function buildSky() {
  const uniforms = {
    topColor: { value: new THREE.Color('#3f7fd0') },
    horizonColor: { value: new THREE.Color('#cfe3f4') },
    bottomColor: { value: new THREE.Color('#dfe8ee') },
    sunDir: { value: new THREE.Vector3(0.4, 0.5, 0.75).normalize() },
    sunColor: { value: new THREE.Color('#fff3d6') },
    sunSize: { value: 0.9985 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 bottomColor;
      uniform vec3 sunDir;
      uniform vec3 sunColor;
      uniform float sunSize;
      varying vec3 vDir;
      void main() {
        float h = vDir.y;
        vec3 col = h > 0.0
          ? mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.55))
          : mix(horizonColor, bottomColor, clamp(-h * 4.0, 0.0, 1.0));
        float d = dot(normalize(vDir), normalize(sunDir));
        col += sunColor * smoothstep(sunSize, sunSize + 0.0008, d);
        col += sunColor * 0.18 * pow(max(d, 0.0), 64.0);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), material);
  dome.name = 'ciel';
  dome.frustumCulled = false;
  dome.renderOrder = -1;

  // étoiles (visibles la nuit seulement)
  const count = 900;
  const pos = new Float32Array(count * 3);
  let s = 12345;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2;
    const y = 0.08 + rand() * 0.92;
    const r = Math.sqrt(1 - y * y);
    pos.set([Math.cos(a) * r * 1400, y * 1400, Math.sin(a) * r * 1400], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }));
  stars.frustumCulled = false;
  stars.visible = false;

  const group = new THREE.Group();
  group.add(dome, stars);
  return { group, uniforms, stars };
}

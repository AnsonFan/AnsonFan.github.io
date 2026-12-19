const stage = document.querySelector('.stage');
const canvas = document.querySelector('#field');
const chapters = [...document.querySelectorAll('.chapter')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 860px)');
const tau = Math.PI * 2;

function addPoint(shapes, i, count) {
  const p = i * 3;
  const u = i / count;
  const v = (i * 0.61803398875) % 1;
  const angle = tau * u;
  const turn = tau * v;
  const band = i % 11;
  const radius = 1.25 + .31 * Math.cos(turn);
  shapes[0].set([
    radius * Math.cos(angle * 3) + .30 * Math.cos(angle * 2),
    radius * Math.sin(angle * 3) + .30 * Math.sin(angle * 2),
    .55 * Math.sin(angle * 2) + .31 * Math.sin(turn)
  ], p);

  const col = (i % 80) / 79;
  const row = Math.floor(i / 80) / (Math.ceil(count / 80) - 1);
  const x = (col - .5) * 3.65;
  const y = (row - .5) * 2.75;
  const bump = 1.35 * Math.exp(-4 * ((x + .55) ** 2 + (y - .25) ** 2))
    + .88 * Math.exp(-5 * ((x - .7) ** 2 + (y + .38) ** 2));
  shapes[1].set([x, y, bump - .25], p);

  const wave = i % 13;
  const t = Math.floor(i / 13) / (Math.ceil(count / 13) - 1);
  const amplitude = .32 + wave * .07;
  const signal = amplitude * (.32 * Math.sin(t * 26 + wave * .18) + .21 * Math.sin(t * 56))
    + .84 * Math.exp(-90 * (t - .63) ** 2) - .42 * Math.exp(-140 * (t - .40) ** 2);
  shapes[2].set([(t - .5) * 4.4, signal - .38 + (wave - 6) * .095, (wave - 6) * .19], p);

  const arm = i % 9;
  const length = Math.floor(i / 9) / (Math.ceil(count / 9) - 1);
  const heading = (arm - 4) * .24;
  const turnOut = Math.max(0, length - .19);
  shapes[3].set([
    (length - .5) * 4.2,
    heading * turnOut * 1.8 + .24 * Math.sin(length * 8 + arm * .35) * turnOut,
    .76 * Math.sin(arm * 1.9) * turnOut + .11 * Math.sin(turn)
  ], p);
}

async function initializeScene() {
  const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(37, 1, .1, 40);
  const count = 6480;
  const shapes = Array.from({ length: 4 }, () => new Float32Array(count * 3));
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    addPoint(shapes, i, count);
    seeds[i] = (i * .754877666) % 1;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(shapes[0], 3));
  shapes.slice(1).forEach((shape, i) => geometry.setAttribute('shape' + (i + 1), new THREE.BufferAttribute(shape, 3)));
  geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));
  const uniforms = {
    progress: { value: 0 }, seconds: { value: 0 }, density: { value: 1 },
    baseTone: { value: new THREE.Color() }, midTone: { value: new THREE.Color() },
    endTone: { value: new THREE.Color() }
  };
  const material = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: `
      attribute vec3 shape1, shape2, shape3;
      attribute float seed;
      uniform float progress, seconds, density;
      varying float phase, heat, lightness;
      void main() {
        float sceneId = min(floor(progress), 2.);
        float t = clamp(progress - sceneId, 0., 1.);
        vec3 a = sceneId < .5 ? position : (sceneId < 1.5 ? shape1 : shape2);
        vec3 b = sceneId < .5 ? shape1 : (sceneId < 1.5 ? shape2 : shape3);
        float stretch = smoothstep(seed * .18, .82 + seed * .18, t);
        vec3 point = mix(a, b, stretch);
        float scatter = sin(3.141593 * stretch);
        point += scatter * .22 * vec3(cos(seed * 319.), sin(seed * 119.), sin(seed * 209.));
        point.z += .026 * sin(seconds * 1.4 + seed * 67.);
        vec4 view = modelViewMatrix * vec4(point, 1.);
        gl_Position = projectionMatrix * view;
        gl_PointSize = clamp((14. + 10. * seed) / -view.z, 1., 5.) * density;
        phase = progress;
        heat = clamp(point.z, 0., 1.);
        lightness = .36 + seed * .55;
      }`,
    fragmentShader: `
      uniform vec3 baseTone, midTone, endTone;
      varying float phase, heat, lightness;
      void main() {
        float alpha = (1. - smoothstep(.18, .49, length(gl_PointCoord - .5))) * lightness;
        float vision = max(0., 1. - abs(phase - 1.));
        vec3 ink = mix(baseTone, midTone, vision * (.3 + .7 * heat));
        ink = mix(ink, endTone, smoothstep(1.2, 2.8, phase));
        gl_FragColor = vec4(ink, alpha);
        #include <colorspace_fragment>
      }`
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  let visible = false;
  let contextLost = false;
  let frame = 0;
  let target = 0;
  let mouseX = 0;
  let mouseY = 0;
  const rotations = [[-.28, 0, -.25], [-.72, -.14, -.20], [-.31, -.36, .05], [-.15, -.18, -.23]];
  function calculateProgress() {
    const stageBox = stage.getBoundingClientRect();
    const trigger = compact.matches ? stageBox.bottom + (innerHeight - stageBox.bottom) * .34 : innerHeight * .52;
    const centers = chapters.map(chapter => {
      const rect = chapter.getBoundingClientRect();
      return rect.top + rect.height / 2;
    });
    target = 0;
    for (let i = 0; i < centers.length - 1; i++) {
      target = i + THREE.MathUtils.clamp((trigger - centers[i]) / (centers[i + 1] - centers[i]), 0, 1);
      if (trigger < centers[i + 1]) break;
    }
    schedule();
  }
  function schedule() {
    if (!frame && visible && !contextLost && !document.hidden) frame = requestAnimationFrame(render);
  }
  function render(now) {
    frame = 0;
    if (!visible || contextLost || document.hidden) return;
    const still = reducedMotion.matches;
    uniforms.progress.value = still ? Math.round(target) : THREE.MathUtils.lerp(uniforms.progress.value, target, .095);
    uniforms.seconds.value = still ? 0 : now / 1000;
    const lower = Math.min(2, Math.floor(uniforms.progress.value));
    const t = uniforms.progress.value - lower;
    const rotation = rotations[lower].map((value, axis) => THREE.MathUtils.lerp(value, rotations[lower + 1][axis], t));
    points.rotation.set(rotation[0] + (still ? 0 : mouseY * .22), rotation[1] + (still ? 0 : Math.sin(now * .0006) * .20 + mouseX * .28), rotation[2]);
    renderer.render(scene, camera);
    stage.classList.add('is-live');
    if (!still) schedule();
  }
  function resize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!height || !width) return;
    const ratio = Math.min(devicePixelRatio || 1, 1.65);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    uniforms.density.value = ratio;
    camera.aspect = width / height;
    camera.position.z = (compact.matches ? 6.1 : 7.6) * Math.max(1, 1.05 / camera.aspect);
    camera.updateProjectionMatrix();
    calculateProgress();
  }
  function applyTheme() {
    const dark = document.documentElement.dataset.theme === 'dark';
    uniforms.baseTone.value.set(dark ? '#d3b5fe' : '#6725a1');
    uniforms.midTone.value.set(dark ? '#ffae8e' : '#bd4926');
    uniforms.endTone.value.set(dark ? '#a3d7ff' : '#3e4db2');
    schedule();
  }
  stage.addEventListener('pointermove', event => {
    const rect = stage.getBoundingClientRect();
    mouseX = (event.clientX - rect.left) / rect.width * 2 - 1;
    mouseY = (event.clientY - rect.top) / rect.height * 2 - 1;
  });
  stage.addEventListener('pointerleave', () => { mouseX = mouseY = 0; });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    contextLost = true;
    stage.classList.remove('is-live');
  });
  canvas.addEventListener('webglcontextrestored', () => { contextLost = false; resize(); });
  new ResizeObserver(resize).observe(stage);
  new ResizeObserver(calculateProgress).observe(document.querySelector('.chapters'));
  new MutationObserver(applyTheme).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(stage);
  window.addEventListener('scroll', calculateProgress, { passive: true });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', schedule);
  resize();
  applyTheme();
}
initializeScene().catch(() => {
  // The static artwork is already present if the browser cannot run WebGL.
});

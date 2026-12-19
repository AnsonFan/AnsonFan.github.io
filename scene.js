const canvas = document.querySelector('#field');
const stage = canvas.parentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

async function startScene() {
  const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, .1, 50);
  camera.position.z = 7.5;
  const field = new THREE.Group();
  scene.add(field);

  const count = 5200;
  const positions = new Float32Array(count * 3);
  const targetA = new Float32Array(count * 3);
  const targetB = new Float32Array(count * 3);
  const shades = new Float32Array(count);
  const tau = Math.PI * 2;
  for (let i = 0; i < count; i++) {
    const angle = tau * i / count;
    const band = i % 9;
    const radius = 0.68 + band * .125 + .13 * Math.cos(angle * 3 + band * .2);
    const p = i * 3;
    targetA[p] = radius * Math.cos(angle);
    targetA[p + 1] = radius * Math.sin(angle);
    targetA[p + 2] = .41 * Math.sin(angle * 3 + band * .28) + (band - 4) * .05;

    const phase = angle * 2;
    targetB[p] = 1.45 * Math.sin(phase);
    targetB[p + 1] = .88 * Math.sin(phase * 2) + (band - 4) * .055;
    targetB[p + 2] = .75 * Math.cos(phase) + .15 * Math.sin(angle * 14);
    shades[i] = .35 + .65 * (band / 8);
  }
  positions.set(targetA);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('shade', new THREE.BufferAttribute(shades, 1));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      pixelRatio: { value: 1 },
      tone: { value: new THREE.Color('#d3ef79') },
      lowTone: { value: new THREE.Color('#6b9a4f') }
    },
    vertexShader: `
      attribute float shade;
      varying float brightness;
      uniform float pixelRatio;
      void main() {
        brightness = shade;
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * viewPosition;
        gl_PointSize = clamp((13. + 10. * shade) / -viewPosition.z, 1., 5.) * pixelRatio;
      }`,
    fragmentShader: `
      uniform vec3 tone;
      uniform vec3 lowTone;
      varying float brightness;
      void main() {
        float distanceToCenter = length(gl_PointCoord - .5);
        float opacity = 1. - smoothstep(.15, .50, distanceToCenter);
        gl_FragColor = vec4(mix(lowTone, tone, brightness), opacity * brightness);
        #include <colorspace_fragment>
      }`
  });
  const dots = new THREE.Points(geometry, material);
  dots.frustumCulled = false;
  field.add(dots);

  let visible = true;
  let frame = 0;
  let morph = 0;
  let pointerX = 0;
  let pointerY = 0;
  let contextLost = false;
  function render(time = 0) {
    frame = 0;
    if (!visible || contextLost || document.hidden) return;
    const scrollFactor = Math.min(1, Math.max(0, scrollY / (stage.offsetHeight * .7)));
    morph += ((reduced.matches ? 0 : scrollFactor) - morph) * .085;
    for (let i = 0; i < positions.length; i++) {
      positions[i] = targetA[i] + (targetB[i] - targetA[i]) * morph;
    }
    geometry.attributes.position.needsUpdate = true;
    field.rotation.x = -.62 + (reduced.matches ? 0 : pointerY * .22);
    field.rotation.y = reduced.matches ? .2 : pointerX * .27 + time * .00019;
    field.rotation.z = -.30;
    renderer.render(scene, camera);
    stage.classList.add('is-live');
    if (!reduced.matches) schedule();
  }
  function schedule() {
    if (!frame && visible && !contextLost && !document.hidden) frame = requestAnimationFrame(render);
  }
  function resize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!height || !width) return;
    const ratio = Math.min(devicePixelRatio || 1, 1.7);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    material.uniforms.pixelRatio.value = ratio;
    camera.aspect = width / height;
    camera.position.z = 7.5 * Math.max(1, .9 / camera.aspect);
    camera.updateProjectionMatrix();
    schedule();
  }
  function updateColor() {
    const light = document.documentElement.dataset.theme === 'light';
    material.uniforms.tone.value.set(light ? '#406311' : '#d3ef79');
    material.uniforms.lowTone.value.set(light ? '#749347' : '#6b9a4f');
    schedule();
  }
  stage.addEventListener('pointermove', event => {
    const rect = stage.getBoundingClientRect();
    pointerX = (event.clientX - rect.left) / rect.width * 2 - 1;
    pointerY = (event.clientY - rect.top) / rect.height * 2 - 1;
  });
  stage.addEventListener('pointerleave', () => { pointerX = pointerY = 0; });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    contextLost = true;
    stage.classList.remove('is-live');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    resize();
  });
  new ResizeObserver(resize).observe(stage);
  new MutationObserver(updateColor).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(stage);
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', schedule);
  resize();
  updateColor();
}

startScene().catch(() => {
  // The CSS artwork and the rest of the portfolio remain usable without WebGL.
});

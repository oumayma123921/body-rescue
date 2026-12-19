import * as THREE from 'three';
import { MindARThree } from 'mindar-image-three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const container = document.getElementById('ar');
const startBtn = document.getElementById('start');
const statusEl = document.getElementById('status');

// ?model=brain_lobes -> models/brain_lobes.glb
const modelName = new URLSearchParams(location.search).get('model') || 'brain_lobes';
const MODEL_URL = modelName.includes('.')
  ? `./models/${modelName}`
  : `./models/${modelName}.glb`;

// Tweak from the URL: ?rx=0&ry=90&rz=0&size=0.7 (angles in degrees)
const urlParams = new URLSearchParams(location.search);
const deg = (name, fallback) => (parseFloat(urlParams.get(name) ?? fallback) * Math.PI) / 180;
const TARGET_SIZE = parseFloat(urlParams.get('size') ?? '0.7');
const MODEL_ROTATION_X = deg('rx', 0);
const MODEL_ROTATION_Y = deg('ry', 0);
const MODEL_ROTATION_Z = deg('rz', 0);

function setStatus(text, cls = '') {
  statusEl.textContent = text;
  statusEl.className = cls;
}

// Small panel listing mesh names
const info = document.createElement('pre');
Object.assign(info.style, {
  position: 'fixed', right: '12px', top: '12px', zIndex: 10, margin: 0,
  maxWidth: '260px', maxHeight: '60vh', overflow: 'auto',
  padding: '8px 10px', background: '#0a1426cc', border: '1px solid #3de1ff66',
  borderRadius: '8px', fontSize: '11px', color: '#d8f3ff', display: 'none',
});
document.body.appendChild(info);

function loadModel() {
  return new Promise((resolve, reject) => {
    new GLTFLoader().load(MODEL_URL, resolve, undefined, reject);
  });
}

function fitModel(model) {
  // Center the model at the origin and scale its largest side to TARGET_SIZE
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const scale = TARGET_SIZE / Math.max(size.x, size.y, size.z);
  model.scale.setScalar(scale);
  model.position.copy(center.multiplyScalar(-scale));

  // Pivot: rotate the whole model and lift it above the marker plane
  const pivot = new THREE.Group();
  pivot.add(model);
  pivot.rotation.x = MODEL_ROTATION_X;
  pivot.rotation.y = MODEL_ROTATION_Y;
  pivot.rotation.z = MODEL_ROTATION_Z;
  pivot.position.z = TARGET_SIZE / 2;
  return pivot;
}

async function startAR() {
  startBtn.disabled = true;
  setStatus('Loading marker and camera...');

  try {
    const mindar = new MindARThree({
      container,
      imageTargetSrc: './markers/agent.mind',
    });
    const { renderer, scene, camera } = mindar;

    // Lights (PBR materials need them)
    scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.4));
    const dir = new THREE.DirectionalLight(0xffffff, 1.6);
    dir.position.set(1, 2, 3);
    scene.add(dir);

    const anchor = mindar.addAnchor(0);
    anchor.group.add(new THREE.AxesHelper(0.6));

    // Load the organ, or fall back to a red cube
    try {
      setStatus(`Loading ${modelName}...`);
      const gltf = await loadModel();
      const pivot = fitModel(gltf.scene);
      anchor.group.add(pivot);

      const names = [];
      gltf.scene.traverse((o) => { if (o.isMesh) names.push(o.name || '(no name)'); });
      console.log(`Meshes in ${modelName}:`, names);
      info.textContent = `${modelName}\n${names.length} mesh(es):\n` + names.join('\n');
      info.style.display = 'block';
    } catch (err) {
      console.error('Model failed to load:', err);
      const cube = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.4, 0.4),
        new THREE.MeshStandardMaterial({ color: 0xff5a5a })
      );
      cube.position.z = 0.2;
      anchor.group.add(cube);
      setStatus(`Model not loaded (red cube shown): ${err.message || err}`, 'error');
    }

    anchor.onTargetFound = () => setStatus('Marker FOUND', 'found');
    anchor.onTargetLost = () => setStatus('Marker lost: show it to the camera');

    await mindar.start();
    if (!statusEl.classList.contains('error')) setStatus('Camera ready: show the marker');

    renderer.setAnimationLoop(() => {
      renderer.render(scene, camera);
    });
  } catch (err) {
    console.error(err);
    setStatus(`ERROR: ${err.name}: ${err.message}`, 'error');
    startBtn.disabled = false;
  }
}

startBtn.addEventListener('click', startAR);

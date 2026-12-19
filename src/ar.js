import * as THREE from 'three';
import { MindARThree } from 'mindar-image-three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  findPart,
  meshColorHex,
  partsFor,
  vertexPartIds,
  saveOverride,
  exportOverrides,
  clearOverrides,
} from './anatomy.js';

const container = document.getElementById('ar');
const startBtn = document.getElementById('start');
const statusEl = document.getElementById('status');
const infoEl = document.getElementById('info');

// ?model=brain_lobes -> models/brain_lobes.glb
const urlParams = new URLSearchParams(location.search);
const modelName = urlParams.get('model') || 'brain_lobes';
const MODEL_URL = modelName.includes('.')
  ? `./models/${modelName}`
  : `./models/${modelName}.glb`;

// Tweak from the URL: ?rx=0&ry=90&rz=0&size=0.7 (angles in degrees)
const deg = (name, fallback) => (parseFloat(urlParams.get(name) ?? fallback) * Math.PI) / 180;
const TARGET_SIZE = parseFloat(urlParams.get('size') ?? '0.7');
const MODEL_ROTATION_X = deg('rx', 0);
const MODEL_ROTATION_Y = deg('ry', 0);
const MODEL_ROTATION_Z = deg('rz', 0);
const DEBUG = urlParams.get('debug') === '1';

function setStatus(text, cls = '') {
  statusEl.textContent = text;
  statusEl.className = cls;
}

function showHint() {
  infoEl.innerHTML = '<p class="hint">Click a part of the model to inspect it.</p>';
}

function showInfo(title, text) {
  infoEl.innerHTML = '';
  const h = document.createElement('h2');
  h.textContent = title;
  const p = document.createElement('p');
  p.textContent = text;
  infoEl.append(h, p);
}

// Debug panel: one button per mesh (only with &debug=1)
const debugPanel = document.createElement('div');
Object.assign(debugPanel.style, {
  position: 'fixed', right: '12px', top: '12px', zIndex: 10,
  display: 'none', flexDirection: 'column', gap: '4px',
  maxWidth: '240px', maxHeight: '70vh', overflow: 'auto',
  padding: '8px 10px', background: '#0a1426cc', border: '1px solid #3de1ff66',
  borderRadius: '8px', fontSize: '12px', color: '#d8f3ff',
});
document.body.appendChild(debugPanel);

function loadModel(onProgress) {
  return new Promise((resolve, reject) => {
    new GLTFLoader().load(MODEL_URL, resolve, onProgress, reject);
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

// Give every mesh its own material so highlighting one doesn't affect others
function prepareMeshes(root) {
  const meshes = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.material && !Array.isArray(o.material)) {
      o.material = o.material.clone();
      if ('emissive' in o.material) {
        o.userData.baseEmissive = o.material.emissive.getHex();
        o.userData.baseIntensity = o.material.emissiveIntensity ?? 1;
      }
    }
    meshes.push(o);
  });
  return meshes;
}

// ---------- highlighting ----------

// Whole mesh: strong cyan glow (visible even on white meshes)
function setMeshGlow(mesh, on) {
  const m = mesh.material;
  if (!m || Array.isArray(m) || !('emissive' in m)) return;
  m.emissive.setHex(on ? 0x00e5ff : mesh.userData.baseEmissive);
  m.emissiveIntensity = on ? 1.0 : mesh.userData.baseIntensity;
}

const CYAN = [0.0, 1.0, 1.0]; // highlight color (linear RGB)

// Only the vertices of ONE part (a lobe inside a color-coded mesh):
// that part gets brighter, everything else is dimmed.
function setRegionHighlight(mesh, partId, on) {
  const col = mesh.geometry.attributes.color;
  const ids = vertexPartIds(mesh, modelName);
  if (!col || !ids || !(col.array instanceof Float32Array)) return false;

  if (!mesh.userData.origColors) mesh.userData.origColors = col.array.slice();
  const orig = mesh.userData.origColors;
  const n = col.itemSize;

  for (let i = 0; i < col.count; i++) {
    for (let k = 0; k < 3; k++) {
      const v = orig[i * n + k];
      if (!on) col.array[i * n + k] = v;
      else if (ids[i] === partId) col.array[i * n + k] = v * 0.2 + CYAN[k] * 0.8; // bright cyan
      else col.array[i * n + k] = v * 0.45; // dimmed
    }
  }
  col.needsUpdate = true;
  return true;
}

// Names of a mesh and its ancestors (some GLBs name the parent, not the mesh)
function namesOf(mesh, root) {
  const names = [];
  for (let o = mesh; o && o !== root.parent; o = o.parent) {
    if (o.name) names.push(o.name);
  }
  return names;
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

    let modelRoot = null;
    let allMeshes = [];
    let targetVisible = false;
    let selected = null;
    let undoHighlight = null; // function that removes the current highlight
    let isolate = false;

    // Isolate mode: hide every mesh except the selected one
    function applyIsolation() {
      allMeshes.forEach((m) => {
        m.visible = !isolate || !selected || m === selected;
      });
    }

    // Select a mesh (used by clicks and by the debug buttons).
    // `face` = the clicked triangle (lets us know WHICH lobe of a mesh was hit)
    function selectMesh(mesh, face = null) {
      if (undoHighlight) { undoHighlight(); undoHighlight = null; }
      selected = mesh;
      applyIsolation();

      if (!mesh) {
        showInfo('No part selected', 'Click directly on the model.');
        return;
      }

      const names = namesOf(mesh, modelRoot);
      const part = findPart(names, mesh, modelName, face);
      console.log('Selected:', names, meshColorHex(mesh), '->', part ? `${part.id} (${part.via})` : 'none');

      if (part && part.via === 'color' && setRegionHighlight(mesh, part.id, true)) {
        undoHighlight = () => setRegionHighlight(mesh, part.id, false);
      } else {
        setMeshGlow(mesh, true);
        undoHighlight = () => setMeshGlow(mesh, false);
      }

      if (part) {
        showInfo(part.title, part.text);
      } else {
        showInfo(names[0] || '(unnamed mesh)', `No description yet for ${names[0] || 'this mesh'}.`);
      }
    }

    // Load the organ, or fall back to a red cube
    try {
      setStatus(`Loading ${modelName}...`);
      const gltf = await loadModel((e) => {
        if (e.lengthComputable) {
          setStatus(`Loading ${modelName}: ${Math.round((e.loaded / e.total) * 100)}%`);
        } else {
          setStatus(`Loading ${modelName}: ${(e.loaded / 1048576).toFixed(1)} MB`);
        }
      });
      modelRoot = gltf.scene;
      allMeshes = prepareMeshes(modelRoot);
      anchor.group.add(fitModel(modelRoot));
      setStatus('Model loaded. Starting camera...');

      console.log(`Meshes in ${modelName}:`, allMeshes.map((m) => m.name));

      if (DEBUG) {
        debugPanel.style.display = 'flex';
        const btnStyle = { padding: '5px 8px', fontSize: '12px' };

        const title = document.createElement('div');
        title.textContent = `${modelName}: ${allMeshes.length} meshes`;
        debugPanel.append(title);

        const isoBtn = document.createElement('button');
        const refreshIso = () => {
          isoBtn.textContent = `Isolate: ${isolate ? 'ON' : 'OFF'}`;
          applyIsolation();
        };
        isoBtn.addEventListener('click', () => { isolate = !isolate; refreshIso(); });
        Object.assign(isoBtn.style, btnStyle);
        refreshIso();
        debugPanel.append(isoBtn);

        allMeshes.forEach((m) => {
          const b = document.createElement('button');
          b.textContent = m.name || '(no name)';
          Object.assign(b.style, btnStyle);
          b.addEventListener('click', () => selectMesh(m));
          debugPanel.append(b);
        });

        const clear = document.createElement('button');
        clear.textContent = 'Clear selection';
        Object.assign(clear.style, btnStyle);
        clear.addEventListener('click', () => { selectMesh(null); showHint(); });
        debugPanel.append(clear);

        // ---- Assign a part to the selected mesh ----
        const sel = document.createElement('select');
        partsFor(modelName).forEach((p) => {
          const o = document.createElement('option');
          o.value = p.id;
          o.textContent = p.title;
          sel.append(o);
        });
        Object.assign(sel.style, { padding: '5px', fontSize: '12px' });

        const assign = document.createElement('button');
        assign.textContent = 'Assign to selected mesh';
        assign.addEventListener('click', () => {
          if (!selected) return;
          saveOverride(modelName, selected.name || namesOf(selected, modelRoot)[0], sel.value);
          selectMesh(selected); // refresh the description
        });

        const copy = document.createElement('button');
        copy.textContent = 'Copy mapping';
        copy.addEventListener('click', async () => {
          const txt = exportOverrides(modelName);
          console.log(txt);
          try {
            await navigator.clipboard.writeText(txt);
            copy.textContent = 'Copied!';
          } catch {
            copy.textContent = 'See console';
          }
        });

        const reset = document.createElement('button');
        reset.textContent = 'Reset mapping';
        reset.addEventListener('click', () => {
          clearOverrides(modelName);
          selectMesh(null);
          showHint();
        });

        [assign, copy, reset].forEach((b) => Object.assign(b.style, btnStyle));
        debugPanel.append(sel, assign, copy, reset);
      }
      showHint();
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

    // Mouse / touch selection (raycasting)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    container.addEventListener('pointerdown', (e) => {
      if (!modelRoot) return;
      if (!targetVisible) {
        showInfo('Marker not visible', 'Show the marker to the camera, then click on the model.');
        return;
      }

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      // Raycaster ignores .visible, so skip hidden meshes ourselves
      const hit = raycaster.intersectObject(modelRoot, true).find((h) => h.object.visible);
      if (hit) selectMesh(hit.object, hit.face);
      else selectMesh(null);
    });

    anchor.onTargetFound = () => { targetVisible = true; setStatus('Marker FOUND', 'found'); };
    anchor.onTargetLost = () => { targetVisible = false; setStatus('Marker lost: show it to the camera'); };

    // If the camera never answers, say so instead of hanging forever
    const startTimeout = setTimeout(
      () => setStatus('Camera is taking too long: check permission / other app using it / HTTPS', 'error'),
      15000
    );
    await mindar.start();
    clearTimeout(startTimeout);
    if (!statusEl.classList.contains('error') || statusEl.textContent.startsWith('Camera is taking')) {
      setStatus('Camera ready: show the marker');
    }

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

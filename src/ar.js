import * as THREE from 'three';
import { MindARThree } from 'mindar-image-three';

const container = document.getElementById('ar');
const startBtn = document.getElementById('start');
const statusEl = document.getElementById('status');

function setStatus(text, cls = '') {
  statusEl.textContent = text;
  statusEl.className = cls;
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

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 1.0));
    const dir = new THREE.DirectionalLight(0xffffff, 1.5);
    dir.position.set(1, 2, 3);
    scene.add(dir);

    // Anchor 0 = first (and only) target in the .mind file.
    // In MindAR, the marker is 1 unit wide; the anchor group follows it.
    const anchor = mindar.addAnchor(0);

    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.4, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x3de1ff, metalness: 0.3, roughness: 0.4 })
    );
    cube.position.z = 0.2; // sits on top of the marker plane
    anchor.group.add(cube);

    // Axes: red = X, green = Y, blue = Z (pointing out of the marker)
    anchor.group.add(new THREE.AxesHelper(0.6));

    anchor.onTargetFound = () => setStatus('Marker FOUND', 'found');
    anchor.onTargetLost = () => setStatus('Marker lost: show it to the camera');

    await mindar.start();
    setStatus('Camera ready: show the marker');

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

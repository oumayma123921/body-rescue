const video = document.getElementById('cam');
const startBtn = document.getElementById('start');
const deviceSel = document.getElementById('devices');
const logEl = document.getElementById('log');

let libsReport = 'Loading libraries…';
const render = (extra = '') => { logEl.textContent = libsReport + extra; };

// Check 1: the three libraries load from the CDN
async function checkLibs() {
  const lines = [];

  try {
    const THREE = await import('three');
    lines.push(`three r${THREE.REVISION}: OK`);
  } catch (e) {
    lines.push(`three: FAILED (${e.message})`);
  }

  try {
    const mp = await import('@mediapipe/tasks-vision');
    const ok = typeof mp.HandLandmarker?.createFromOptions === 'function';
    lines.push(`MediaPipe HandLandmarker: ${ok ? 'OK' : 'MISSING'}`);
  } catch (e) {
    lines.push(`MediaPipe: FAILED (${e.message})`);
  }

  try {
    const mind = await import('mindar-image-three');
    lines.push(`MindAR (MindARThree): ${mind.MindARThree ? 'OK' : 'MISSING'}`);
  } catch (e) {
    lines.push(`MindAR: FAILED (${e.message})`);
  }

  libsReport = lines.join('\n');
  render();
}

// List cameras (labels appear only after permission is granted)
async function listCameras() {
  const devices = await navigator.mediaDevices.enumerateDevices();
  const cams = devices.filter((d) => d.kind === 'videoinput');
  deviceSel.innerHTML = '';
  cams.forEach((c, i) => {
    const opt = document.createElement('option');
    opt.value = c.deviceId;
    opt.textContent = c.label || `Camera ${i + 1}`;
    deviceSel.appendChild(opt);
  });
}

async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        deviceId: deviceSel.value ? { exact: deviceSel.value } : undefined,
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 30 },
      },
      audio: false,
    });
    video.srcObject = stream;
    await video.play();
    await listCameras();

    const s = stream.getVideoTracks()[0].getSettings();
    render(
      `\n\nWebcam: OK\nResolution: ${s.width}x${s.height}\nFPS: ${s.frameRate}\nSecure context: ${window.isSecureContext}`
    );
  } catch (err) {
    render(`\n\nWebcam ERROR: ${err.name}: ${err.message}`);
  }
}

startBtn.addEventListener('click', startCamera);
listCameras();
checkLibs();

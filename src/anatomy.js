// =====================================================================
//  anatomy.js : "which part is this mesh / this spot of the model?"
//
//  Order used by findPart():
//    1. overrides   (NAME_OVERRIDES below + the ones saved from the debug panel)
//    2. keywords    (mesh name, then the names of its parents)
//    3. vertex color (brain_lobes.glb: each lobe has its own color)
//
//  Real contents of the two models (read directly from the .glb files):
//    heart.glb       -> Heart_basis, Av_valves, Ligament, Valves, Pulmonary_trunk,
//                       Heart_ear, Veins, Aorta, Arteries2
//    brain_lobes.glb -> Object_2 ... Object_7, every lobe is a COLOR on the
//                       vertices (pink = frontal, cyan = parietal, yellow =
//                       temporal, orange = occipital, green = deep structures);
//                       one mesh can hold several lobes.
// =====================================================================

// Normalize: remove accents, lowercase
const norm = (s) =>
  (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Key for override lookup: "Cube.003", "Cube_003", "cube 003" -> "cube003"
const keyOf = (s) => norm(s).replace(/[^a-z0-9]/g, '');

// Words of a name: "LeftVentricle_01" -> ['left', 'ventricle', '01']
const tokensOf = (s) =>
  norm((s || '').replace(/([a-z])([A-Z])/g, '$1 $2'))
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

// A part matches if ANY of its rules matches.
// A rule matches if ALL its words match:
//   'word'  -> contained in the name
//   '#word' -> exact word (for short words like #ear, #lv)
// `hue: [min, max]` (degrees) = color range used for color-coded models.
export const BRAIN_PARTS = [
  {
    id: 'frontal',
    rules: [['frontal']],
    hue: [250, 345], // pink / magenta
    title: 'Lobe frontal',
    text: "Situé à l'avant du cerveau. Il contrôle les mouvements volontaires (cortex moteur), la planification, la prise de décision et le comportement. L'aire de Broca, impliquée dans la production du langage, s'y trouve (le plus souvent dans l'hémisphère gauche).",
  },
  {
    id: 'parietal',
    rules: [['pariet']],
    hue: [165, 250], // cyan / blue
    title: 'Lobe pariétal',
    text: "Situé en haut et à l'arrière. Il traite les sensations du toucher, de la pression, de la température et de la douleur (cortex somesthésique) et participe à l'orientation dans l'espace.",
  },
  {
    id: 'temporal',
    rules: [['tempor']],
    hue: [48, 95], // yellow
    title: 'Lobe temporal',
    text: "Situé sur les côtés, au niveau des oreilles. Il traite l'audition (cortex auditif), participe à la compréhension du langage (aire de Wernicke) et à la mémoire (hippocampe).",
  },
  {
    id: 'occipital',
    rules: [['occip']],
    hue: [10, 47], // orange
    title: 'Lobe occipital',
    text: "Situé à l'arrière du cerveau. C'est le centre de la vision : il reçoit et interprète les informations venant des yeux (cortex visuel).",
  },
  {
    id: 'deep',
    rules: [['thalam'], ['basal', 'gangli'], ['noyau']],
    hue: [95, 165], // green
    title: 'Structures profondes (thalamus, noyaux gris)',
    text: "Au centre du cerveau, sous le cortex. Le thalamus fait relais : il redistribue presque toutes les informations sensorielles vers le cortex. Les noyaux gris centraux participent au contrôle du mouvement et à l'apprentissage des habitudes.",
  },
  {
    id: 'corpus_callosum',
    rules: [['corps', 'calleux'], ['corpus', 'callos']],
    title: 'Corps calleux et fornix',
    text: "Large faisceau de fibres qui relie les hémisphères gauche et droit et leur permet d'échanger des informations. Juste en dessous, le fornix relie l'hippocampe au reste du système limbique (mémoire).",
  },
  {
    id: 'cerebellum',
    rules: [['cervelet'], ['cerebell']],
    title: 'Cervelet',
    text: "Situé sous les lobes occipitaux, derrière le tronc cérébral. Il coordonne les mouvements, assure l'équilibre et affine la précision du geste.",
  },
  {
    id: 'brainstem',
    rules: [['tronc'], ['brainstem'], ['brain', 'stem'], ['medulla'], ['pons']],
    title: 'Tronc cérébral',
    text: "Relie le cerveau à la moelle épinière. Il contrôle des fonctions vitales automatiques (respiration, rythme cardiaque) et participe à l'éveil et au sommeil.",
  },
];

// Order matters: the first part that matches wins (specific ones first).
export const HEART_PARTS = [
  {
    id: 'right_atrium',
    rules: [['right', 'atri'], ['droit', 'oreill'], ['oreill', 'droit'], ['#ra']],
    title: 'Oreillette droite',
    text: "Reçoit le sang pauvre en oxygène venant du corps par les veines caves supérieure et inférieure. Elle l'envoie vers le ventricule droit à travers la valve tricuspide.",
  },
  {
    id: 'right_ventricle',
    rules: [['right', 'ventric'], ['droit', 'ventric'], ['ventric', 'droit'], ['#rv']],
    title: 'Ventricule droit',
    text: "Pompe le sang pauvre en oxygène vers les poumons par le tronc pulmonaire, à travers la valve pulmonaire. C'est la petite circulation (circulation pulmonaire).",
  },
  {
    id: 'left_atrium',
    rules: [['left', 'atri'], ['gauche', 'oreill'], ['oreill', 'gauche'], ['#la']],
    title: 'Oreillette gauche',
    text: "Reçoit le sang riche en oxygène des poumons par les veines pulmonaires. Elle l'envoie vers le ventricule gauche à travers la valve mitrale.",
  },
  {
    id: 'left_ventricle',
    rules: [['left', 'ventric'], ['gauche', 'ventric'], ['ventric', 'gauche'], ['#lv']],
    title: 'Ventricule gauche',
    text: "Sa paroi est la plus épaisse du cœur. Il éjecte le sang oxygéné dans l'aorte, à travers la valve aortique, vers tout l'organisme (grande circulation).",
  },
  {
    id: 'aorta',
    rules: [['aort']],
    title: 'Aorte',
    text: "La plus grosse artère du corps. Elle part du ventricule gauche et distribue le sang riche en oxygène à tous les organes, par ses branches (dont les artères coronaires à sa base).",
  },
  {
    id: 'pulmonary_vein',
    rules: [['pulmonary', 'vein'], ['veine', 'pulmon'], ['vein', 'pulmon'], ['#pv']],
    title: 'Veines pulmonaires',
    text: "Quatre veines (deux par poumon) qui ramènent le sang oxygéné des poumons vers l'oreillette gauche. Ce sont les seules veines du corps qui transportent du sang riche en oxygène.",
  },
  {
    id: 'pulmonary_artery',
    rules: [['pulmonary', 'arter'], ['pulmonary', 'trunk'], ['tronc', 'pulmon'], ['arter', 'pulmon'], ['#pa']],
    title: 'Tronc et artères pulmonaires',
    text: "Le tronc pulmonaire part du ventricule droit et se divise en artères pulmonaires droite et gauche vers les poumons. Ce sont les seules artères qui transportent du sang pauvre en oxygène.",
  },
  {
    id: 'vena_cava',
    rules: [['vena', 'cava'], ['veine', 'cave'], ['#cave'], ['#svc'], ['#ivc']],
    title: 'Veines caves',
    text: "La veine cave supérieure draine la tête, le cou et les bras ; l'inférieure draine le tronc et les jambes. Elles ramènent le sang pauvre en oxygène vers l'oreillette droite.",
  },
  // ---- names found in heart.glb ----
  {
    id: 'coronary',
    rules: [['coron'], ['#arteries'], ['#arteries2']],
    title: 'Artères coronaires',
    text: "Elles naissent de la base de l'aorte et entourent le cœur. Elles irriguent le muscle cardiaque (myocarde) en oxygène ; leur obstruction peut provoquer un infarctus.",
  },
  {
    id: 'cardiac_veins',
    rules: [['#veins'], ['#vein'], ['cardiac', 'vein'], ['veine', 'cardiaque']],
    title: 'Veines cardiaques',
    text: "Elles récupèrent le sang pauvre en oxygène du muscle cardiaque et le ramènent vers l'oreillette droite, en grande partie par le sinus coronaire.",
  },
  {
    id: 'av_valves',
    rules: [['av_valve'], ['av', 'valve'], ['atrioventric'], ['mitral'], ['tricusp']],
    title: 'Valves auriculo-ventriculaires',
    text: "La valve tricuspide (à droite) et la valve mitrale (à gauche) séparent les oreillettes des ventricules. Des cordages tendineux les retiennent pour empêcher le sang de refluer quand le ventricule se contracte.",
  },
  {
    id: 'semilunar_valves',
    rules: [['#valves'], ['#valve'], ['semilun'], ['sigmoid']],
    title: 'Valves aortique et pulmonaire',
    text: "Valves en forme de petits nids de pigeon situées à la sortie des ventricules. Elles se ferment après chaque battement pour que le sang ne revienne pas dans le cœur.",
  },
  {
    id: 'auricle',
    rules: [['#ear'], ['auricul'], ['appendage']],
    title: 'Auricule',
    text: "Petite poche en forme d'oreille attachée à l'oreillette. Elle augmente le volume de l'oreillette et sert de réservoir de sang avant son passage dans le ventricule.",
  },
  {
    id: 'ligament',
    rules: [['ligament']],
    title: 'Ligament artériel',
    text: "Petit cordon fibreux entre l'aorte et l'artère pulmonaire. C'est le vestige du canal artériel, un passage qui existe avant la naissance et qui se referme après.",
  },
  {
    id: 'myocardium',
    rules: [['heart_basis'], ['myocard'], ['basis']],
    title: 'Muscle cardiaque (myocarde)',
    text: "Paroi musculaire du cœur. Ses contractions régulières propulsent le sang : les oreillettes reçoivent, les ventricules éjectent. La paroi du ventricule gauche est la plus épaisse car elle envoie le sang dans tout le corps.",
  },
];

// Manual mapping written by hand (optional), wins over everything else.
// Keys are mesh names; "Cube.003" and "Cube_003" are treated the same.
export const NAME_OVERRIDES = {
  brain_lobes: {
    // the arc in the middle of the brain (+ thin yellow fornix below it)
    Object_6: 'corpus_callosum',
  },
  heart: {},
};

// ---------- model helpers ----------

// "heart", "heart.glb", "models/heart_v2.glb" -> "heart", "heart", "heart_v2"
const baseName = (modelName) =>
  (modelName || '').split('/').pop().replace(/\.glb$|\.gltf$/i, '');

const isHeart = (modelName) => /heart|coeur|cardi/.test(norm(modelName));

// Canonical storage key: heart models -> "heart", otherwise the base name
const modelKey = (modelName) => (isHeart(modelName) ? 'heart' : baseName(modelName) || 'brain_lobes');

export const partsFor = (modelName) => (isHeart(modelName) ? HEART_PARTS : BRAIN_PARTS);

// ---------- overrides saved in the browser (made with the debug panel) ----------

const STORE = 'anatomy_overrides_v1';

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORE) || '{}');
  } catch {
    return {};
  }
}

// Save "this mesh = this part" (kept in localStorage)
export function saveOverride(modelName, meshName, partId) {
  const all = loadSaved();
  const k = modelKey(modelName);
  all[k] = all[k] || {};
  if (partId) all[k][keyOf(meshName)] = partId;
  else delete all[k][keyOf(meshName)];
  try {
    localStorage.setItem(STORE, JSON.stringify(all));
  } catch {
    /* storage unavailable: ignore */
  }
}

export function clearOverrides(modelName) {
  const all = loadSaved();
  delete all[modelKey(modelName)];
  try {
    localStorage.setItem(STORE, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

// Current mapping as text, to paste into NAME_OVERRIDES
export function exportOverrides(modelName) {
  const k = modelKey(modelName);
  const map = { ...(loadSaved()[k] || {}) };
  const lines = Object.entries(map).map(([mesh, id]) => `    '${mesh}': '${id}',`);
  return `  ${k}: {\n${lines.join('\n')}\n  },`;
}

// Which part is assigned to this mesh name (or null)
export function getOverrideId(modelName, meshName) {
  const k = modelKey(modelName);
  const saved = loadSaved()[k] || {};
  const manual = {};
  for (const [name, id] of Object.entries(NAME_OVERRIDES[k] || {})) manual[keyOf(name)] = id;
  const key = keyOf(meshName);
  return saved[key] || manual[key] || null;
}

// ---------- color (vertex colors first, then material color) ----------

// r, g, b in 0..1 -> { hue (0..360), sat (0..1) }
function hueSat(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return { hue: 0, sat: 0 };
  let h;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return { hue: h, sat: d / max };
}

function vertexHueSat(colorAttr, i) {
  return hueSat(colorAttr.getX(i), colorAttr.getY(i), colorAttr.getZ(i));
}

function partFromHue(parts, hue, sat) {
  if (sat <= 0.25) return null;
  return parts.find((p) => p.hue && hue >= p.hue[0] && hue <= p.hue[1]) || null;
}

// Part id of EVERY vertex of a color-coded mesh (cached on the mesh).
// Used to highlight only the lobe under the finger, not the whole mesh.
export function vertexPartIds(mesh, modelName) {
  if (mesh.userData._partIds) return mesh.userData._partIds;
  const col = mesh.geometry && mesh.geometry.attributes.color;
  if (!col) return null;
  const parts = partsFor(modelName);
  const ids = new Array(col.count);
  let any = false;
  for (let i = 0; i < col.count; i++) {
    const { hue, sat } = vertexHueSat(col, i);
    const p = partFromHue(parts, hue, sat);
    ids[i] = p ? p.id : null;
    if (p) any = true;
  }
  mesh.userData._partIds = any ? ids : null;
  return mesh.userData._partIds;
}

// Part under a clicked face (majority of its 3 vertices), or the most
// common part of the whole mesh when there is no click (debug buttons).
function partFromVertexColors(parts, mesh, modelName, face) {
  const ids = vertexPartIds(mesh, modelName);
  if (!ids) return null;
  let wanted;
  if (face) {
    const votes = {};
    [face.a, face.b, face.c].forEach((v) => {
      if (ids[v]) votes[ids[v]] = (votes[ids[v]] || 0) + 1;
    });
    wanted = Object.keys(votes).sort((a, b) => votes[b] - votes[a])[0];
  } else {
    const count = {};
    ids.forEach((id) => {
      if (id) count[id] = (count[id] || 0) + 1;
    });
    wanted = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
  }
  return parts.find((p) => p.id === wanted) || null;
}

function materialColorInfo(mesh) {
  const c = mesh.material && mesh.material.color;
  if (!c) return null;
  return hueSat(c.r, c.g, c.b);
}

export function meshColorHex(mesh) {
  const c = mesh.material && mesh.material.color;
  return c ? `#${c.getHexString()}` : 'unknown';
}

// ---------- matching ----------

function matches(raw, part) {
  const n = norm(raw);
  const tokens = tokensOf(raw);
  return part.rules.some((rule) =>
    rule.every((w) => (w.startsWith('#') ? tokens.includes(w.slice(1)) : n.includes(w)))
  );
}

// names = mesh name + parent names; face = the clicked face (optional).
// Returns { ...part, via: 'override' | 'name' | 'color' } or null.
export function findPart(names, mesh, modelName = 'brain_lobes', face = null) {
  const parts = partsFor(modelName);

  for (const raw of names) {
    const id = getOverrideId(modelName, raw);
    if (id) {
      const p = parts.find((x) => x.id === id);
      return p ? { ...p, via: 'override' } : null;
    }
  }

  for (const raw of names) {
    const part = parts.find((p) => matches(raw, p));
    if (part) return { ...part, via: 'name' };
  }

  const byVertex = partFromVertexColors(parts, mesh, modelName, face);
  if (byVertex) return { ...byVertex, via: 'color' };

  const info = materialColorInfo(mesh);
  if (info) {
    const p = partFromHue(parts, info.hue, info.sat);
    if (p) return { ...p, via: 'color' };
  }
  return null;
}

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
//   '#word' -> exact word (for short abbreviations like #lv)
export const BRAIN_PARTS = [
  {
    id: 'frontal',
    rules: [['frontal']],
    hue: [250, 345], // purple / magenta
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
    hue: [48, 95], // yellow / olive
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
  {
    id: 'coronary',
    rules: [['coron']],
    title: 'Artères coronaires',
    text: "Elles naissent de la base de l'aorte et entourent le cœur. Elles irriguent le muscle cardiaque (myocarde) en oxygène ; leur obstruction peut provoquer un infarctus.",
  },
];

// Manual mapping written by hand (optional), wins over keywords.
// Keys are mesh names; "Cube.003" and "Cube_003" are treated the same.
// { brain_lobes: { Object_2: 'frontal' }, heart: { Object_5: 'aorta' } }
export const NAME_OVERRIDES = {
  brain_lobes: {},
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

// ---------- color ----------

function colorInfo(mesh) {
  const c = mesh.material && mesh.material.color;
  if (!c) return null;
  const hsl = {};
  c.getHSL(hsl, 'srgb');
  return { hue: hsl.h * 360, sat: hsl.s, hex: `#${c.getHexString()}` };
}

export function meshColorHex(mesh) {
  const info = colorInfo(mesh);
  return info ? info.hex : 'unknown';
}

// ---------- matching ----------

function matches(raw, part) {
  const n = norm(raw);
  const tokens = tokensOf(raw);
  return part.rules.some((rule) =>
    rule.every((w) => (w.startsWith('#') ? tokens.includes(w.slice(1)) : n.includes(w)))
  );
}

// names = mesh name + parent names.
// Order: overrides (saved + manual), keywords, then color (brain only).
export function findPart(names, mesh, modelName = 'brain_lobes') {
  const parts = partsFor(modelName);

  for (const raw of names) {
    const id = getOverrideId(modelName, raw);
    if (id) return parts.find((p) => p.id === id) || null;
  }

  for (const raw of names) {
    const part = parts.find((p) => matches(raw, p));
    if (part) return part;
  }

  if (!isHeart(modelName)) {
    const info = colorInfo(mesh);
    if (info && info.sat > 0.25) {
      return parts.find((p) => p.hue && info.hue >= p.hue[0] && info.hue <= p.hue[1]) || null;
    }
  }
  return null;
}

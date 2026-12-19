// Normalize: remove accents, lowercase
const norm = (s) =>
  (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// A part matches if ANY of its rules matches; a rule matches if ALL its words are in the name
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
    rules: [['tronc'], ['brainstem']],
    title: 'Tronc cérébral',
    text: "Relie le cerveau à la moelle épinière. Il contrôle des fonctions vitales automatiques (respiration, rythme cardiaque) et participe à l'éveil et au sommeil.",
  },
];

export const HEART_PARTS = [
  {
    id: 'right_atrium',
    rules: [['right', 'atri'], ['droit', 'oreill'], ['oreill', 'droit']],
    title: 'Oreillette droite',
    text: "Reçoit le sang pauvre en oxygène venant du corps par les veines caves supérieure et inférieure. Elle l'envoie vers le ventricule droit à travers la valve tricuspide.",
  },
  {
    id: 'right_ventricle',
    rules: [['right', 'ventric'], ['droit', 'ventric'], ['ventric', 'droit']],
    title: 'Ventricule droit',
    text: "Pompe le sang pauvre en oxygène vers les poumons par le tronc pulmonaire, à travers la valve pulmonaire. C'est la petite circulation (circulation pulmonaire).",
  },
  {
    id: 'left_atrium',
    rules: [['left', 'atri'], ['gauche', 'oreill'], ['oreill', 'gauche']],
    title: 'Oreillette gauche',
    text: "Reçoit le sang riche en oxygène des poumons par les veines pulmonaires. Elle l'envoie vers le ventricule gauche à travers la valve mitrale.",
  },
  {
    id: 'left_ventricle',
    rules: [['left', 'ventric'], ['gauche', 'ventric'], ['ventric', 'gauche']],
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
    rules: [['pulmonary', 'vein'], ['veine', 'pulmon'], ['vein', 'pulmon']],
    title: 'Veines pulmonaires',
    text: "Quatre veines (deux par poumon) qui ramènent le sang oxygéné des poumons vers l'oreillette gauche. Ce sont les seules veines du corps qui transportent du sang riche en oxygène.",
  },
  {
    id: 'pulmonary_artery',
    rules: [['pulmonary', 'art'], ['pulmonary', 'trunk'], ['tronc', 'pulmon'], ['arter', 'pulmon']],
    title: 'Tronc et artères pulmonaires',
    text: "Le tronc pulmonaire part du ventricule droit et se divise en artères pulmonaires droite et gauche vers les poumons. Ce sont les seules artères qui transportent du sang pauvre en oxygène.",
  },
  {
    id: 'vena_cava',
    rules: [['vena', 'cava'], ['veine', 'cave'], ['cave']],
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

// Per-model manual mapping, wins over everything else:
// { brain_lobes: { Object_2: 'frontal' }, heart: { Object_5: 'aorta' } }
export const NAME_OVERRIDES = {
  brain_lobes: {},
  heart: {},
};

const partsFor = (modelName) =>
  norm(modelName).includes('heart') ? HEART_PARTS : BRAIN_PARTS;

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

const matches = (n, part) =>
  part.rules.some((rule) => rule.every((w) => n.includes(w)));

// names = mesh name + parent names. Order: overrides, keywords, then color (brain only).
export function findPart(names, mesh, modelName = 'brain_lobes') {
  const parts = partsFor(modelName);
  const overrides = NAME_OVERRIDES[modelName] || {};

  for (const raw of names) {
    const id = overrides[raw];
    if (id) return parts.find((p) => p.id === id) || null;
  }

  for (const raw of names) {
    const n = norm(raw);
    const part = parts.find((p) => matches(n, p));
    if (part) return part;
  }

  const info = colorInfo(mesh);
  if (info && info.sat > 0.25) {
    return parts.find((p) => p.hue && info.hue >= p.hue[0] && info.hue <= p.hue[1]) || null;
  }
  return null;
}

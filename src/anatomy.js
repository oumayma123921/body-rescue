// Normalize: remove accents, lowercase
const norm = (s) =>
  (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const BRAIN_PARTS = [
  {
    id: 'frontal',
    keys: ['frontal'],
    hue: [250, 345], // purple / magenta
    title: 'Lobe frontal',
    text: "Situé à l'avant du cerveau. Il contrôle les mouvements volontaires (cortex moteur), la planification, la prise de décision et le comportement. L'aire de Broca, impliquée dans la production du langage, s'y trouve (le plus souvent dans l'hémisphère gauche).",
  },
  {
    id: 'parietal',
    keys: ['pariet'],
    hue: [165, 250], // cyan / blue
    title: 'Lobe pariétal',
    text: "Situé en haut et à l'arrière. Il traite les sensations du toucher, de la pression, de la température et de la douleur (cortex somesthésique) et participe à l'orientation dans l'espace.",
  },
  {
    id: 'temporal',
    keys: ['tempor'],
    hue: [48, 95], // yellow / olive
    title: 'Lobe temporal',
    text: "Situé sur les côtés, au niveau des oreilles. Il traite l'audition (cortex auditif), participe à la compréhension du langage (aire de Wernicke) et à la mémoire (hippocampe).",
  },
  {
    id: 'occipital',
    keys: ['occip'],
    hue: [10, 47], // orange
    title: 'Lobe occipital',
    text: "Situé à l'arrière du cerveau. C'est le centre de la vision : il reçoit et interprète les informations venant des yeux (cortex visuel).",
  },
  {
    id: 'cerebellum',
    keys: ['cervelet', 'cerebell'],
    title: 'Cervelet',
    text: "Situé sous les lobes occipitaux, derrière le tronc cérébral. Il coordonne les mouvements, assure l'équilibre et affine la précision du geste.",
  },
  {
    id: 'brainstem',
    keys: ['tronc', 'brainstem'],
    title: 'Tronc cérébral',
    text: "Relie le cerveau à la moelle épinière. Il contrôle des fonctions vitales automatiques (respiration, rythme cardiaque) et participe à l'éveil et au sommeil.",
  },
];

// Once we know which mesh is which, map it here (this wins over everything else):
// 'Object_2': 'frontal',
export const NAME_OVERRIDES = {};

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

// names = mesh name + parent names. Order: overrides, keywords, then color.
export function findPart(names, mesh) {
  for (const raw of names) {
    const id = NAME_OVERRIDES[raw];
    if (id) return BRAIN_PARTS.find((p) => p.id === id) || null;
  }

  for (const raw of names) {
    const n = norm(raw);
    const part = BRAIN_PARTS.find((p) => p.keys.some((k) => n.includes(k)));
    if (part) return part;
  }

  const info = colorInfo(mesh);
  if (info && info.sat > 0.25) {
    return (
      BRAIN_PARTS.find((p) => p.hue && info.hue >= p.hue[0] && info.hue <= p.hue[1]) || null
    );
  }
  return null;
}

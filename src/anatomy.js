// Normalize: remove accents, lowercase
const norm = (s) =>
  (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const BRAIN_PARTS = [
  {
    keys: ['frontal'],
    title: 'Lobe frontal',
    text: "Situé à l'avant du cerveau. Il contrôle les mouvements volontaires (cortex moteur), la planification, la prise de décision et le comportement. L'aire de Broca, impliquée dans la production du langage, s'y trouve (le plus souvent dans l'hémisphère gauche).",
  },
  {
    keys: ['pariet'],
    title: 'Lobe pariétal',
    text: "Situé en haut et à l'arrière. Il traite les sensations du toucher, de la pression, de la température et de la douleur (cortex somesthésique) et participe à l'orientation dans l'espace.",
  },
  {
    keys: ['tempor'],
    title: 'Lobe temporal',
    text: "Situé sur les côtés, au niveau des oreilles. Il traite l'audition (cortex auditif), participe à la compréhension du langage (aire de Wernicke) et à la mémoire (hippocampe).",
  },
  {
    keys: ['occip'],
    title: 'Lobe occipital',
    text: "Situé à l'arrière du cerveau. C'est le centre de la vision : il reçoit et interprète les informations venant des yeux (cortex visuel).",
  },
  {
    keys: ['cervelet', 'cerebell'],
    title: 'Cervelet',
    text: "Situé sous les lobes occipitaux, derrière le tronc cérébral. Il coordonne les mouvements, assure l'équilibre et affine la précision du geste.",
  },
  {
    keys: ['tronc', 'brainstem'],
    title: 'Tronc cérébral',
    text: "Relie le cerveau à la moelle épinière. Il contrôle des fonctions vitales automatiques (respiration, rythme cardiaque) et participe à l'éveil et au sommeil.",
  },
];

// names = mesh name + parent names; returns the first matching part or null
export function findPart(names) {
  for (const raw of names) {
    const n = norm(raw);
    const part = BRAIN_PARTS.find((p) => p.keys.some((k) => n.includes(k)));
    if (part) return part;
  }
  return null;
}

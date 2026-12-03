// ⚠️ À REMPLACER le soir même par le contenu du sujet national de la Nuit de l'Info.
// Chaque sujet : un libellé, un contexte (donné à l'IA), des faits vrais et des bluffs (mode hors-ligne).
export const THEME = {
  title: 'Le numérique responsable',
  tagline: 'Apprenez à lire les cotes que personne ne vous montre.',
}

export const TOPICS = [
  {
    id: 'energie',
    label: 'Énergie',
    color: '#7a1f1f',
    context: "Consommation énergétique du numérique : data centers, terminaux, réseaux.",
    facts: [
      { text: "La fabrication des terminaux représente la majorité de l'empreinte carbone du numérique en France.", explanation: "Selon l'ADEME/Arcep, les terminaux (surtout leur fabrication) pèsent environ 80 % de l'empreinte." },
      { text: 'Allonger la durée de vie d’un smartphone est l’un des gestes les plus efficaces pour réduire son impact.', explanation: 'La fabrication concentre l’essentiel des émissions : garder son appareil plus longtemps les amortit.' },
      { text: 'Les data centers utilisent souvent de l’eau pour refroidir leurs serveurs.', explanation: 'Le refroidissement par évaporation consomme d’importantes quantités d’eau.' },
    ],
    bluffs: [
      { text: "Envoyer un e-mail émet autant de CO₂ qu'un trajet de 10 km en voiture.", explanation: "Bluff ! Un e-mail émet de quelques grammes au maximum : très loin d'un trajet en voiture." },
      { text: 'Éteindre sa box la nuit ne change rien car elle ne consomme qu’en usage.', explanation: 'Bluff ! Une box consomme en veille, souvent plus de 100 kWh par an.' },
    ],
  },
  {
    id: 'donnees',
    label: 'Données',
    color: '#1f2a2e',
    context: 'Données personnelles, RGPD, traçage publicitaire.',
    facts: [
      { text: 'Le RGPD permet de demander à une entreprise une copie des données qu’elle détient sur vous.', explanation: 'C’est le droit d’accès (article 15 du RGPD).' },
      { text: 'Refuser les cookies doit être aussi simple que de les accepter selon la CNIL.', explanation: 'La CNIL a sanctionné plusieurs sites dont le bouton « Refuser » était caché.' },
    ],
    bluffs: [
      { text: 'Le mode navigation privée empêche les sites de vous identifier.', explanation: 'Bluff ! Il efface l’historique local, mais votre IP et votre empreinte navigateur restent visibles.' },
      { text: 'Le RGPD ne s’applique qu’aux entreprises basées en Europe.', explanation: 'Bluff ! Il s’applique à toute entreprise traitant les données de résidents européens.' },
    ],
  },
  {
    id: 'accessibilite',
    label: 'Accessibilité',
    color: '#2d5a49',
    context: 'Accessibilité numérique, RGAA, handicap et usages.',
    facts: [
      { text: 'Un texte alternatif sur une image permet aux lecteurs d’écran de la décrire.', explanation: 'L’attribut alt est lu à voix haute par les lecteurs d’écran.' },
      { text: 'En France, le RGAA fixe les règles d’accessibilité des services publics en ligne.', explanation: 'Référentiel Général d’Amélioration de l’Accessibilité.' },
    ],
    bluffs: [
      { text: 'Le rouge et le vert sont les couleurs les plus faciles à distinguer pour tout le monde.', explanation: 'Bluff ! Le daltonisme rouge-vert touche environ 8 % des hommes.' },
      { text: "L'accessibilité ne concerne que les personnes aveugles.", explanation: 'Bluff ! Elle concerne aussi les handicaps moteurs, auditifs, cognitifs… et chacun, temporairement.' },
    ],
  },
  {
    id: 'ia',
    label: 'IA & biais',
    color: '#8a6a3b',
    context: 'Intelligence artificielle, biais, désinformation, algorithmes de recommandation.',
    facts: [
      { text: 'Une IA peut reproduire les biais présents dans ses données d’entraînement.', explanation: 'Si les données sont biaisées, les prédictions le seront aussi.' },
      { text: 'Les algorithmes de recommandation optimisent souvent le temps passé, pas votre intérêt.', explanation: 'L’engagement est la métrique reine de nombreuses plateformes.' },
    ],
    bluffs: [
      { text: 'Une IA générative vérifie systématiquement ses sources avant de répondre.', explanation: 'Bluff ! Elle peut « halluciner » des faits avec beaucoup d’assurance.' },
      { text: 'Un contenu viral a forcément été vérifié par la plateforme.', explanation: 'Bluff ! La viralité mesure l’engagement, pas la véracité.' },
    ],
  },
]

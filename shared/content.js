// Contenu du sujet : « L'assistance numérique d'un explorateur en conditions extrêmes » (Nuit de l'Info 2018).
// Stéphane Lévin, 121 jours seul dans le désert du Namib. Les faits vrais reprennent les règles
// qu'utilise ORBIT, notre projet principal (https://orbit.51-170-128-214.sslip.io).
// Chaque sujet : un libellé, un contexte (donné à l'IA), des faits vrais et des bluffs (mode hors-ligne).
export const THEME = {
  title: 'Seul dans le Namib',
  tagline: 'Survivre, c’est savoir lire les cotes que le désert ne montre pas.',
}

export const ORBIT_URL = 'https://orbit.51-170-128-214.sslip.io'

export const TOPICS = [
  {
    id: 'chaleur',
    label: 'Chaleur & eau',
    color: '#a5531f',
    context: "Coup de chaleur, hydratation, indice de chaleur, hyponatrémie, sels de réhydratation dans un désert à +47 °C d'air et +70 °C au sol.",
    facts: [
      { text: 'Les reins éliminent au plus environ 1 litre d’eau par heure : boire beaucoup plus d’un coup dilue le sel du sang.', explanation: 'C’est l’hyponatrémie, aussi dangereuse que la déshydratation. ORBIT alerte au-delà de 1 L bu en une heure.' },
      { text: 'En marchant avec un sac par 40 °C, on peut perdre près d’un litre de sueur par heure.', explanation: 'Environ 150 ml par kilomètre à 40 °C, soit près d’1 L/h à 4–5 km/h chargé.' },
      { text: 'L’indice de chaleur combine température et humidité : c’est lui qui dit ce que le corps ressent.', explanation: 'Au-delà d’environ 41 °C ressentis, le risque de coup de chaleur devient élevé.' },
      { text: 'Avec beaucoup d’eau et peu de sel, il faut prendre des sachets de réhydratation.', explanation: 'La sueur emporte du sodium : l’eau seule ne suffit pas à le remplacer.' },
    ],
    bluffs: [
      { text: 'Par forte chaleur, il faut boire le plus possible, il n’y a pas de limite.', explanation: 'Bluff ! Au-delà d’environ 1 L/h, les reins ne suivent plus et le sel du sang chute.' },
      { text: 'Si on n’a pas soif, c’est qu’on est bien hydraté.', explanation: 'Bluff ! La soif arrive tard, surtout quand on est fatigué : il faut boire régulièrement, sans attendre.' },
      { text: 'Dans le désert, il vaut mieux marcher aux heures les plus chaudes pour s’acclimater.', explanation: 'Bluff ! On part à l’aube ou en fin d’après-midi ; entre 11 h et 16 h on reste à l’ombre.' },
    ],
  },
  {
    id: 'meteo',
    label: 'Tempêtes & météo',
    color: '#3f5a6e',
    context: 'Prévisions météo, tempêtes de sable, orages, crues soudaines dans les lits de rivières asséchées, vent, nuits froides du Namib.',
    facts: [
      { text: 'Des rafales à partir de 60 km/h soulèvent le sable et peuvent coucher une tente.', explanation: 'C’est le seuil qu’utilise ORBIT pour annoncer une tempête de sable.' },
      { text: 'Un lit de rivière à sec peut se remplir en quelques minutes pendant un orage.', explanation: 'Les crues éclair sont un danger majeur des déserts : on reste en hauteur.' },
      { text: 'Dans le Namib, les nuits peuvent être fraîches malgré des journées brûlantes.', explanation: 'L’air sec perd vite sa chaleur la nuit : il faut prévoir de quoi se couvrir.' },
    ],
    bluffs: [
      { text: 'Un lit de rivière asséché est l’abri le plus sûr pendant un orage.', explanation: 'Bluff ! C’est le pire endroit : l’eau y arrive d’un coup, parfois d’un orage tombé loin.' },
      { text: 'Il ne pleut jamais dans le Namib, donc les prévisions de pluie sont inutiles.', explanation: 'Bluff ! Rare ne veut pas dire jamais, et une seule averse peut provoquer une crue.' },
      { text: 'Pendant un orage dans les dunes, le plus sûr est de se mettre au sommet pour voir venir.', explanation: 'Bluff ! On quitte les crêtes et on s’éloigne des mâts : on s’accroupit bas.' },
    ],
  },
  {
    id: 'equipement',
    label: 'Équipement',
    color: '#5d5040',
    context: "Check-list de sortie : eau, vivres, sels, radio VHF, téléphone satellite, balise de détresse, frontale, batterie externe, câbles, trousse de secours, kit anti-venin. Tout doit être présent ET chargé.",
    facts: [
      { text: 'Sans le bon câble, un appareil chargé devient un poids mort après une journée.', explanation: 'C’est la « connectique adaptée » du sujet : ORBIT rend les câbles obligatoires dès qu’un appareil chargé part.' },
      { text: 'Une balise de détresse GPS fonctionne sans le téléphone et sans réseau mobile.', explanation: 'Elle émet sur 406 MHz vers les satellites de secours.' },
      { text: 'Plus la sortie est longue, plus les appareils doivent partir chargés.', explanation: 'ORBIT demande 60 % pour une journée et jusqu’à 90 % pour un raid de 4 jours.' },
    ],
    bluffs: [
      { text: 'La batterie externe doit être à 100 %, sinon on ne part pas.', explanation: 'Bluff ! C’est la source d’énergie elle-même : rien ne peut la recharger sur place, elle ne bloque donc pas le départ.' },
      { text: 'Si l’objet est coché dans la liste, il est forcément en état de marche.', explanation: 'Bluff ! Présent ne veut pas dire opérationnel : il faut aussi vérifier sa charge.' },
      { text: 'Un raid de 4 jours se prépare avec 2 litres d’eau par jour.', explanation: 'Bluff ! Il faut au moins 6 L par jour dans le désert, plus quand il fait plus de 35 °C.' },
    ],
  },
  {
    id: 'robots',
    label: 'Robots',
    color: '#c2581f',
    context: "QrX16 : robot 4x4 « mule » tropicalisé, piloté à distance, qui porte la charge et peut ramener l'explorateur au camp ou à l'hélisurface. CH2019 : petit robot à capteurs qui tourne autour du camp et détecte les serpents.",
    facts: [
      { text: 'QrX16 peut ramener Stéphane au camp ou jusqu’à une hélisurface s’il monte dedans.', explanation: 'C’est écrit dans le sujet : en cas de souci vital, il n’a plus qu’à monter dedans.' },
      { text: 'CH2019 tourne autour du camp pour détecter les serpents.', explanation: 'Son alerte est à la fois vibrante et sonore sur le téléphone de l’explorateur.' },
      { text: 'Si l’explorateur ne répond plus, la base peut envoyer QrX16 sans attendre son accord.', explanation: 'Dans ORBIT, sans réponse au « ça va ? », le rover part tout seul vers sa dernière position.' },
    ],
    bluffs: [
      { text: 'CH2019 patrouille à 2 km autour du camp.', explanation: 'Bluff ! C’est un petit robot de camp : il tourne à environ 200 m.' },
      { text: 'QrX16 ne peut se déplacer que si l’explorateur le guide à chaque instant.', explanation: 'Bluff ! Il est entièrement automatisé : la télécommande sert à lui donner des ordres, pas à le conduire.' },
      { text: 'Un robot de secours peut toujours partir, quelle que soit sa batterie.', explanation: 'Bluff ! Un QrX16 à 5 % ne fera pas un raid de 4 jours : sa charge fait partie du GO / NO-GO.' },
    ],
  },
  {
    id: 'vigilance',
    label: 'Vigilance',
    color: '#4d6a27',
    context: "Surveillance automatique de l'explorateur : temps de réaction, démarche, immobilité, fréquence cardiaque, fatigue extrême, escalade d'alerte jusqu'au QG (Star Command).",
    facts: [
      { text: 'Un temps de réaction beaucoup plus lent que d’habitude est un signe d’alerte, même s’il paraît normal.', explanation: 'ORBIT compare chaque mesure à la référence de Stéphane lui-même, pas à une moyenne.' },
      { text: 'Un téléphone qui ne donne plus de nouvelles est en soi une alerte.', explanation: 'Le silence peut vouloir dire une chute ou un malaise : ORBIT le traite comme un risque.' },
      { text: 'La fatigue extrême réduit d’abord la capacité à juger son propre état.', explanation: 'C’est pour ça que la vérification doit être automatique, avec le moins d’intervention possible.' },
    ],
    bluffs: [
      { text: 'Un pouls de 150 au repos est normal dans le désert.', explanation: 'Bluff ! Au repos, un pouls aussi haut est un signal d’épuisement ou de coup de chaleur.' },
      { text: 'Si l’explorateur dit qu’il va bien, inutile de surveiller ses signaux.', explanation: 'Bluff ! Épuisé, on se surestime : les mesures automatiques restent la référence.' },
      { text: 'Rester immobile longtemps en plein désert est toujours un signe de repos.', explanation: 'Bluff ! Ça peut être un malaise : une immobilité prolongée fait baisser le score de vigilance.' },
    ],
  },
  {
    id: 'namib',
    label: 'Le Namib',
    color: '#8a6a3b',
    context: "Le désert du Namib en Namibie, l'été austral (novembre à mars), la faune (serpents, scorpions), les cercles de fées, l'isolement prolongé de 121 jours, la préparation aux missions spatiales.",
    facts: [
      { text: 'La mission « Seul dans le Namib » dure 121 jours pendant l’été austral.', explanation: 'De novembre à mars, avec une hygrométrie très faible.' },
      { text: 'Au sol, la température peut atteindre 70 °C dans le Namib.', explanation: 'Le sujet parle de +70 °C au sol et de bouffées d’air à 47 °C.' },
      { text: 'L’expédition sert aussi à préparer de futures bases sur la Lune.', explanation: 'C’est le troisième axe du sujet : inventer les futurs de l’exploration spatiale.' },
    ],
    bluffs: [
      { text: 'Le Namib est un désert récent, apparu il y a quelques milliers d’années.', explanation: 'Bluff ! On le considère comme l’un des plus vieux déserts du monde, plusieurs dizaines de millions d’années.' },
      { text: 'Une mission en solitaire de 121 jours n’a jamais été tentée.', explanation: 'Bluff ! Stéphane Lévin a déjà passé 121 jours seul dans la nuit polaire.' },
      { text: 'L’été austral dans le Namib va de juin à septembre.', explanation: 'Bluff ! L’été austral va de novembre à mars, c’est l’hiver dans l’hémisphère nord.' },
    ],
  },
]

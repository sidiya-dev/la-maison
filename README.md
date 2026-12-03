# La Maison

Défi CGI « All in sur l'expérience utilisateur », Nuit de l'Info 2026.

Site en ligne : https://casino.51-170-128-214.sslip.io

## Ce qu'on a fait

On est partis d'une remarque simple : dans un casino, le joueur perd parce qu'il ne voit pas les probabilités et qu'il ne connaît pas ses propres réflexes. On a voulu faire l'inverse, un casino qui montre ses cotes et qui aide le joueur à repérer quand on lui ment.

Le contenu des parties vient du sujet de notre projet principal ([PROJET PRINCIPAL]). On ne mise pas d'argent, seulement des jetons qu'on gagne en répondant juste.

## Pour tester rapidement

1. Onglet Le Croupier, cliquez sur Distribuer. Sur les trois cartes, une seule est fausse.
2. Posez une ou deux questions au croupier avant de choisir.
3. Choisissez la carte qui vous semble fausse, mettez des jetons et validez.
4. Jouez au moins 5 mains, puis ouvrez Le Miroir.
5. Essayez aussi Le Duel, où c'est vous qui devez tromper l'IA.

## Les jeux

**Le Croupier.** L'IA écrit trois affirmations sur le sujet, deux vraies et une fausse qu'elle invente. On mise sur celle qu'on pense fausse. À la fin, chaque carte est expliquée. La difficulté monte quand le joueur réussit : au début le mensonge est assez visible, ensuite il ne tient plus qu'à un chiffre ou une date.

Pour la mise, le jeu propose un montant calculé avec le critère de Kelly à partir de la certitude que le joueur indique. Si on n'est pas plus sûr que le hasard (une chance sur trois), il conseille de ne pas miser.

**L'interrogatoire.** Avant de miser, on a droit à trois questions au croupier. Sur les cartes vraies il répond normalement. Sur la carte fausse il défend son mensonge, mais on lui a demandé de laisser un indice comme en vrai : une source floue, un chiffre trop rond, une réponse à côté. Une petite jauge sous chaque carte montre s'il a l'air à l'aise ou pas. Après la révélation, on voit quel indice il avait laissé.

L'idée derrière : une IA peut se tromper ou inventer avec beaucoup d'assurance, et ça s'apprend de lui poser les bonnes questions.

**La Roulette.** Les cases n'ont pas toutes la même taille. Elles sont plus grandes pour les sujets que le joueur n'a pas encore vus ou sur lesquels il se trompe. Le bouton « Lever le voile » affiche le pourcentage de chaque case et pourquoi. C'est le principe d'un algorithme de recommandation, sauf qu'ici on voit comment il décide.

**Le Duel.** On écrit une vraie phrase et une fausse. L'IA reçoit les deux dans le désordre et doit trouver la fausse. Elle explique son choix et donne un conseil pour mieux la piéger la prochaine fois. Pour gagner, il faut bien connaître le sujet, sinon le mensonge se voit.

**Le Miroir.** Le jeu enregistre quelle carte on choisit, combien on mise, en combien de temps on décide et si on a posé des questions. Après 5 mains, on peut ouvrir un dossier qui décrit nos biais avec nos propres chiffres. Par exemple : « vous choisissez la carte 3 dans 67 % des mains », ou « vous misez plus après avoir perdu ». Les chiffres sont calculés par le code ; l'IA ne fait que les commenter, pour éviter qu'elle en invente.

## Par rapport à la grille du défi

- Pertinence : chaque partie fait réviser le sujet du projet et entraîne à vérifier une information.
- Intégration : [à compléter ce soir avec le lien vers le projet principal].
- Mécanique casino : bluff, roulette, jetons, mise, double ou rien, avec un but différent du vrai casino.
- IA : elle écrit les mensonges, répond aux questions, règle la roulette, joue contre le joueur et commente ses statistiques.
- Expérience : on a travaillé l'ambiance (table de jeu, cartes, jetons, roulette avec bille) et le site marche sur téléphone.
- Technique : voir plus bas.
- Démo : le site est en ligne à l'adresse du haut.

## Les petites références au thème

- Page 404 « Rien ne va plus » avec des dés à relancer (essayez n'importe quelle adresse qui n'existe pas).
- Code Konami (↑ ↑ ↓ ↓ ← → ← → B A) : 777 jetons, une fois par jour.
- Bruitages de jetons, de cartes et de roulette, générés dans le navigateur (on peut couper le son).
- Avatar en forme de jeton, différent selon le pseudo.
- Double ou rien après une main gagnée.
- Le croupier a des « tells », comme au poker.
- Le sabot de cartes mélange pendant que l'IA réfléchit.
- Tampons « Bluff » et « Accusée » au moment de la révélation.
- La banque vous fait crédit quand vous n'avez plus de jetons.
- Un message caché dans la console du navigateur.

## Accessibilité

Le thème du défi étant l'ergonomie et l'accessibilité, on a ajouté un mode contraste élevé, on respecte le réglage « réduire les animations » du système, tout se fait au clavier, et les cartes, jetons et graphiques ont des libellés pour les lecteurs d'écran. Les résultats sont annoncés, et aucune information ne passe seulement par la couleur.

## Technique

- Front : React, Vite, Framer Motion pour les animations. Les sons sont faits avec la Web Audio API, sans fichiers.
- Back : un petit serveur Node sans dépendance (`server/prod.js`) qui sert le site et une seule route, `POST /api/casino`.
- Toute la partie IA est dans `server/casino.js` : un prompt par action, une réponse en JSON qu'on vérifie (par exemple qu'il y a bien une seule carte fausse sur trois). Si l'API ne répond pas ou si la clé manque, le jeu continue avec du contenu écrit à la main dans `shared/content.js`.
- L'IA utilisée est Google Gemini (offre gratuite). La clé reste sur le serveur. On limite à 30 appels par minute et par IP, et la longueur des textes envoyés, pour éviter les abus.
- Déploiement : conteneur Docker sur un VPS, derrière nginx, en HTTPS. Détails dans `deploy/`.

Lancer en local :

```bash
npm install
cp .env.example .env   # mettre GEMINI_API_KEY (gratuite), sinon le jeu tourne hors-ligne
npm run dev
```

## Note

Le jeu n'utilise pas d'argent réel. Si les jeux d'argent posent problème à quelqu'un, Joueurs Info Service répond au 09 74 75 13 13.

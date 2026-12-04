# La Maison

Défi CGI « All in sur l'expérience utilisateur », Nuit de l'Info 2026.

Site en ligne : https://casino.51-170-128-214.sslip.io

![Accueil de La Maison](docs/screenshots/01-accueil.webp)

## Sommaire

1. [Ce qu'on a fait](#ce-quon-a-fait)
2. [Pour tester en 5 minutes](#pour-tester-en-5-minutes)
3. [Visite guidée en images](#visite-guidée-en-images)
   - [L'accueil](#laccueil)
   - [Le Croupier](#i-le-croupier)
   - [La Roulette](#ii-la-roulette)
   - [Le Duel](#iii-le-duel)
   - [Le Miroir](#iv-le-miroir)
   - [Accessibilité](#accessibilité)
   - [Les petites références](#les-petites-références-au-thème)
   - [Sur téléphone](#sur-téléphone)
4. [Par rapport à la grille du défi](#par-rapport-à-la-grille-du-défi)
5. [Technique](#technique)
6. [Lancer le projet](#lancer-le-projet)
7. [Note](#note)

## Ce qu'on a fait

On est partis d'une remarque simple : dans un casino, le joueur perd parce qu'il ne voit pas les probabilités et qu'il ne connaît pas ses propres réflexes. On a voulu faire l'inverse, un casino qui montre ses cotes et qui aide le joueur à repérer quand on lui ment.

Le contenu des parties vient du sujet de notre projet principal, [ORBIT](https://orbit.51-170-128-214.sslip.io) : l'assistance numérique de Stéphane Lévin, 121 jours seul dans le désert du Namib (chaleur, tempêtes, équipement, robots, vigilance). On ne mise pas d'argent, seulement des jetons qu'on gagne en répondant juste.

Il y a cinq tables, accessibles par les onglets I à V en haut de la page : Le Croupier, La Roulette, Le Duel, Le Miroir et Le Départ.

## Pour tester en 5 minutes

1. Onglet **Le Croupier**, cliquez sur **Distribuer**. Sur les trois cartes, une seule est fausse.
2. Posez une ou deux questions au croupier avant de choisir.
3. Choisissez la carte qui vous semble fausse, mettez des jetons et validez.
4. Jouez au moins 5 mains, puis ouvrez **Le Miroir**.
5. Essayez **La Roulette** et **Le Duel**, où c'est vous qui devez tromper l'IA.

## Visite guidée en images

Toutes les captures viennent du site en ligne, avec de vraies réponses de l'IA.

### L'accueil

![Accueil](docs/screenshots/01-accueil.webp)

C'est ce qu'on voit en arrivant. En haut : le nom du joueur (modifiable), son avatar en forme de jeton, son solde de jetons, et deux boutons pour couper le son et passer en contraste élevé. On commence avec 100 jetons. Le tapis vert, les cartes et la typographie sont là pour qu'on se sente à une vraie table, sans que ce soit chargé.

### I. Le Croupier

Le jeu principal. L'IA écrit trois affirmations sur le sujet, deux vraies et une fausse qu'elle invente. Il faut trouver la fausse.

![Une main distribuée](docs/screenshots/02-main.webp)

**La main.** Les trois cartes sortent du sabot avec une petite animation. Chaque carte est une affirmation. La difficulté monte quand le joueur réussit : au début le mensonge est assez visible, ensuite il ne tient plus qu'à un chiffre ou une date.

![L'interrogatoire du croupier](docs/screenshots/03-interrogatoire.webp)

**L'interrogatoire.** Avant de miser, on a droit à trois questions au croupier, sur la carte de son choix. Il y a des questions toutes faites (« Quelle est votre source ? », « Donnez-moi un chiffre », « Vous en êtes certain ? ») ou on peut écrire la sienne. Sur les cartes vraies il répond normalement. Sur la fausse, il défend son mensonge mais laisse un indice, comme un joueur de poker : une source floue, un chiffre trop rond, une réponse à côté. La jauge sous chaque carte montre s'il a l'air nerveux.

L'idée derrière : une IA peut inventer avec beaucoup d'assurance, et ça s'apprend de lui poser les bonnes questions.

![La mise](docs/screenshots/04-mise.webp)

**La mise.** On choisit la carte suspecte, on indique sa certitude avec le curseur, et on pose des jetons. Le jeu propose un montant calculé avec le critère de Kelly : si on n'est pas plus sûr que le hasard (une chance sur trois), il conseille de ne pas miser. C'est la partie « éducation » du casino : on apprend à miser en fonction de ce qu'on sait vraiment.

![La révélation](docs/screenshots/05-revelation.webp)

**La révélation.** Les cartes se retournent, un tampon « Bluff » marque la fausse. Chaque carte est expliquée, et on voit l'indice que le croupier avait laissé pendant l'interrogatoire. Après une main gagnée, on peut tenter le double ou rien.

### II. La Roulette

![La roue](docs/screenshots/06-roulette.webp)

**La roue.** Les cases n'ont pas toutes la même taille. Elles sont plus grandes pour les sujets que le joueur n'a pas encore vus ou sur lesquels il se trompe. La bille tombe sur un sujet, et la question qui suit porte dessus.

![Les cotes révélées](docs/screenshots/07-roulette-cotes.webp)

**Lever le voile.** Le bouton affiche le pourcentage de chaque case et la raison de ce poids. C'est le principe d'un algorithme de recommandation, sauf qu'ici on voit comment il décide. Un vrai casino cache ses cotes ; nous on les montre.

### III. Le Duel

Ici les rôles s'inversent : c'est le joueur qui bluffe.

![Écrire une vraie et une fausse phrase](docs/screenshots/08-duel-ecriture.webp)

**L'écriture.** On choisit un thème, on écrit une phrase vraie et une phrase fausse, et on mise. Pour gagner il faut bien connaître le sujet, sinon le mensonge se voit.

![L'IA réfléchit](docs/screenshots/09-duel-reflexion.webp)

**La réflexion.** L'IA reçoit les deux phrases dans le désordre. Pendant qu'elle réfléchit, on montre ce qu'elle est en train de faire au lieu d'un simple chargement.

![Le verdict du duel](docs/screenshots/10-duel-verdict.webp)

**Le verdict.** L'IA désigne la phrase qu'elle pense fausse et explique pourquoi. Si on l'a piégée, on gagne trois fois la mise. Dans tous les cas, elle donne un conseil pour mieux la tromper la prochaine fois.

### IV. Le Miroir

Le jeu enregistre pendant les parties quelle carte on choisit, combien on mise, en combien de temps on décide et si on a posé des questions.

![Le dossier scellé](docs/screenshots/11-miroir-scelle.webp)

**Le dossier scellé.** Il s'ouvre après 5 mains, pour avoir assez de données. On clique sur « Briser le sceau ».

![Le dossier de biais](docs/screenshots/12-miroir-dossier.webp)

**Le dossier.** Il décrit les biais du joueur avec ses propres chiffres, par exemple « vous choisissez la carte 3 dans 67 % des mains » ou « vous misez plus après avoir perdu ». Les chiffres sont calculés par le code ; l'IA ne fait que les commenter, pour éviter qu'elle en invente.

![Le graphique de calibrage](docs/screenshots/13-calibrage.webp)

**Le calibrage.** Le graphique compare la certitude annoncée à chaque mise avec le taux de bonnes réponses réel. Si la courbe est sous la diagonale, on est trop sûr de soi. C'est la même mesure que celle utilisée dans le dossier, pour que les deux disent la même chose.

### V. Le Départ

La table reliée à notre projet principal. Stéphane veut quitter le camp : le joueur reçoit son dossier (météo et tempête prévue, état du corps en entraînement, sac, batteries, réserves d'eau et de vivres, batterie du rover QrX16, heure de mission) et mise **GO**, **ATTENDRE** ou **NO-GO**.

- **En direct** : le premier dossier est la vraie situation dans [ORBIT](https://orbit.51-170-128-214.sslip.io), lue par son API publique (`/api/public/briefing`, lecture seule, sans donnée personnelle). Le verdict est celui d'ORBIT, et ses vérifications se retournent une à une. La santé de Stéphane reste privée : ORBIT ne la publie pas, la carte « Corps » l'indique.
- **Entraînement** : quand la situation réelle n'a pas changé, la maison tire un dossier au hasard et le juge avec les mêmes règles.
- **Lien direct** : https://casino.51-170-128-214.sslip.io/#depart ouvre cette table ; c'est le lien qu'utilise ORBIT.
- **Le Miroir** s'en sert : « vous dites GO dans 60 % des cas où il ne fallait pas partir », « ce que vous oubliez le plus : les batteries ».

C'est l'« aide à la décision » du sujet, transformée en entraînement : le casino apprend à lire un risque, ORBIT fournit le risque réel.

### Accessibilité

![Mode contraste élevé](docs/screenshots/14-contraste.webp)

Le thème du défi étant l'ergonomie et l'accessibilité, on a ajouté un mode contraste élevé (bouton en haut à droite). On respecte aussi le réglage « réduire les animations » du système, tout se fait au clavier, et les cartes, jetons et graphiques ont des libellés pour les lecteurs d'écran. Les résultats sont annoncés, et aucune information ne passe seulement par la couleur.

### Les petites références au thème

![Code Konami](docs/screenshots/15-konami.webp)

**Code Konami** (↑ ↑ ↓ ↓ ← → ← → B A) : 777 jetons, une fois par jour.

![Page 404](docs/screenshots/16-404.webp)

**Page 404 « Rien ne va plus »** avec des dés à relancer. Essayez n'importe quelle adresse qui n'existe pas.

Les autres :

- Bruitages de jetons, de cartes et de roulette, générés dans le navigateur (on peut couper le son).
- Avatar en forme de jeton, différent selon le pseudo.
- Double ou rien après une main gagnée.
- Le croupier a des « tells », comme au poker.
- Le sabot de cartes mélange pendant que l'IA réfléchit.
- Tampons « Bluff » et « Accusée » au moment de la révélation.
- La banque vous fait crédit quand vous n'avez plus de jetons.
- Un message caché dans la console du navigateur.

### Sur téléphone

<p>
  <img src="docs/screenshots/17-mobile-main.webp" alt="Une main sur téléphone" width="280">
  &nbsp;
  <img src="docs/screenshots/18-mobile-mise.webp" alt="La mise sur téléphone" width="280">
</p>

Tout le site marche sur téléphone : les cartes s'empilent, les boutons sont assez grands pour le doigt, et la barre de mise reste lisible.

## Par rapport à la grille du défi

| Critère | Ce qu'on propose |
| --- | --- |
| Pertinence | Chaque partie fait réviser le sujet du projet et entraîne à vérifier une information. |
| Intégration | Le contenu vient du sujet d'ORBIT, et la table V (Le Départ) joue sur la situation réelle de la mission, lue en direct dans [ORBIT](https://orbit.51-170-128-214.sslip.io). |
| Mécanique casino | Bluff, roulette, jetons, mise, double ou rien, avec un but différent du vrai casino. |
| IA | Elle écrit les mensonges, répond aux questions, règle la roulette, joue contre le joueur et commente ses statistiques. |
| Expérience | Ambiance de table de jeu (cartes, jetons, roulette avec bille), sons, animations, version mobile. |
| Technique | Voir plus bas. |
| Easter eggs | Voir [les petites références](#les-petites-références-au-thème). |
| Démo | Le site est en ligne à l'adresse du haut. |

## Technique

- **Front** : React, Vite, Framer Motion pour les animations. Les sons sont faits avec la Web Audio API, sans fichiers. La progression est gardée dans le navigateur (localStorage).
- **Back** : un petit serveur Node sans dépendance (`server/prod.js`) qui sert le site et une seule route, `POST /api/casino`.
- **IA** : tout est dans `server/casino.js`, avec un prompt par action et une réponse en JSON qu'on vérifie (par exemple qu'il y a bien une seule carte fausse sur trois). On utilise Google Gemini (offre gratuite) ; si un modèle est saturé, on passe au suivant. Si l'API ne répond pas ou si la clé manque, le jeu continue avec du contenu écrit à la main dans `shared/content.js`.
- **Sécurité** : la clé reste sur le serveur. On limite à 30 appels par minute et par IP, et la longueur des textes envoyés.
- **Déploiement** : conteneur Docker sur un VPS, derrière nginx, en HTTPS. Détails dans `deploy/`.

Organisation des fichiers :

```
src/            interface React (App.jsx, components/, lib/)
server/         serveur Node et logique IA
shared/         contenu du sujet et réponses hors-ligne
deploy/         config nginx et notes de déploiement
docs/screenshots/  les captures de ce README
```

## Lancer le projet

```bash
npm install
cp .env.example .env   # mettre GEMINI_API_KEY (gratuite), sinon le jeu tourne hors-ligne
npm run dev
```

Pour la version de production :

```bash
npm run build
node server/prod.js    # sert dist/ sur le port 8080
```

Ou avec Docker :

```bash
docker build -t la-maison .
docker run -p 8080:8080 --env-file .env la-maison
```

## Note

Le jeu n'utilise pas d'argent réel. Si les jeux d'argent posent problème à quelqu'un, Joueurs Info Service répond au 09 74 75 13 13.

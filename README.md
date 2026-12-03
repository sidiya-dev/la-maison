# 🎰 La Maison Gagne… Sauf Contre Toi

Défi CGI « All in sur l'expérience utilisateur » — Nuit de l'Info.

Le casino inversé : au lieu de cacher les probabilités, il apprend à les lire et à repérer la manipulation.

- **🃏 Le Croupier qui bluffe** : l'IA distribue 3 cartes (2 vraies, 1 bluff) sur le contenu du projet, avec un « tell ». Difficulté adaptée au joueur, explication pédagogique à chaque carte.
- **🎡 La Roulette Transparente** : l'IA dimensionne les cases selon vos lacunes. « Lever le voile » révèle les vraies cotes et le raisonnement.
- **🪙 Jetons de savoir + critère de Kelly** : la mise conseillée dépend de votre confiance ; le profil de calibrage compare confiance déclarée et réussite réelle.

- **🎭 L'interrogatoire** : 3 questions par main au croupier. L'IA ment sur la carte bluff mais laisse fuiter un indice réaliste ; une jauge de nervosité mesure ses esquives, et les indices sont révélés après la main.
- **🪞 Le Miroir de la Maison** : après 5 mains, l'IA lit vos vraies statistiques (position fétiche, poursuite des pertes, excès de confiance, précipitation) et rédige votre dossier de biais.
- **⚔️ Le Duel** : les rôles s'inversent. Vous écrivez une vérité et un bluff ; l'IA doit trouver le faux, explique son raisonnement et vous conseille pour mieux la piéger.

Bonus casino : 404 « Rien ne va plus » avec dés, code Konami (jackpot +777), sons synthétisés (désactivables avec 🔇), avatars jetons, mode Double ou rien, message console, mode contraste élevé.

## Lancer

```bash
npm install
cp .env.example .env   # mettre ANTHROPIC_API_KEY (optionnel : sans clé, mode hors-ligne)
npm run dev
```

Déploiement : `npx vercel` (ajouter `ANTHROPIC_API_KEY` dans les variables d'environnement Vercel).

## Brancher le sujet de la nuit

Tout le contenu est dans `shared/content.js` : remplacez `THEME` et `TOPICS` (libellé, contexte pour l'IA, faits et bluffs hors-ligne).

## Architecture

- `server/casino.js` : logique IA (Claude API) + repli hors-ligne, partagé entre le dev (middleware Vite) et la prod (`api/casino.js`, fonction Vercel). La clé ne quitte jamais le serveur.
- `src/components/` : `Dealer`, `Roulette`, `Profile`, `NotFound`.
- `src/lib/` : sons Web Audio, persistance localStorage, Kelly, avatars.

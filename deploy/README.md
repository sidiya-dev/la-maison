# Déploiement VPS

Site : https://casino.51-170-128-214.sslip.io

- Code : `~/la-maison` sur le VPS, image Docker `la-maison`, conteneur `la-maison` (réseau `portfilio_default`, port 8088 sur 127.0.0.1 uniquement).
- Proxy : `deploy/casino.conf` copié dans `portfilio-portfolio-1:/etc/nginx/dawaii/casino.conf`.
  ⚠️ Ce fichier est perdu si le conteneur du portfolio est recréé : l'ajouter au dépôt du portfolio pour le rendre permanent.

Mettre à jour :

```bash
git archive --format=tar HEAD | ssh -i <cle-ssh> <utilisateur>@<ip-du-vps> 'cd ~/la-maison && tar -xf - && sudo docker build -q -t la-maison . && sudo docker rm -f la-maison && sudo docker run -d --name la-maison --restart unless-stopped --env-file .env --memory 256m -p 127.0.0.1:8088:8080 --network portfilio_default la-maison'
```

Clé IA : `GEMINI_API_KEY=...` (gratuite sur https://aistudio.google.com/apikey) dans `~/la-maison/.env` sur le VPS, puis `sudo docker restart la-maison`.

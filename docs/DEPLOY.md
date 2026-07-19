# Guide de déploiement — TerritorIA

## Principes

- Le backend et le frontend sont conteneurisés (`Dockerfile` dans chaque dossier).
- En production, le frontend (nginx) sert la SPA et fait office de reverse-proxy `/api`
  vers le backend.
- PostgreSQL/PostGIS doit être persistant (volume ou base managée).

## 1. VPS / serveur (Docker Compose)

```bash
git clone <repo> && cd territoria
# Secrets de production
export SECRET_KEY="$(openssl rand -hex 32)"
export ANTHROPIC_API_KEY="sk-ant-..."
export AI_MODEL="claude-sonnet-4-6"
docker compose up -d --build
```

Placer un reverse-proxy TLS (Caddy / Nginx / Traefik) devant le service `frontend`
(port 80) pour exposer en HTTPS. Exemple Caddy :

```
territoria.example.dz {
  reverse_proxy localhost:8080
}
```

## 2. Plateformes managées

- **Base** : toute instance PostgreSQL **avec extension PostGIS** (Neon, Supabase,
  RDS, Cloud SQL…). Renseigner `DATABASE_URL`.
- **Backend** : déployer l'image `backend/` (Railway, Render, Fly.io, Cloud Run).
  Variables : `DATABASE_URL`, `SECRET_KEY`, `ANTHROPIC_API_KEY`, `AI_MODEL`.
- **Frontend** : build statique (`npm run build` → `dist/`) hébergeable sur Netlify,
  Vercel, Firebase Hosting, S3+CloudFront. Définir `VITE_API_URL` vers l'URL publique
  de l'API au moment du build.

## 3. Checklist de production

- [ ] `SECRET_KEY` aléatoire et secret (jamais commité).
- [ ] `SEED_ON_STARTUP=false` après le premier amorçage.
- [ ] Sauvegardes régulières de PostGIS.
- [ ] `CORS_ORIGINS` restreint au domaine du frontend.
- [ ] HTTPS obligatoire (proxy TLS).
- [ ] Volume persistant pour les rapports PDF (`REPORTS_DIR`).
- [ ] Surveillance de l'endpoint `/api/health`.

## 4. Mise à l'échelle nationale

La structure territoriale (Secteur → Zone → Îlot → Parcelle → Bâtiment) et le modèle
multi-secteurs permettent d'ajouter d'autres secteurs sauvegardés sans changement de
schéma : créer de nouveaux `Secteur` et importer leurs couches GIS / règlements.

# Déploiement en ligne sur Render (lien public)

Le fichier `render.yaml` (à la racine du dépôt) décrit toute l'infrastructure :
base **PostgreSQL/PostGIS**, **API** FastAPI et **frontend** React. En quelques
clics vous obtenez une URL publique `https://territoria-web.onrender.com`.

## Étapes

1. Poussez le dépôt sur GitHub (déjà fait sur la branche de travail).
2. Créez un compte gratuit sur https://render.com (connexion avec GitHub).
3. Dans Render : **New + → Blueprint**.
4. Sélectionnez ce dépôt `yakoubm715-ctrl/patrimia` et la branche.
5. Render lit `render.yaml` et propose 3 ressources :
   - `territoria-db` (PostgreSQL + PostGIS)
   - `territoria-api` (backend)
   - `territoria-web` (frontend)
6. Cliquez **Apply**. Le premier build prend ~5–10 min.
7. Ouvrez l'URL du service **`territoria-web`** → c'est votre lien public.

> Connexion démo : `public@territoria.dz` / `public123`
> (autres comptes dans le README).

## Activer l'IA Claude (optionnel)

Sans clé, la plateforme fonctionne avec le **moteur heuristique** intégré.
Pour activer le LLM :

1. Render → service **territoria-api** → **Environment**.
2. Renseignez `ANTHROPIC_API_KEY` = votre clé `sk-ant-…`.
3. **Save** (le service redéploie automatiquement).

## Après le premier déploiement

- La base est amorcée automatiquement (données Béjaïa) grâce à
  `SEED_ON_STARTUP=true`. Pour éviter un nouvel amorçage, passez cette
  variable à `false` sur `territoria-api` après le 1er démarrage.
- Sur le plan **gratuit**, le backend se met en veille après inactivité :
  la première requête après une pause peut prendre ~30 s (démarrage à froid).
  Les rapports PDF du plan gratuit sont éphémères (régénérés à la demande).

## Notes techniques

- `DATABASE_URL` est injecté automatiquement depuis la base Render ; le backend
  normalise l'URL (`postgres://` → `postgresql+psycopg2://`) et active l'extension
  PostGIS au démarrage.
- Le frontend reçoit l'hôte de l'API via `VITE_API_URL` (propriété `host` du
  service) ; `api.ts` ajoute le préfixe `https://`. CORS est ouvert côté API.

## Alternative : Railway

Railway fonctionne aussi (service Docker `territoria/backend`, build statique
`territoria/frontend`, plugin PostgreSQL avec image PostGIS). Renseignez
`DATABASE_URL`, `SECRET_KEY` et, au build du frontend, `VITE_API_URL` vers
l'URL publique de l'API.

# Guide d'installation — TerritorIA

## 1. Avec Docker (recommandé)

Prérequis : Docker + Docker Compose.

```bash
cd territoria
cp backend/.env.example backend/.env
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:8080 |
| API (Swagger) | http://localhost:8000/docs |
| PostgreSQL/PostGIS | localhost:5432 (territoria / territoria) |

Arrêt : `docker compose down` · Réinitialiser la base : `docker compose down -v`.

## 2. Sans Docker (développement)

### Base de données
Installer PostgreSQL 16 + PostGIS, puis :

```sql
CREATE DATABASE territoria;
CREATE USER territoria WITH PASSWORD 'territoria';
GRANT ALL PRIVILEGES ON DATABASE territoria TO territoria;
\c territoria
CREATE EXTENSION postgis;
```

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # ajuster DATABASE_URL si besoin
export DATABASE_URL="postgresql+psycopg2://territoria:territoria@localhost:5432/territoria"
uvicorn app.main:app --reload
```

Au démarrage, les tables sont créées et la base est amorcée (données Béjaïa).

### Frontend

```bash
cd frontend
npm install
npm run dev            # http://localhost:5173 (proxy /api -> :8000)
```

## 3. Import des cartes du PPSMVSS

Le format **GeoJSON** est importé nativement (Administration → Import couches GIS,
ou `POST /api/layers/import`).

Les autres formats sont convertis en GeoJSON (WGS84 / EPSG:4326) avec GDAL :

```bash
# Shapefile
ogr2ogr -f GeoJSON -t_srs EPSG:4326 zones.geojson zones.shp
# DXF / DWG (CAO)
ogr2ogr -f GeoJSON plan.geojson plan.dxf
# PDF géoréférencé -> raster -> vectorisation (selon le contenu)
gdal_translate plan.pdf plan.tif
```

Puis importer le `.geojson` obtenu. Les couches deviennent interactives sur la carte.

## 4. Variables d'environnement (backend)

| Variable | Rôle | Défaut |
|----------|------|--------|
| `DATABASE_URL` | Connexion PostGIS | postgres local docker |
| `SECRET_KEY` | Signature JWT — **à changer** | valeur de dev |
| `ANTHROPIC_API_KEY` | Active l'IA LLM | vide (mode heuristique) |
| `AI_MODEL` | Modèle Claude | claude-sonnet-4-6 |
| `AI_ENABLED` | Active l'analyse IA | true |
| `SEED_ON_STARTUP` | Amorçage de la base | true |

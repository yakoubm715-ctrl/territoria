# Intégrations & évolutions futures

TerritorIA est conçu comme une plateforme extensible. Les points d'extension ci-dessous
préparent l'intégration de **PatrimIA** et des données techniques futures.

## API REST

Toutes les ressources sont exposées sous `/api` (voir `/docs` pour le schéma OpenAPI
complet). Authentification JWT (`Authorization: Bearer <token>`).

Principales routes :

| Domaine | Endpoint |
|---------|----------|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Territorial | `GET /api/secteurs|zones|parcelles|batiments` |
| Carte (GeoJSON) | `GET /api/geo/zones|parcelles|batiments` |
| Demandes | `POST /api/demandes`, `POST /api/demandes/{id}/analyse` |
| Rapports | `POST /api/demandes/{id}/rapport` |
| Règlements (IA) | `GET|POST /api/reglements` |
| Couches GIS | `GET|POST /api/layers` |
| Dashboard | `GET /api/dashboard` |

## Intégration PatrimIA (diagnostic du bâti)

PatrimIA (application existante de diagnostic patrimonial) pourra être branchée via :

- `GET /api/batiments/{id}` — identité du bâtiment côté TerritorIA ;
- une future ressource `pathologies` rattachée à `batiments` (clé étrangère `batiment_id`).

### Modèle de données cible (futur)

```
batiments (1) ──< pathologies      # fissures, humidité, désordres
batiments (1) ──< thermographies   # campagnes IR
batiments (1) ──< scans_3d         # nuages de points / maillages
batiments (1) ──< diagnostics      # rapports de diagnostic structurés
```

Ces tables s'ajouteront sans modifier le schéma existant : il suffit de créer les
modèles SQLAlchemy correspondants et leurs routeurs, puis d'exposer un webhook
d'échange avec PatrimIA.

## Extension multi-secteurs (plateforme nationale)

Le champ `secteur_id` présent à chaque niveau permet de gérer plusieurs secteurs
sauvegardés dans la même instance. Pour ajouter un secteur : créer le `Secteur`,
importer ses couches GIS et ses règlements PPSMVSS — aucune migration nécessaire.

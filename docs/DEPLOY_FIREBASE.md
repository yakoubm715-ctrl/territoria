# Héberger TerritorIA sur Firebase Hosting (comme PatrimIA)

TerritorIA est une application **100 % statique** (React) : l'analyse IA tourne
côté navigateur, il n'y a **aucun serveur** à héberger. On peut donc la publier
sur **Firebase Hosting**, exactement comme PatrimIA, **sans plan payant**.

> Toutes ces commandes se lancent **sur votre PC** (dans un terminal / VS Code),
> car je n'ai pas accès à votre machine ni à votre compte Firebase.

---

## Étape 1 — Prérequis (une seule fois)
1. Installer **Node.js** : https://nodejs.org
2. Installer la **CLI Firebase** :
   ```bash
   npm install -g firebase-tools
   ```
3. Se connecter à Google :
   ```bash
   firebase login
   ```

## Étape 2 — Créer le projet Firebase (une seule fois)
1. Allez sur https://console.firebase.google.com → **Ajouter un projet**
2. Nommez-le par ex. **`territoria`** (Firebase lui donnera un identifiant du type
   `territoria-1a2b3`).
3. Dans le fichier **`.firebaserc`** de TerritorIA, remplacez
   `REPLACE_WITH_YOUR_FIREBASE_PROJECT_ID` par cet **identifiant exact**.
   *(Ou lancez `firebase use --add` et sélectionnez votre projet.)*

## Étape 3 — Compiler et déployer
Dans le dossier de l'application :
```bash
npm install          # installe les dépendances (1re fois)
npm run build        # génère le site statique dans dist/
firebase deploy      # publie sur Firebase Hosting
```
À la fin, Firebase affiche votre **URL publique** :
```
Hosting URL: https://territoria-1a2b3.web.app
```
🎉 Votre plateforme est en ligne sur Firebase, comme PatrimIA.

Pour **mettre à jour** plus tard : refaites simplement `npm run build && firebase deploy`.

---

## Étape 4 — Créer le dépôt GitHub dédié (TerritorIA à la racine)

Vous voulez TerritorIA dans **son propre dépôt** (pas dans un sous-dossier).
Voici comment, proprement.

### Fichiers qui composent l'application (à mettre à la racine du nouveau dépôt)
```
index.html
metadata.json
package.json
package-lock.json
tsconfig.json
vite.config.ts
firebase.json
.firebaserc
.gitignore
README.md
src/            (tout le dossier)
```
> **À NE PAS inclure** : `node_modules/`, `dist/`, et les anciens dossiers
> `frontend/`, `backend/`, `db/` (ce sont des vestiges d'une architecture
> abandonnée, inutiles ici).

### Procédure (dans un terminal)
```bash
# 1. Créez un dossier propre pour le nouveau dépôt
mkdir territoria-app && cd territoria-app

# 2. Copiez-y uniquement les fichiers de l'app (depuis le dossier territoria/ actuel)
#    Adaptez le chemin source à votre machine.
cp -r ../patrimia/territoria/{index.html,metadata.json,package.json,package-lock.json,tsconfig.json,vite.config.ts,firebase.json,.firebaserc,.gitignore,README.md,src} .

# 3. Initialisez git
git init
git add .
git commit -m "TerritorIA — version web Firebase (initiale)"
git branch -M main
```

### Créer le dépôt sur GitHub et pousser
1. Sur https://github.com → **New repository** → nom : `territoria` → **Create**.
2. Copiez les commandes affichées par GitHub, ou :
   ```bash
   git remote add origin https://github.com/VOTRE_COMPTE/territoria.git
   git push -u origin main
   ```

Vous avez maintenant :
- ✅ TerritorIA **hébergée sur Firebase** (`…web.app`), comme PatrimIA,
- ✅ dans **son propre dépôt GitHub**, à la racine.

---

## (Optionnel) Déploiement automatique via GitHub
Firebase peut redéployer à chaque `git push` :
```bash
firebase init hosting:github
```
Suivez l'assistant (il crée une GitHub Action qui build + deploy automatiquement).

---

## Récap des deux hébergements
| | PatrimIA | TerritorIA |
|---|---|---|
| Techno | Flutter | React (statique) |
| Hébergeur | Firebase Hosting | **Firebase Hosting** |
| Commande de build | `flutter build web` | `npm run build` |
| Déploiement | `firebase deploy` | `firebase deploy` |

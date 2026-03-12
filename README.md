# 🎬 YouTube AI Studio — Anouck Tournebize

Ton outil YouTube personnel propulsé par l'IA Claude.

## ⚡ Déploiement en 10 minutes (Vercel — gratuit)

### Étape 1 — GitHub

1. Va sur [github.com](https://github.com) → connecte-toi
2. Clique **"New repository"** (bouton vert en haut à droite)
3. Nomme-le : `youtube-ai-studio`
4. Laisse en **Public**
5. Clique **"Create repository"**
6. Sur la page qui s'affiche, clique **"uploading an existing file"**
7. **Glisse-dépose tout le contenu de ce dossier** (sauf `node_modules` si présent)
8. Clique **"Commit changes"**

### Étape 2 — Vercel

1. Va sur [vercel.com](https://vercel.com) → clique **"Sign up"** → connecte avec GitHub
2. Clique **"Add New Project"**
3. Tu vois ton repo `youtube-ai-studio` → clique **"Import"**
4. Framework preset : sélectionne **"Create React App"**
5. Clique **"Deploy"** → attends 2 minutes
6. Tu as ton URL ! Genre : `youtube-ai-studio.vercel.app`

### Étape 3 — Tes clés API (dans Vercel)

Pour que l'IA fonctionne sur ton app déployée :

1. Dans Vercel → ton projet → **Settings** → **Environment Variables**
2. Ajoute :
   - `REACT_APP_ANTHROPIC_KEY` = ta clé Anthropic
   - `REACT_APP_YOUTUBE_KEY` = ta clé YouTube
3. **Redeploy** le projet

> 💡 Tu peux aussi entrer tes clés directement dans l'interface Setup — elles sont stockées dans ton navigateur (localStorage).

## 🔒 Sécurité

- Ne commite **jamais** ton fichier `.env` ou `.env.local`
- Tes clés dans le `.gitignore` sont protégées
- Sur Vercel, les variables d'environnement sont chiffrées

## 📦 Structure du projet

```
youtube-ai-studio/
├── public/
│   └── index.html
├── src/
│   ├── App.jsx        ← l'outil complet
│   └── index.js
├── .env.example       ← modèle pour tes clés
├── .gitignore
├── package.json
└── README.md
```

## 🛠 Développement local (optionnel)

```bash
npm install
npm start
# → http://localhost:3000
```

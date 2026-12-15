# 🚀 Guide de Démarrage Rapide - Fagaaru Dashboard

## Vue d'ensemble

Dashboard web de monitoring pour le Ministère de la Santé du Sénégal avec:
- ✅ **Surveillance Épidémiologique**: Carte interactive, alertes, tendances
- ✅ **Analytics Population**: KPIs, stats régionales, graphiques signes vitaux
- ✅ **Gestion Contenu Préventif**: CRUD complet avec ciblage régional

---

## Installation et Démarrage

### 1. Backend (Terminal 1)

```bash
cd fagaaru-dashboard/backend

# Installer les dépendances
npm install

# Initialiser la base de données SQLite
npx prisma migrate dev --name init

# Générer les données mockées (20 alertes + 420 métriques + 5 fiches)
npm run db:seed

# Démarrer le serveur API (port 4000)
npm run dev
```

✅ **Backend ready**: http://localhost:4000

Test rapide:
```bash
# Dans un autre terminal
curl http://localhost:4000/health
# Réponse: {"status":"OK","message":"Fagaaru Dashboard API"}

curl http://localhost:4000/api/alerts
# Retourne la liste des alertes
```

---

### 2. Frontend (Terminal 2)

```bash
cd fagaaru-dashboard/frontend

# Installer les dépendances
npm install

# Démarrer le dashboard Next.js (port 3000)
npm run dev
```

✅ **Frontend ready**: http://localhost:3000

---

## Accès au Dashboard

Ouvrez votre navigateur: **http://localhost:3000**

### Pages disponibles:

1. **Page d'accueil** (`/`)
   - Vue d'ensemble du système
   - Liens vers les 3 modules

2. **Surveillance Épidémiologique** (`/surveillance`)
   - Carte Leaflet avec 14 régions du Sénégal
   - Panel des alertes actives (avec bouton "Résoudre")
   - Graphique tendances maladies (30 jours)

3. **Analytics Population** (`/analytics`)
   - 4 KPI cards: Température, Consultations, Appareils, Alertes
   - Tableau statistiques par région (14 régions)
   - Graphique 3 courbes: Température, BPM, SpO₂

4. **Gestion Contenu Préventif** (`/prevention`)
   - Liste des fiches de prévention (table)
   - Bouton "Nouveau Contenu"
   - Actions: ✏️ Éditer, 🗑️ Supprimer
   - Formulaire CRUD complet

---

## Données Mockées Générées

Le script `backend/prisma/seed.js` a créé:

### Alertes Épidémiques (20)
- Maladies: Paludisme (50%), Dengue (25%), Choléra (15%), COVID-19 (10%)
- Severités: Critical (10%), High (30%), Medium (40%), Low (20%)
- Régions: Les 14 régions du Sénégal

### Métriques Santé (420 = 14 régions × 30 jours)
- Température: 36.5-38.5°C
- Fréquence cardiaque: 65-95 BPM
- SpO₂: 94-99%
- Fever count, Active devices, Consultations

### Contenu Préventif (5 fiches)
- Paludisme (2 fiches)
- Dengue (1 fiche)
- Choléra (1 fiche)
- COVID-19 (1 fiche)

---

## Test du CRUD Prévention

### Créer un nouveau contenu:

1. Aller sur http://localhost:3000/prevention
2. Cliquer "Nouveau Contenu"
3. Remplir le formulaire:
   - Maladie: Paludisme
   - Titre: Test de prévention
   - Description: Ceci est un test
   - Symptômes: Fièvre, Frissons
   - Modes transmission: Piqûre de moustique
   - Conseils: Utiliser une moustiquaire
   - Priorité: Normale
   - Cocher 2-3 régions
   - Cocher "Publier ce contenu"
4. Cliquer "Enregistrer"

✅ Redirection vers la liste → nouveau contenu visible

### Modifier un contenu:

1. Cliquer sur ✏️ dans la table
2. Modifier le titre ou la description
3. Cliquer "Enregistrer"

✅ Modifications sauvegardées

### Supprimer un contenu:

1. Cliquer sur 🗑️
2. Confirmer la suppression

✅ Contenu supprimé de la liste

---

## API Endpoints Disponibles

### Alertes
```
GET    /api/alerts              → Liste toutes les alertes
GET    /api/alerts?status=active → Alertes actives uniquement
POST   /api/alerts/:id/resolve  → Marquer résolu
GET    /api/alerts/trends       → Données tendances (30j)
```

### Statistiques
```
GET    /api/stats/kpis          → KPIs principales
GET    /api/stats/regions       → Stats par région
GET    /api/stats/vitals        → Graphique vitaux (30j)
```

### Prévention (CRUD)
```
GET    /api/prevention          → Liste tous
GET    /api/prevention/:id      → Un contenu
POST   /api/prevention          → Créer
PUT    /api/prevention/:id      → Modifier
DELETE /api/prevention/:id      → Supprimer
```

---

## Outils de Développement

### Prisma Studio (Interface DB)

```bash
cd backend
npm run db:studio
```

Ouvre http://localhost:5555 → Interface pour voir/éditer la base SQLite

### Régénérer les données mockées

```bash
cd backend
npm run db:seed
```

Supprime et recrée toutes les données mockées.

---

## Structure Projet

```
fagaaru-dashboard/
├── backend/
│   ├── src/
│   │   ├── index.js          # Serveur Express
│   │   └── routes/           # API endpoints
│   ├── prisma/
│   │   ├── schema.prisma     # Schéma DB
│   │   └── seed.js           # Générateur données
│   └── package.json
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx          # Accueil
│   │   ├── surveillance/     # Module 1
│   │   ├── analytics/        # Module 2
│   │   └── prevention/       # Module 3 (CRUD)
│   ├── components/
│   │   ├── ui/               # shadcn/ui
│   │   └── Map.tsx           # Carte Leaflet
│   ├── lib/
│   │   └── api.ts            # Client API
│   └── package.json
│
└── README.md
```

---

## Technologies Utilisées

### Backend
- **Express.js** - Server Node.js
- **Prisma** - ORM TypeScript
- **SQLite** - Base de données (dev)
- **CORS** - Cross-origin requests

### Frontend
- **Next.js 14** - Framework React (App Router)
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - Components UI
- **Recharts** - Graphiques
- **Leaflet** - Cartes interactives
- **Lucide React** - Icons

---

## Prochaines Étapes (Production)

### Migration PostgreSQL

```bash
# 1. Modifier backend/.env
DATABASE_URL="postgresql://user:password@localhost:5432/fagaaru?schema=public"

# 2. Migrer
cd backend
npx prisma migrate dev
npm run db:seed
```

### Déploiement

**Backend**:
- Railway (gratuit)
- Render (gratuit)
- AWS / DigitalOcean

**Frontend**:
- Vercel (gratuit, recommandé)
- Netlify
- AWS Amplify

```bash
# Déployer sur Vercel
cd frontend
vercel --prod
```

---

## Troubleshooting

### Erreur: Port 4000 déjà utilisé

```bash
# Windows
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:4000 | xargs kill
```

### Erreur: Port 3000 déjà utilisé

```bash
# Changer le port dans frontend/package.json
"dev": "next dev -p 3001"
```

### Erreur: Cannot find module 'leaflet'

```bash
cd frontend
npm install leaflet react-leaflet @types/leaflet
```

### Base de données corrompue

```bash
cd backend
rm prisma/dev.db
npx prisma migrate dev --name init
npm run db:seed
```

---

## Support

Pour toute question:
1. Vérifier que le backend tourne sur port 4000
2. Vérifier que le frontend tourne sur port 3000
3. Vérifier les logs dans les 2 terminaux
4. Ouvrir la console navigateur (F12) pour voir les erreurs

---

## Résumé des Commandes

```bash
# Terminal 1 - Backend
cd fagaaru-dashboard/backend
npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev

# Terminal 2 - Frontend
cd fagaaru-dashboard/frontend
npm install
npm run dev

# Ouvrir navigateur
http://localhost:3000
```

✅ **Dashboard prêt à l'emploi!**

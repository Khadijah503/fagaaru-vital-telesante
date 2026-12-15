# Fagaaru Dashboard - Ministère de la Santé du Sénégal

Dashboard web de monitoring pour la surveillance épidémiologique, l'analyse de santé publique et la gestion du contenu préventif.

## Structure du Projet

```
fagaaru-dashboard/
├── backend/         # API Express.js + Prisma + SQLite
│   ├── src/
│   ├── prisma/
│   └── package.json
│
└── frontend/        # Dashboard Next.js + shadcn/ui
    ├── app/
    ├── components/
    └── package.json
```

## Installation

### Backend (API)

```bash
cd backend
npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev  # Port 4000
```

### Frontend (Dashboard)

```bash
cd frontend
npm install
npm run dev  # Port 3000
```

## Modules du Dashboard

1. **Surveillance Épidémiologique** (`/surveillance`)
   - Carte interactive des épidémies
   - Panel d'alertes actives
   - Graphiques de tendances

2. **Analytics Population** (`/analytics`)
   - KPIs principales
   - Tableau statistiques régionales
   - Graphiques signes vitaux

3. **Gestion Contenu Préventif** (`/prevention`)
   - CRUD fiches de prévention
   - Ciblage par région
   - Publication

## URLs

- **Backend API**: http://localhost:4000
- **Frontend Dashboard**: http://localhost:3000

## Données Mockées

Le backend génère automatiquement:
- 20 alertes épidémiques
- 420 métriques de santé (14 régions × 30 jours)
- 5 fiches de prévention

## Technologies

**Backend:**
- Express.js
- Prisma (ORM)
- SQLite (dev) / PostgreSQL (prod)

**Frontend:**
- Next.js 14 (App Router)
- shadcn/ui + Tailwind CSS
- Recharts (graphiques)
- Leaflet (cartes)

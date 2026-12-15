# Fagaaru Dashboard - Frontend

Dashboard Next.js pour le Ministère de la Santé du Sénégal.

## Installation

```bash
cd frontend
npm install
```

## Configuration

Créer un fichier `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

## Démarrage

```bash
npm run dev
```

Le dashboard s'ouvre sur **http://localhost:3000**

## Structure

```
frontend/
├── app/
│   ├── page.tsx                    # Page d'accueil
│   ├── surveillance/page.tsx       # Surveillance épidémiologique
│   ├── analytics/page.tsx          # Analytics population
│   ├── prevention/
│   │   ├── page.tsx                # Liste contenu préventif
│   │   └── [id]/page.tsx           # Edition contenu
│   ├── layout.tsx                  # Layout principal + navigation
│   └── globals.css                 # Styles globaux
├── components/
│   └── ui/                         # shadcn/ui components
│       ├── card.tsx
│       ├── button.tsx
│       ├── table.tsx
│       └── badge.tsx
├── lib/
│   ├── api.ts                      # Client API (fetch helpers)
│   └── utils.ts                    # Utilitaires (cn, etc.)
└── package.json
```

## Pages

### 1. Surveillance (`/surveillance`)
- Carte Leaflet avec markers des 14 régions du Sénégal
- Panel des alertes épidémiques actives
- Graphique tendances maladies (30 jours)

### 2. Analytics (`/analytics`)
- 4 KPI cards (température, consultations, appareils, alertes)
- Tableau statistiques par région
- Graphique signes vitaux (température, fréquence cardiaque, SpO₂)

### 3. Prévention (`/prevention`)
- Liste des fiches de prévention (table)
- Formulaire CRUD complet
- Actions: Créer, Éditer, Supprimer

## Technologies

- **Next.js 14** (App Router)
- **React 18**
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui** (components)
- **Recharts** (graphiques)
- **Leaflet** (cartes)

## Build Production

```bash
npm run build
npm start
```

## Déploiement

Le frontend peut être déployé sur:
- **Vercel** (recommandé, gratuit)
- **Netlify**
- **AWS Amplify**
- Tout hébergeur supportant Next.js

```bash
# Exemple Vercel
vercel --prod
```

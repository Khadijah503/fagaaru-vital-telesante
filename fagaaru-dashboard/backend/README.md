# Fagaaru Dashboard - Backend API

Backend Express.js pour le dashboard du Ministère de la Santé du Sénégal.

## Installation

```bash
cd backend
npm install
```

## Configuration de la base de données

```bash
# Initialiser Prisma et créer la base SQLite
npx prisma migrate dev --name init

# Générer les données mockées (alertes, métriques, contenu préventif)
npm run db:seed
```

## Démarrage

```bash
# Mode développement (avec hot-reload)
npm run dev

# Mode production
npm start
```

Le serveur démarre sur **http://localhost:4000**

## Endpoints API

### Alertes Épidémiques

- `GET /api/alerts` - Liste toutes les alertes
- `GET /api/alerts?status=active` - Alertes actives uniquement
- `POST /api/alerts/:id/resolve` - Marquer une alerte comme résolue
- `GET /api/alerts/trends?disease=malaria` - Données tendances

### Statistiques

- `GET /api/stats/kpis` - KPIs principales (température, consultations, appareils, alertes)
- `GET /api/stats/regions` - Tableau statistiques par région
- `GET /api/stats/vitals` - Graphique signes vitaux (30 derniers jours)

### Contenu Préventif (CRUD)

- `GET /api/prevention` - Liste tous les contenus
- `GET /api/prevention/:id` - Un contenu spécifique
- `POST /api/prevention` - Créer un contenu
- `PUT /api/prevention/:id` - Modifier un contenu
- `DELETE /api/prevention/:id` - Supprimer un contenu

### Health Check

- `GET /health` - Vérifier que l'API fonctionne

## Outils de développement

```bash
# Ouvrir l'interface Prisma Studio pour voir/éditer la DB
npm run db:studio

# Régénérer les données mockées
npm run db:seed
```

## Structure

```
backend/
├── prisma/
│   ├── schema.prisma    # Schéma base de données
│   ├── seed.js          # Générateur données mockées
│   └── dev.db           # Base SQLite (généré)
├── src/
│   ├── index.js         # Serveur Express
│   └── routes/
│       ├── alerts.js    # Routes alertes
│       ├── stats.js     # Routes statistiques
│       └── prevention.js # Routes contenu préventif
├── package.json
└── .env
```

## Données mockées générées

- **20 alertes épidémiques** (malaria, dengue, cholera, covid19)
- **420 métriques de santé** (14 régions × 30 jours)
- **5 fiches de prévention** (avec symptômes, transmission, conseils)

## Migration vers PostgreSQL (production)

Pour migrer de SQLite vers PostgreSQL:

1. Modifier `.env`:
```
DATABASE_URL="postgresql://user:password@localhost:5432/fagaaru?schema=public"
```

2. Migrer:
```bash
npx prisma migrate dev
npm run db:seed
```

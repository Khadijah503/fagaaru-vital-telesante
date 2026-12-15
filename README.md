# Fagaaru Vital : télésanté connectée pour les zones rurales

*Fagaaru* veut dire « prévention » en wolof. Dans les zones rurales du Sénégal, les structures de santé sont loin et le suivi médical est difficile. Fagaaru Vital associe un **bracelet connecté low-cost**, une **application mobile** et un **dashboard de santé publique** pour repérer tôt les signes d'alerte et orienter vers les soins.

Projet présenté au concours **POESAM (Orange)** et à la présélection du **Gov'athon 2025**.

## Ce que fait le projet

**Le bracelet** mesure la température, la saturation en oxygène (SpO2) et la fréquence cardiaque (capteurs MLX90614 et MAX30102) et les envoie en **Bluetooth** à l'application.

**L'application mobile** (Expo / React Native) :
- suivi des signes vitaux et détection des valeurs anormales : fièvre, hypoxie, tachycardie, tension élevée, avec un niveau Normal, Attention ou Critique ;
- pré-diagnostic par un assistant conversationnel (Google Gemini), à l'écrit ou à la voix ;
- carte des structures de santé proches (Healthsites.io) ;
- carnet de santé, téléconsultation et guides de prévention des épidémies, en image et en audio.

**Le backend** (Node.js, TypeScript) reçoit les mesures, les analyse et les stocke ; un simulateur génère des signes vitaux pour les démonstrations.

**Le dashboard** ([`fagaaru-dashboard/`](fagaaru-dashboard/)), pensé pour les autorités sanitaires : carte des alertes épidémiques, indicateurs par région, gestion des fiches de prévention (Next.js, Express, Prisma).

## Organisation

```
fagaaru-vital/
├── app/                  écrans de l'application (Expo Router)
├── components/ hooks/ services/ utils/   logique de l'app (Bluetooth, Gemini, épidémies)
├── backend/              API des signes vitaux (analyse, simulateur, base SQLite)
├── fagaaru-dashboard/    dashboard web de santé publique (Next.js + Express)
└── android/              build Android natif
```

## Lancer l'application

```bash
npm install
cp config/api.example.ts config/api.ts        # puis renseigner vos clés
echo "EXPO_PUBLIC_GEMINI_API_KEY=votre_cle" > .env
npm run android:build                         # première fois : build de développement
npm run android
```

Le backend se lance avec `cd backend && npm install && npm start`, le dashboard en suivant [`fagaaru-dashboard/README.md`](fagaaru-dashboard/README.md).

**Stack** : React Native, Expo, TypeScript, Bluetooth Low Energy, Google Gemini, Node.js, Express, Prisma, Next.js, IoT (capteurs MLX90614, MAX30102).

Projet porté par Khadidiatou Diome, en cours de développement.

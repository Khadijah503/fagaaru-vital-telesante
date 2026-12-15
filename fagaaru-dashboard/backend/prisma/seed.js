import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const REGIONS = [
  'Dakar', 'Thiès', 'Saint-Louis', 'Kaolack', 'Ziguinchor',
  'Diourbel', 'Louga', 'Tambacounda', 'Fatick', 'Kolda',
  'Matam', 'Kaffrine', 'Kédougou', 'Sédhiou'
];

const DISEASES = ['malaria', 'dengue', 'cholera', 'covid19'];
const SEVERITIES = ['low', 'medium', 'high', 'critical'];

// Helper: random entre min et max
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Helper: random float entre min et max
function randomFloat(min, max, decimals = 1) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

// Helper: random element from array
function randomElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

async function seedEpidemicAlerts() {
  console.log('🦠 Génération alertes épidémiques...');

  const alerts = [];
  for (let i = 0; i < 20; i++) {
    alerts.push({
      disease: randomElement(DISEASES),
      region: randomElement(REGIONS),
      caseCount: randomInt(50, 500),
      severity: randomElement(SEVERITIES),
      status: Math.random() > 0.7 ? 'resolved' : 'active',
      createdAt: new Date(Date.now() - randomInt(0, 30) * 24 * 60 * 60 * 1000)
    });
  }

  await prisma.epidemicAlert.createMany({ data: alerts });
  console.log(`✅ ${alerts.length} alertes créées`);
}

async function seedHealthMetrics() {
  console.log('📊 Génération métriques santé (30 jours × 14 régions)...');

  const metrics = [];
  const today = new Date();

  for (let day = 0; day < 30; day++) {
    const date = new Date(today);
    date.setDate(date.getDate() - day);

    for (const region of REGIONS) {
      metrics.push({
        date,
        region,
        avgTemperature: randomFloat(36.5, 38.5, 1),
        avgHeartRate: randomFloat(65, 95, 1),
        avgSpo2: randomFloat(94, 99, 1),
        feverCount: randomInt(0, 50),
        activeDevices: randomInt(20, 150),
        consultations: randomInt(30, 200)
      });
    }
  }

  await prisma.healthMetric.createMany({ data: metrics });
  console.log(`✅ ${metrics.length} métriques créées (${30 * 14})`);
}

async function seedPreventionContent() {
  console.log('📝 Génération contenu préventif...');

  const contents = [
    {
      disease: 'malaria',
      title: 'Prévention du Paludisme',
      description: 'Le paludisme est une maladie potentiellement mortelle transmise par les moustiques.',
      symptoms: JSON.stringify(['Fièvre', 'Frissons', 'Maux de tête', 'Nausées', 'Fatigue']),
      transmissionModes: JSON.stringify(['Piqûre de moustique infecté (Anophèle)']),
      preventionTips: JSON.stringify([
        'Dormir sous une moustiquaire imprégnée',
        'Utiliser des répulsifs anti-moustiques',
        'Éliminer les eaux stagnantes',
        'Porter des vêtements longs le soir'
      ]),
      imageUrl: 'https://via.placeholder.com/400x225/2ED8B6/ffffff?text=Paludisme',
      targetRegions: null,
      priority: 'high',
      published: true
    },
    {
      disease: 'dengue',
      title: 'Prévention de la Dengue',
      description: 'La dengue est une infection virale transmise par les moustiques Aedes.',
      symptoms: JSON.stringify(['Fièvre élevée', 'Douleurs musculaires', 'Douleurs articulaires', 'Éruption cutanée']),
      transmissionModes: JSON.stringify(['Piqûre de moustique Aedes']),
      preventionTips: JSON.stringify([
        'Éliminer les réservoirs d\'eau stagnante',
        'Utiliser des moustiquaires',
        'Porter des vêtements couvrants',
        'Consulter rapidement en cas de symptômes'
      ]),
      imageUrl: 'https://via.placeholder.com/400x225/FF6B6B/ffffff?text=Dengue',
      targetRegions: JSON.stringify(['Dakar', 'Thiès', 'Ziguinchor']),
      priority: 'high',
      published: true
    },
    {
      disease: 'cholera',
      title: 'Prévention du Choléra',
      description: 'Le choléra est une infection intestinale aiguë causée par une bactérie.',
      symptoms: JSON.stringify(['Diarrhée aqueuse sévère', 'Vomissements', 'Déshydratation rapide', 'Crampes musculaires']),
      transmissionModes: JSON.stringify(['Eau contaminée', 'Aliments contaminés', 'Contact avec matières fécales']),
      preventionTips: JSON.stringify([
        'Boire uniquement de l\'eau traitée ou bouillie',
        'Se laver les mains régulièrement au savon',
        'Consommer des aliments bien cuits',
        'Éviter les aliments crus ou de rue non hygiéniques'
      ]),
      imageUrl: 'https://via.placeholder.com/400x225/4ECDC4/ffffff?text=Cholera',
      targetRegions: JSON.stringify(['Kaolack', 'Tambacounda', 'Kolda']),
      priority: 'critical',
      published: true
    },
    {
      disease: 'covid19',
      title: 'Prévention COVID-19',
      description: 'La COVID-19 est une maladie respiratoire causée par le coronavirus SARS-CoV-2.',
      symptoms: JSON.stringify(['Fièvre', 'Toux sèche', 'Fatigue', 'Perte d\'odorat', 'Difficultés respiratoires']),
      transmissionModes: JSON.stringify(['Gouttelettes respiratoires', 'Contact avec surfaces contaminées', 'Transmission aérienne']),
      preventionTips: JSON.stringify([
        'Porter un masque dans les lieux publics',
        'Se laver les mains fréquemment',
        'Respecter la distanciation physique',
        'Se faire vacciner',
        'Aérer les espaces clos'
      ]),
      imageUrl: 'https://via.placeholder.com/400x225/51CF66/ffffff?text=COVID-19',
      targetRegions: null,
      priority: 'normal',
      published: true
    },
    {
      disease: 'malaria',
      title: 'Traitement rapide du Paludisme',
      description: 'Guide pour la prise en charge rapide des cas de paludisme.',
      symptoms: JSON.stringify(['Fièvre brutale', 'Transpiration excessive', 'Confusion']),
      transmissionModes: JSON.stringify(['Moustique Anophèle femelle']),
      preventionTips: JSON.stringify([
        'Consulter immédiatement en cas de fièvre',
        'Compléter le traitement antipaludique prescrit',
        'Continuer la prévention même après guérison'
      ]),
      imageUrl: null,
      targetRegions: JSON.stringify(['Tambacounda', 'Kédougou', 'Kolda']),
      priority: 'high',
      published: false
    }
  ];

  for (const content of contents) {
    await prisma.preventionContent.create({ data: content });
  }

  console.log(`✅ ${contents.length} fiches de prévention créées`);
}

async function seedEpidemicStats() {
  console.log('📊 Génération statistiques épidémiologiques...');

  const stats = [
    {
      disease: 'rift-valley-fever',
      totalCases: 85,
      activeCases: 12,
      recovered: 68,
      deaths: 5,
      severity: 'low',
      trend: 'stable',
      lastUpdated: new Date('2025-12-06'),
      regionalDistribution: JSON.stringify([
        { region: 'Dakar', cases: 28 },
        { region: 'Thiès', cases: 15 },
        { region: 'Fatick', cases: 22 },
        { region: 'Autres', cases: 20 }
      ])
    },
    {
      disease: 'covid-19',
      totalCases: 2847,
      activeCases: 156,
      recovered: 2615,
      deaths: 76,
      severity: 'moderate',
      trend: 'decreasing',
      lastUpdated: new Date('2025-12-06'),
      regionalDistribution: JSON.stringify([
        { region: 'Dakar', cases: 1520 },
        { region: 'Thiès', cases: 485 },
        { region: 'Saint-Louis', cases: 342 },
        { region: 'Autres', cases: 500 }
      ])
    },
    {
      disease: 'malaria',
      totalCases: 4532,
      activeCases: 892,
      recovered: 3512,
      deaths: 128,
      severity: 'high',
      trend: 'stable',
      lastUpdated: new Date('2025-12-06'),
      regionalDistribution: JSON.stringify([
        { region: 'Kolda', cases: 1245 },
        { region: 'Tambacounda', cases: 1087 },
        { region: 'Kédougou', cases: 956 },
        { region: 'Autres', cases: 1244 }
      ])
    },
    {
      disease: 'cholera',
      totalCases: 342,
      activeCases: 78,
      recovered: 248,
      deaths: 16,
      severity: 'moderate',
      trend: 'decreasing',
      lastUpdated: new Date('2025-12-06'),
      regionalDistribution: JSON.stringify([
        { region: 'Ziguinchor', cases: 125 },
        { region: 'Sédhiou', cases: 98 },
        { region: 'Kolda', cases: 76 },
        { region: 'Autres', cases: 43 }
      ])
    },
    {
      disease: 'ebola',
      totalCases: 3,
      activeCases: 1,
      recovered: 2,
      deaths: 0,
      severity: 'critical',
      trend: 'stable',
      lastUpdated: new Date('2025-12-06'),
      regionalDistribution: JSON.stringify([
        { region: 'Dakar', cases: 2 },
        { region: 'Thiès', cases: 1 },
        { region: 'Autres', cases: 0 }
      ])
    },
    {
      disease: 'influenza',
      totalCases: 1876,
      activeCases: 423,
      recovered: 1445,
      deaths: 8,
      severity: 'moderate',
      trend: 'increasing',
      lastUpdated: new Date('2025-12-06'),
      regionalDistribution: JSON.stringify([
        { region: 'Dakar', cases: 845 },
        { region: 'Thiès', cases: 412 },
        { region: 'Saint-Louis', cases: 298 },
        { region: 'Autres', cases: 321 }
      ])
    }
  ];

  for (const stat of stats) {
    await prisma.epidemicStats.create({ data: stat });
  }

  console.log(`✅ ${stats.length} statistiques épidémiologiques créées`);
}

async function main() {
  console.log('🌱 Démarrage du seed de la base de données...\n');

  // Nettoyer les données existantes
  await prisma.epidemicAlert.deleteMany();
  await prisma.healthMetric.deleteMany();
  await prisma.preventionContent.deleteMany();
  await prisma.epidemicStats.deleteMany();
  console.log('🧹 Base de données nettoyée\n');

  // Générer les données
  await seedEpidemicAlerts();
  await seedHealthMetrics();
  await seedPreventionContent();
  await seedEpidemicStats();

  console.log('\n✨ Seed terminé avec succès!');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

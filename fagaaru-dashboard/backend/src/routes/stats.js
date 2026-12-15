import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/stats/overview - Stats d'ensemble pour la page d'accueil
router.get('/overview', async (req, res) => {
  try {
    // Compter les alertes actives
    const activeAlertsCount = await prisma.epidemicAlert.count({
      where: { status: 'active' }
    });

    // Compter les métriques totales
    const metricsCount = await prisma.healthMetric.count();

    // Compter les contenus de prévention
    const preventionContentsCount = await prisma.preventionContent.count();

    const overview = {
      regionsCount: 14, // Statique (14 régions du Sénégal)
      metricsCount,
      activeAlertsCount,
      preventionContentsCount
    };

    res.json(overview);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/stats/kpis - KPIs principales
router.get('/kpis', async (req, res) => {
  try {
    // Calculer les KPIs à partir des données
    const latestMetrics = await prisma.healthMetric.findMany({
      orderBy: { date: 'desc' },
      take: 14 // 14 régions, prendre les plus récentes
    });

    const weekAgoMetrics = await prisma.healthMetric.findMany({
      where: {
        date: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      }
    });

    // Calculs
    const avgTemp = latestMetrics.reduce((acc, m) => acc + m.avgTemperature, 0) / latestMetrics.length;
    const totalConsultations = latestMetrics.reduce((acc, m) => acc + m.consultations, 0);
    const totalDevices = latestMetrics.reduce((acc, m) => acc + m.activeDevices, 0);
    const totalDevicesMax = 1247; // Mockée

    // Consultations semaine dernière
    const lastWeekConsultations = weekAgoMetrics.reduce((acc, m) => acc + m.consultations, 0);
    const consultationChange = lastWeekConsultations > 0
      ? ((totalConsultations - lastWeekConsultations) / lastWeekConsultations * 100).toFixed(1)
      : 0;

    // Alertes actives
    const activeAlerts = await prisma.epidemicAlert.count({
      where: { status: 'active' }
    });

    const kpis = {
      avgTemperature: avgTemp.toFixed(1),
      tempChange: '+0.3',
      consultations: totalConsultations,
      consultationChange: `${consultationChange > 0 ? '+' : ''}${consultationChange}%`,
      activeDevices: totalDevices,
      totalDevices: totalDevicesMax,
      activeAlerts
    };

    res.json(kpis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/stats/regions - Tableau statistiques régionales
router.get('/regions', async (req, res) => {
  try {
    // Dernières métriques par région
    const regions = [
      'Dakar', 'Thiès', 'Saint-Louis', 'Kaolack', 'Ziguinchor',
      'Diourbel', 'Louga', 'Tambacounda', 'Fatick', 'Kolda',
      'Matam', 'Kaffrine', 'Kédougou', 'Sédhiou'
    ];

    const stats = [];

    for (const region of regions) {
      const latestMetric = await prisma.healthMetric.findFirst({
        where: { region },
        orderBy: { date: 'desc' }
      });

      if (latestMetric) {
        stats.push({
          region,
          avgTemperature: latestMetric.avgTemperature.toFixed(1),
          avgHeartRate: Math.round(latestMetric.avgHeartRate),
          avgSpo2: Math.round(latestMetric.avgSpo2),
          consultations: latestMetric.consultations,
          activeDevices: latestMetric.activeDevices
        });
      }
    }

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/stats/vitals - Données graphique signes vitaux (30 jours)
router.get('/vitals', async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const metrics = await prisma.healthMetric.findMany({
      where: {
        date: { gte: thirtyDaysAgo }
      },
      orderBy: { date: 'asc' }
    });

    // Agréger par date (moyenne nationale)
    const vitals = {};
    metrics.forEach(metric => {
      const dateKey = metric.date.toISOString().split('T')[0];
      if (!vitals[dateKey]) {
        vitals[dateKey] = {
          date: dateKey,
          temperature: [],
          heartRate: [],
          spo2: []
        };
      }
      vitals[dateKey].temperature.push(metric.avgTemperature);
      vitals[dateKey].heartRate.push(metric.avgHeartRate);
      vitals[dateKey].spo2.push(metric.avgSpo2);
    });

    // Calculer moyennes
    const vitalsArray = Object.entries(vitals).map(([date, data]) => ({
      date,
      temperature: (data.temperature.reduce((a, b) => a + b, 0) / data.temperature.length).toFixed(1),
      heartRate: Math.round(data.heartRate.reduce((a, b) => a + b, 0) / data.heartRate.length),
      spo2: Math.round(data.spo2.reduce((a, b) => a + b, 0) / data.spo2.length)
    }));

    res.json(vitalsArray);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

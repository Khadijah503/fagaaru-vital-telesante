import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/alerts - Liste toutes les alertes
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;

    const alerts = await prisma.epidemicAlert.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' }
    });

    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/alerts/:id/resolve - Marquer une alerte comme résolue
router.post('/:id/resolve', async (req, res) => {
  try {
    const { id } = req.params;

    const alert = await prisma.epidemicAlert.update({
      where: { id },
      data: { status: 'resolved' }
    });

    res.json(alert);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/alerts/trends - Données tendances par maladie
router.get('/trends', async (req, res) => {
  try {
    const { disease } = req.query;

    // Récupérer métriques santé des 30 derniers jours
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const metrics = await prisma.healthMetric.findMany({
      where: {
        date: { gte: thirtyDaysAgo }
      },
      orderBy: { date: 'asc' }
    });

    // Agréger par date
    const trends = {};
    metrics.forEach(metric => {
      const dateKey = metric.date.toISOString().split('T')[0];
      if (!trends[dateKey]) {
        trends[dateKey] = {
          date: dateKey,
          malaria: 0,
          dengue: 0,
          cholera: 0,
          covid19: 0
        };
      }
      // Simulation: utiliser feverCount comme proxy pour les cas
      trends[dateKey].malaria += Math.floor(metric.feverCount * 0.5);
      trends[dateKey].dengue += Math.floor(metric.feverCount * 0.25);
      trends[dateKey].cholera += Math.floor(metric.feverCount * 0.15);
      trends[dateKey].covid19 += Math.floor(metric.feverCount * 0.1);
    });

    const trendsArray = Object.values(trends);
    res.json(trendsArray);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

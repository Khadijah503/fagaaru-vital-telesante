import { PrismaClient } from '@prisma/client';
import express from 'express';

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/epidemic-stats - Liste toutes les statistiques épidémiologiques
router.get('/', async (req, res) => {
    try {
        const stats = await prisma.epidemicStats.findMany({
            orderBy: { lastUpdated: 'desc' }
        });

        // Parser les JSON strings pour le frontend
        const parsed = stats.map(s => ({
            ...s,
            regionalDistribution: JSON.parse(s.regionalDistribution)
        }));

        res.json(parsed);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/epidemic-stats/:disease - Statistiques d'une maladie spécifique
router.get('/:disease', async (req, res) => {
    try {
        const { disease } = req.params;
        const stats = await prisma.epidemicStats.findUnique({
            where: { disease }
        });

        if (!stats) {
            return res.status(404).json({ error: 'Statistiques non trouvées pour cette maladie' });
        }

        // Parser le JSON string
        const parsed = {
            ...stats,
            regionalDistribution: JSON.parse(stats.regionalDistribution)
        };

        res.json(parsed);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/epidemic-stats - Créer des statistiques
router.post('/', async (req, res) => {
    try {
        const {
            disease,
            totalCases,
            activeCases,
            recovered,
            deaths,
            severity,
            trend,
            lastUpdated,
            regionalDistribution
        } = req.body;

        const stats = await prisma.epidemicStats.create({
            data: {
                disease,
                totalCases,
                activeCases,
                recovered,
                deaths,
                severity,
                trend,
                lastUpdated: new Date(lastUpdated),
                regionalDistribution: JSON.stringify(regionalDistribution || [])
            }
        });

        // Parser pour la réponse
        const parsed = {
            ...stats,
            regionalDistribution: JSON.parse(stats.regionalDistribution)
        };

        res.status(201).json(parsed);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT /api/epidemic-stats/:disease - Mettre à jour les statistiques
router.put('/:disease', async (req, res) => {
    try {
        const { disease } = req.params;
        const {
            totalCases,
            activeCases,
            recovered,
            deaths,
            severity,
            trend,
            lastUpdated,
            regionalDistribution
        } = req.body;

        const stats = await prisma.epidemicStats.update({
            where: { disease },
            data: {
                totalCases,
                activeCases,
                recovered,
                deaths,
                severity,
                trend,
                lastUpdated: new Date(lastUpdated),
                regionalDistribution: JSON.stringify(regionalDistribution || [])
            }
        });

        // Parser pour la réponse
        const parsed = {
            ...stats,
            regionalDistribution: JSON.parse(stats.regionalDistribution)
        };

        res.json(parsed);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/epidemic-stats/:disease - Supprimer des statistiques
router.delete('/:disease', async (req, res) => {
    try {
        const { disease } = req.params;

        await prisma.epidemicStats.delete({
            where: { disease }
        });

        res.json({ message: 'Statistiques supprimées avec succès' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;

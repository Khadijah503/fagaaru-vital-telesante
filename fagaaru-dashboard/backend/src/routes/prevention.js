import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/prevention - Liste tous les contenus
router.get('/', async (req, res) => {
  try {
    const contents = await prisma.preventionContent.findMany({
      orderBy: { createdAt: 'desc' }
    });

    // Parser les JSON strings pour le frontend
    const parsed = contents.map(c => ({
      ...c,
      symptoms: JSON.parse(c.symptoms),
      transmissionModes: JSON.parse(c.transmissionModes),
      preventionTips: JSON.parse(c.preventionTips),
      targetRegions: c.targetRegions ? JSON.parse(c.targetRegions) : null
    }));

    res.json(parsed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/prevention/:id - Un contenu
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const content = await prisma.preventionContent.findUnique({
      where: { id }
    });

    if (!content) {
      return res.status(404).json({ error: 'Contenu non trouvé' });
    }

    // Parser les JSON strings
    const parsed = {
      ...content,
      symptoms: JSON.parse(content.symptoms),
      transmissionModes: JSON.parse(content.transmissionModes),
      preventionTips: JSON.parse(content.preventionTips),
      targetRegions: content.targetRegions ? JSON.parse(content.targetRegions) : null
    };

    res.json(parsed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/prevention - Créer un contenu
router.post('/', async (req, res) => {
  try {
    const {
      disease,
      title,
      description,
      symptoms,
      transmissionModes,
      preventionTips,
      imageUrl,
      targetRegions,
      priority,
      published
    } = req.body;

    // Convertir arrays en JSON strings
    const content = await prisma.preventionContent.create({
      data: {
        disease,
        title,
        description,
        symptoms: JSON.stringify(symptoms || []),
        transmissionModes: JSON.stringify(transmissionModes || []),
        preventionTips: JSON.stringify(preventionTips || []),
        imageUrl,
        targetRegions: targetRegions ? JSON.stringify(targetRegions) : null,
        priority: priority || 'normal',
        published: published || false
      }
    });

    // Parser pour la réponse
    const parsed = {
      ...content,
      symptoms: JSON.parse(content.symptoms),
      transmissionModes: JSON.parse(content.transmissionModes),
      preventionTips: JSON.parse(content.preventionTips),
      targetRegions: content.targetRegions ? JSON.parse(content.targetRegions) : null
    };

    res.status(201).json(parsed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/prevention/:id - Modifier un contenu
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      disease,
      title,
      description,
      symptoms,
      transmissionModes,
      preventionTips,
      imageUrl,
      targetRegions,
      priority,
      published
    } = req.body;

    const content = await prisma.preventionContent.update({
      where: { id },
      data: {
        disease,
        title,
        description,
        symptoms: JSON.stringify(symptoms || []),
        transmissionModes: JSON.stringify(transmissionModes || []),
        preventionTips: JSON.stringify(preventionTips || []),
        imageUrl,
        targetRegions: targetRegions ? JSON.stringify(targetRegions) : null,
        priority,
        published
      }
    });

    // Parser pour la réponse
    const parsed = {
      ...content,
      symptoms: JSON.parse(content.symptoms),
      transmissionModes: JSON.parse(content.transmissionModes),
      preventionTips: JSON.parse(content.preventionTips),
      targetRegions: content.targetRegions ? JSON.parse(content.targetRegions) : null
    };

    res.json(parsed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/prevention/:id - Supprimer un contenu
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.preventionContent.delete({
      where: { id }
    });

    res.json({ message: 'Contenu supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

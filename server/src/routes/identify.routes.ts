import { Router } from 'express';
import { memoryImageUpload, saveImageBufferToDisk } from '../middleware/upload';
import {
  identifyPlantOrchestrated,
  diagnosePlantOrchestrated,
} from '../services/botanical/orchestrator';

const router = Router();

// Identificar planta por foto e/ou nome (Pl@ntNet + iNaturalist + GBIF + Perenual + Trefle + Gemini/OpenAI + Base Local)
router.post('/identify', memoryImageUpload.single('photo'), async (req, res) => {
  try {
    const organ = String(req.body?.organ || 'auto');
    const hintQuery = String(req.body?.query || req.body?.hint || '').trim();

    if (!req.file && !hintQuery) {
      res.status(400).json({ error: 'Envie uma foto da planta ou informe o nome para identificar.' });
      return;
    }

    let savedPhotoPath = '';
    if (req.file) {
      savedPhotoPath = saveImageBufferToDisk(req.file.buffer, req.file.mimetype, 'identify');
    }

    const result = await identifyPlantOrchestrated({
      imageBuffer: req.file?.buffer,
      mimeType: req.file?.mimetype,
      organ,
      hintQuery: hintQuery || undefined,
    });

    res.json({
      ...result,
      uploaded_photo_path: savedPhotoPath,
    });
  } catch (error) {
    res.status(422).json({
      error: (error as Error).message || 'Não foi possível identificar a planta.',
    });
  }
});

// Diagnosticar saúde, se está morrendo, doenças, pragas e adubo (foto + sintomas estruturados + IA + Pl@ntNet Diseases + Base Local)
router.post('/diagnose', memoryImageUpload.single('photo'), async (req, res) => {
  try {
    let symptomSlugs: string[] = [];
    if (Array.isArray(req.body?.symptoms)) {
      symptomSlugs = req.body.symptoms.map(String);
    } else if (typeof req.body?.symptoms === 'string' && req.body.symptoms.trim()) {
      try {
        const parsed = JSON.parse(req.body.symptoms);
        symptomSlugs = Array.isArray(parsed) ? parsed.map(String) : [req.body.symptoms];
      } catch {
        symptomSlugs = req.body.symptoms
          .split(',')
          .map((s: string) => s.trim())
          .filter(Boolean);
      }
    }

    const plantId = req.body?.plant_id ? Number(req.body.plant_id) : undefined;
    const speciesName = String(req.body?.species_name || '').trim();
    const notes = String(req.body?.notes || '').trim();

    if (!req.file && symptomSlugs.length === 0 && !notes) {
      res.status(400).json({
        error: 'Envie uma foto, selecione ao menos um sintoma ou descreva o problema da planta.',
      });
      return;
    }

    let savedPhotoPath = '';
    if (req.file) {
      savedPhotoPath = saveImageBufferToDisk(req.file.buffer, req.file.mimetype, 'diag');
    }

    const result = await diagnosePlantOrchestrated({
      imageBuffer: req.file?.buffer,
      mimeType: req.file?.mimetype,
      savedPhotoPath,
      symptomSlugs,
      plantId: Number.isInteger(plantId) ? plantId : undefined,
      speciesName: speciesName || undefined,
      notes: notes || undefined,
    });

    res.json({ diagnosis: result });
  } catch (error) {
    res.status(500).json({
      error: (error as Error).message || 'Erro ao realizar diagnóstico.',
    });
  }
});

export default router;

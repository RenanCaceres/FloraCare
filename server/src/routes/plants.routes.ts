import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/connection';
import { memoryImageUpload, saveImageBufferToDisk } from '../middleware/upload';
import {
  addDaysFromNow,
  hydrateUserPlant,
  listAllHydratedPlants,
  markPlantFertilized,
  markPlantWatered,
} from '../services/watering.service';
import { hydrateSpecies, getFertilizersForCategory } from '../services/botanical/localEngine.service';

const router = Router();

const createPlantSchema = z.object({
  nickname: z.string().trim().min(1, 'Dê um nome para sua planta').max(100),
  room_id: z.coerce.number().int().positive().nullable().optional(),
  species_id: z.coerce.number().int().positive().nullable().optional(),
  species_name: z.string().max(120).optional().default(''),
  scientific_name: z.string().max(120).optional().default(''),
  watering_interval_days: z.coerce.number().int().min(1).max(60).optional(),
  watered_today: z.union([z.boolean(), z.string()]).optional().default(true),
  fertilizing_interval_days: z.coerce.number().int().min(7).max(180).optional(),
  recommended_fertilizer_id: z.coerce.number().int().positive().nullable().optional(),
  health_status: z.enum(['saudavel', 'atencao', 'doente', 'critico']).optional().default('saudavel'),
  pot_size: z.enum(['pequeno', 'medio', 'grande']).optional().default('medio'),
  notes: z.string().max(1000).optional().default(''),
  custom_care_json: z.string().optional().default('{}'),
  performed_by: z.string().max(60).optional().default('Celular'),
});

const updatePlantSchema = z.object({
  nickname: z.string().trim().min(1).max(100).optional(),
  room_id: z.coerce.number().int().positive().nullable().optional(),
  species_id: z.coerce.number().int().positive().nullable().optional(),
  species_name: z.string().max(120).optional(),
  scientific_name: z.string().max(120).optional(),
  watering_interval_days: z.coerce.number().int().min(1).max(60).optional(),
  fertilizing_interval_days: z.coerce.number().int().min(7).max(180).optional(),
  recommended_fertilizer_id: z.coerce.number().int().positive().nullable().optional(),
  health_status: z.enum(['saudavel', 'atencao', 'doente', 'critico']).optional(),
  pot_size: z.enum(['pequeno', 'medio', 'grande']).optional(),
  notes: z.string().max(1000).optional(),
});

router.get('/', (req, res) => {
  const roomId = req.query.room_id ? Number(req.query.room_id) : undefined;
  const plants = listAllHydratedPlants(Number.isInteger(roomId) ? roomId : undefined);
  res.json({ plants });
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID de planta inválido' });
    return;
  }

  const db = getDb();
  const row = db
    .prepare(`
      SELECT
        up.*, r.name AS room_name, r.icon AS room_icon,
        s.common_name AS kb_common_name, s.scientific_name AS kb_scientific_name,
        s.category AS kb_category, s.image_url AS kb_image_url,
        f.name AS fert_name
      FROM user_plants up
      LEFT JOIN rooms r ON r.id = up.room_id
      LEFT JOIN species s ON s.id = up.species_id
      LEFT JOIN fertilizers f ON f.id = up.recommended_fertilizer_id
      WHERE up.id = ?
    `)
    .get(id) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ error: 'Planta não encontrada' });
    return;
  }

  const plant = hydrateUserPlant(row);

  let species = null;
  if (plant.species_id) {
    const spRow = db.prepare('SELECT * FROM species WHERE id = ?').get(plant.species_id) as
      | Record<string, unknown>
      | undefined;
    if (spRow) species = hydrateSpecies(spRow);
  }

  const recommendedFertilizers = getFertilizersForCategory(species?.category || plant.category);

  const history = db
    .prepare('SELECT * FROM watering_logs WHERE plant_id = ? ORDER BY performed_at DESC LIMIT 30')
    .all(id);

  const diagnoses = (
    db
      .prepare('SELECT * FROM diagnosis_records WHERE plant_id = ? ORDER BY created_at DESC LIMIT 10')
      .all(id) as Array<Record<string, unknown>>
  ).map((d) => ({
    id: Number(d.id),
    photo_path: String(d.photo_path || ''),
    health_status: String(d.health_status),
    is_dying: Boolean(d.is_dying),
    dying_probability: Number(d.dying_probability || 0),
    summary: String(d.summary || ''),
    detected_issues: JSON.parse(String(d.detected_diseases_json || '[]')),
    symptoms: JSON.parse(String(d.symptoms_json || '[]')),
    rescue_plan: JSON.parse(String(d.rescue_plan_json || '[]')),
    fertilizer_advice: String(d.fertilizer_advice || ''),
    sources_used: JSON.parse(String(d.sources_used_json || '[]')),
    created_at: String(d.created_at),
  }));

  res.json({
    plant,
    species,
    recommended_fertilizers: recommendedFertilizers,
    watering_history: history,
    diagnoses,
  });
});

router.post('/', memoryImageUpload.single('photo'), (req, res) => {
  const parsed = createPlantSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Dados inválidos', details: parsed.error.flatten().fieldErrors });
    return;
  }

  const db = getDb();
  const d = parsed.data;

  let speciesDefaults: {
    common_name: string;
    scientific_name: string;
    watering_interval_days: number;
    fertilizer_frequency_days: number;
    category: string;
  } | null = null;

  if (d.species_id) {
    const sp = db.prepare('SELECT * FROM species WHERE id = ?').get(d.species_id) as
      | Record<string, unknown>
      | undefined;
    if (sp) {
      speciesDefaults = {
        common_name: String(sp.common_name),
        scientific_name: String(sp.scientific_name),
        watering_interval_days: Number(sp.watering_interval_days || 4),
        fertilizer_frequency_days: Number(sp.fertilizer_frequency_days || 30),
        category: String(sp.category || 'folhagem'),
      };
    }
  }

  const wateringInterval = d.watering_interval_days ?? speciesDefaults?.watering_interval_days ?? 4;
  const fertInterval = d.fertilizing_interval_days ?? speciesDefaults?.fertilizer_frequency_days ?? 30;
  const wateredToday =
    d.watered_today === true || d.watered_today === 'true' || d.watered_today === '1';

  const nowIso = new Date().toISOString();
  const nextWateringAt = wateredToday ? addDaysFromNow(wateringInterval) : nowIso;
  const nextFertAt = addDaysFromNow(fertInterval);

  let photoPath = '';
  if (req.file) {
    photoPath = saveImageBufferToDisk(req.file.buffer, req.file.mimetype, 'plant');
  }

  // Pick default recommended fertilizer if not explicitly provided
  let recommendedFertId = d.recommended_fertilizer_id ?? null;
  if (!recommendedFertId) {
    const matches = getFertilizersForCategory(speciesDefaults?.category || 'folhagem');
    if (matches[0]) recommendedFertId = matches[0].id;
  }

  const info = db
    .prepare(`
      INSERT INTO user_plants (
        room_id, species_id, nickname, species_name, scientific_name, photo_path,
        watering_interval_days, last_watered_at, next_watering_at,
        fertilizing_interval_days, next_fertilizing_at, recommended_fertilizer_id,
        health_status, pot_size, notes, custom_care_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      d.room_id ?? null,
      d.species_id ?? null,
      d.nickname,
      d.species_name || speciesDefaults?.common_name || '',
      d.scientific_name || speciesDefaults?.scientific_name || '',
      photoPath,
      wateringInterval,
      wateredToday ? nowIso : null,
      nextWateringAt,
      fertInterval,
      nextFertAt,
      recommendedFertId,
      d.health_status,
      d.pot_size,
      d.notes,
      d.custom_care_json
    );

  const newId = Number(info.lastInsertRowid);
  if (wateredToday) {
    db.prepare(`
      INSERT INTO watering_logs (plant_id, action_type, performed_by, notes, performed_at)
      VALUES (?, 'water', ?, 'Rega inicial no cadastro', ?)
    `).run(newId, d.performed_by, nowIso);
  }

  const createdRow = db
    .prepare(`
      SELECT
        up.*, r.name AS room_name, r.icon AS room_icon,
        s.common_name AS kb_common_name, s.scientific_name AS kb_scientific_name,
        s.category AS kb_category, s.image_url AS kb_image_url,
        f.name AS fert_name
      FROM user_plants up
      LEFT JOIN rooms r ON r.id = up.room_id
      LEFT JOIN species s ON s.id = up.species_id
      LEFT JOIN fertilizers f ON f.id = up.recommended_fertilizer_id
      WHERE up.id = ?
    `)
    .get(newId) as Record<string, unknown>;

  res.status(201).json({ plant: hydrateUserPlant(createdRow) });
});

router.put('/:id', memoryImageUpload.single('photo'), (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID inválido' });
    return;
  }

  const parsed = updatePlantSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Dados inválidos', details: parsed.error.flatten().fieldErrors });
    return;
  }

  const db = getDb();
  const existing = db.prepare('SELECT * FROM user_plants WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Planta não encontrada' });
    return;
  }

  const d = parsed.data;
  const newInterval = d.watering_interval_days ?? Number(existing.watering_interval_days);
  let nextWateringAt = String(existing.next_watering_at);

  // Recalculate next_watering_at if interval changed and last_watered_at exists
  if (d.watering_interval_days && d.watering_interval_days !== Number(existing.watering_interval_days)) {
    const baseDate = existing.last_watered_at ? new Date(String(existing.last_watered_at)) : new Date();
    baseDate.setDate(baseDate.getDate() + newInterval);
    nextWateringAt = baseDate.toISOString();
  }

  let photoPath = String(existing.photo_path || '');
  if (req.file) {
    photoPath = saveImageBufferToDisk(req.file.buffer, req.file.mimetype, 'plant');
  }

  db.prepare(`
    UPDATE user_plants
    SET nickname = ?,
        room_id = ?,
        species_id = ?,
        species_name = ?,
        scientific_name = ?,
        photo_path = ?,
        watering_interval_days = ?,
        next_watering_at = ?,
        fertilizing_interval_days = ?,
        recommended_fertilizer_id = ?,
        health_status = ?,
        pot_size = ?,
        notes = ?,
        updated_at = datetime('now')
    WHERE id = ?
  `).run(
    d.nickname ?? existing.nickname,
    d.room_id !== undefined ? d.room_id : existing.room_id,
    d.species_id !== undefined ? d.species_id : existing.species_id,
    d.species_name ?? existing.species_name,
    d.scientific_name ?? existing.scientific_name,
    photoPath,
    newInterval,
    nextWateringAt,
    d.fertilizing_interval_days ?? existing.fertilizing_interval_days,
    d.recommended_fertilizer_id !== undefined
      ? d.recommended_fertilizer_id
      : existing.recommended_fertilizer_id,
    d.health_status ?? existing.health_status,
    d.pot_size ?? existing.pot_size,
    d.notes ?? existing.notes,
    id
  );

  const updated = db
    .prepare(`
      SELECT
        up.*, r.name AS room_name, r.icon AS room_icon,
        s.common_name AS kb_common_name, s.scientific_name AS kb_scientific_name,
        s.category AS kb_category, s.image_url AS kb_image_url,
        f.name AS fert_name
      FROM user_plants up
      LEFT JOIN rooms r ON r.id = up.room_id
      LEFT JOIN species s ON s.id = up.species_id
      LEFT JOIN fertilizers f ON f.id = up.recommended_fertilizer_id
      WHERE up.id = ?
    `)
    .get(id) as Record<string, unknown>;

  res.json({ plant: hydrateUserPlant(updated) });
});

// Check de rega! Reinicia a contagem de X em X dias e sincroniza para ambos celulares
router.post('/:id/water', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID inválido' });
    return;
  }

  const performedBy = String(req.body?.performed_by || req.headers['x-device-name'] || 'Celular').slice(0, 60);
  const notes = String(req.body?.notes || '').slice(0, 300);

  const updated = markPlantWatered(id, performedBy, notes);
  if (!updated) {
    res.status(404).json({ error: 'Planta não encontrada' });
    return;
  }

  res.json({
    message: `Rega confirmada! Próxima rega em ${updated.watering_interval_days} dias.`,
    plant: updated,
  });
});

// Check de adubação!
router.post('/:id/fertilize', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID inválido' });
    return;
  }

  const performedBy = String(req.body?.performed_by || req.headers['x-device-name'] || 'Celular').slice(0, 60);
  const notes = String(req.body?.notes || '').slice(0, 300);

  const updated = markPlantFertilized(id, performedBy, notes);
  if (!updated) {
    res.status(404).json({ error: 'Planta não encontrada' });
    return;
  }

  res.json({
    message: `Adubação registrada! Próxima em ${updated.fertilizing_interval_days} dias.`,
    plant: updated,
  });
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID inválido' });
    return;
  }
  const db = getDb();
  const info = db.prepare('DELETE FROM user_plants WHERE id = ?').run(id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Planta não encontrada' });
    return;
  }
  res.json({ deleted: true });
});

export default router;

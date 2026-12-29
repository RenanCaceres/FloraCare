import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/connection';
import { listAllHydratedPlants } from '../services/watering.service';

const router = Router();

const roomSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome do cômodo').max(80),
  icon: z.string().trim().max(40).optional().default('home'),
  light_level: z.enum(['sol_pleno', 'meia_sombra', 'luz_indireta', 'sombra']).optional().default('luz_indireta'),
  humidity_level: z.enum(['baixa', 'media', 'alta']).optional().default('media'),
  description: z.string().max(400).optional().default(''),
});

router.get('/', (_req, res) => {
  const db = getDb();
  const rooms = db.prepare('SELECT * FROM rooms ORDER BY name ASC').all() as Array<Record<string, unknown>>;
  const allPlants = listAllHydratedPlants();

  const enriched = rooms.map((room) => {
    const id = Number(room.id);
    const roomPlants = allPlants.filter((p) => p.room_id === id);
    const dueCount = roomPlants.filter((p) => p.watering_state.needs_watering).length;
    const sickCount = roomPlants.filter((p) => p.health_status === 'doente' || p.health_status === 'critico').length;
    return {
      id,
      name: String(room.name),
      icon: String(room.icon || 'home'),
      light_level: String(room.light_level || 'luz_indireta'),
      humidity_level: String(room.humidity_level || 'media'),
      description: String(room.description || ''),
      plant_count: roomPlants.length,
      due_watering_count: dueCount,
      health_alert_count: sickCount,
      created_at: String(room.created_at || ''),
    };
  });

  res.json({ rooms: enriched });
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID de cômodo inválido' });
    return;
  }

  const db = getDb();
  const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!room) {
    res.status(404).json({ error: 'Cômodo não encontrado' });
    return;
  }

  const plants = listAllHydratedPlants(id);
  res.json({
    room: {
      id: Number(room.id),
      name: String(room.name),
      icon: String(room.icon || 'home'),
      light_level: String(room.light_level || 'luz_indireta'),
      humidity_level: String(room.humidity_level || 'media'),
      description: String(room.description || ''),
      plant_count: plants.length,
      due_watering_count: plants.filter((p) => p.watering_state.needs_watering).length,
    },
    plants,
  });
});

router.post('/', (req, res) => {
  const parsed = roomSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Dados inválidos', details: parsed.error.flatten().fieldErrors });
    return;
  }

  const db = getDb();
  const d = parsed.data;
  const info = db
    .prepare(`
      INSERT INTO rooms (name, icon, light_level, humidity_level, description)
      VALUES (?, ?, ?, ?, ?)
    `)
    .run(d.name, d.icon, d.light_level, d.humidity_level, d.description);

  const created = db.prepare('SELECT * FROM rooms WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ room: created });
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID de cômodo inválido' });
    return;
  }

  const parsed = roomSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Dados inválidos', details: parsed.error.flatten().fieldErrors });
    return;
  }

  const db = getDb();
  const existing = db.prepare('SELECT * FROM rooms WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Cômodo não encontrado' });
    return;
  }

  const d = parsed.data;
  db.prepare(`
    UPDATE rooms
    SET name = ?, icon = ?, light_level = ?, humidity_level = ?, description = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    d.name ?? existing.name,
    d.icon ?? existing.icon,
    d.light_level ?? existing.light_level,
    d.humidity_level ?? existing.humidity_level,
    d.description ?? existing.description,
    id
  );

  const updated = db.prepare('SELECT * FROM rooms WHERE id = ?').get(id);
  res.json({ room: updated });
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID de cômodo inválido' });
    return;
  }

  const db = getDb();
  const result = db.prepare('DELETE FROM rooms WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Cômodo não encontrado' });
    return;
  }
  res.json({ deleted: true });
});

export default router;

import { Router } from 'express';
import { getDb } from '../db/connection';
import {
  hydrateSpecies,
  hydrateDisease,
  hydrateFertilizer,
  diagnoseSymptomsLocally,
} from '../services/botanical/localEngine.service';

const router = Router();

router.get('/species', (req, res) => {
  const db = getDb();
  const q = String(req.query.q || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim().toLowerCase();

  let rows = db.prepare('SELECT * FROM species ORDER BY common_name ASC').all() as Array<
    Record<string, unknown>
  >;

  let list = rows.map(hydrateSpecies);
  if (category && category !== 'todas') {
    list = list.filter((s) => s.category.toLowerCase() === category);
  }
  if (q) {
    const norm = (s: string) =>
      s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
    const nq = norm(q);
    list = list.filter(
      (s) =>
        norm(s.common_name).includes(nq) ||
        norm(s.scientific_name).includes(nq) ||
        s.other_names.some((o) => norm(o).includes(nq)) ||
        norm(s.family).includes(nq)
    );
  }

  res.json({ species: list });
});

router.get('/species/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID inválido' });
    return;
  }
  const db = getDb();
  const row = db.prepare('SELECT * FROM species WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!row) {
    res.status(404).json({ error: 'Espécie não encontrada' });
    return;
  }
  res.json({ species: hydrateSpecies(row) });
});

router.get('/diseases', (req, res) => {
  const db = getDb();
  const q = String(req.query.q || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim().toLowerCase();

  const rows = db
    .prepare('SELECT * FROM diseases_pests ORDER BY is_dying_risk DESC, name ASC')
    .all() as Array<Record<string, unknown>>;

  let list = rows.map(hydrateDisease);
  if (category && category !== 'todas') {
    list = list.filter((d) => d.category.toLowerCase() === category);
  }
  if (q) {
    const norm = (s: string) =>
      s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
    const nq = norm(q);
    list = list.filter(
      (d) =>
        norm(d.name).includes(nq) ||
        norm(d.description).includes(nq) ||
        d.visual_signs.some((v) => norm(v).includes(nq))
    );
  }

  res.json({ diseases: list });
});

router.get('/symptoms', (_req, res) => {
  const db = getDb();
  const symptoms = db.prepare('SELECT * FROM symptoms ORDER BY plant_part ASC, label ASC').all();
  res.json({ symptoms });
});

router.post('/diagnose-symptoms', (req, res) => {
  const symptoms = Array.isArray(req.body?.symptoms) ? req.body.symptoms.map(String) : [];
  const diagnosis = diagnoseSymptomsLocally(symptoms);
  res.json({ diagnosis });
});

router.get('/fertilizers', (req, res) => {
  const db = getDb();
  const type = String(req.query.type || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim().toLowerCase();

  const rows = db.prepare('SELECT * FROM fertilizers ORDER BY name ASC').all() as Array<
    Record<string, unknown>
  >;

  let list = rows.map(hydrateFertilizer);
  if (type && type !== 'todos') {
    list = list.filter((f) => f.type.toLowerCase() === type);
  }
  if (category && category !== 'todas') {
    list = list.filter((f) => f.target_categories.map((c) => c.toLowerCase()).includes(category));
  }

  res.json({ fertilizers: list });
});

export default router;

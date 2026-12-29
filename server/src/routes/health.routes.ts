import { Router } from 'express';
import { getDb } from '../db/connection';
import { getActiveProviders, env } from '../config/env';

const router = Router();

router.get('/', (_req, res) => {
  const db = getDb();
  const stats = {
    species: (db.prepare('SELECT COUNT(*) as c FROM species').get() as { c: number }).c,
    diseases: (db.prepare('SELECT COUNT(*) as c FROM diseases_pests').get() as { c: number }).c,
    symptoms: (db.prepare('SELECT COUNT(*) as c FROM symptoms').get() as { c: number }).c,
    fertilizers: (db.prepare('SELECT COUNT(*) as c FROM fertilizers').get() as { c: number }).c,
    rooms: (db.prepare('SELECT COUNT(*) as c FROM rooms').get() as { c: number }).c,
    user_plants: (db.prepare('SELECT COUNT(*) as c FROM user_plants').get() as { c: number }).c,
    devices: (db.prepare('SELECT COUNT(*) as c FROM devices').get() as { c: number }).c,
  };

  res.json({
    status: 'ok',
    service: 'FloraCare Home Server',
    timezone: env.TZ,
    server_time: new Date().toISOString(),
    providers: getActiveProviders(),
    stats,
  });
});

export default router;

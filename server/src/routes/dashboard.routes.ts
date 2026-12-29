import { Router } from 'express';
import { getDb } from '../db/connection';
import { listAllHydratedPlants } from '../services/watering.service';

const router = Router();

router.get('/', (_req, res) => {
  const db = getDb();
  const plants = listAllHydratedPlants();
  const rooms = db.prepare('SELECT * FROM rooms ORDER BY name ASC').all() as Array<Record<string, unknown>>;

  const overdue = plants.filter((p) => p.watering_state.status === 'overdue');
  const dueToday = plants.filter((p) => p.watering_state.status === 'due_today');
  const tomorrow = plants.filter((p) => p.watering_state.status === 'tomorrow');
  const upcoming = plants.filter((p) => p.watering_state.status === 'ok');

  const needsFertilizer = plants.filter((p) => p.fertilizing_state.needs_fertilizing);
  const healthAlerts = plants.filter(
    (p) => p.health_status === 'critico' || p.health_status === 'doente' || p.health_status === 'atencao'
  );

  const recentWaterings = db
    .prepare(`
      SELECT wl.*, up.nickname AS plant_name, r.name AS room_name
      FROM watering_logs wl
      JOIN user_plants up ON up.id = wl.plant_id
      LEFT JOIN rooms r ON r.id = up.room_id
      ORDER BY wl.performed_at DESC
      LIMIT 10
    `)
    .all();

  const devicesCount = (db.prepare('SELECT COUNT(*) as c FROM devices').get() as { c: number }).c;

  res.json({
    summary: {
      total_plants: plants.length,
      total_rooms: rooms.length,
      overdue_count: overdue.length,
      due_today_count: dueToday.length,
      urgent_watering_count: overdue.length + dueToday.length,
      fertilizer_due_count: needsFertilizer.length,
      health_alert_count: healthAlerts.length,
      connected_devices: devicesCount,
    },
    queues: {
      overdue,
      due_today: dueToday,
      tomorrow,
      upcoming,
    },
    health_alerts: healthAlerts,
    recent_activity: recentWaterings,
  });
});

export default router;

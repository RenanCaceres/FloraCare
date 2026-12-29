import { getDb } from '../db/connection';

export type WateringUrgency = 'overdue' | 'due_today' | 'tomorrow' | 'ok';

export interface WateringState {
  status: WateringUrgency;
  needs_watering: boolean;
  days_remaining: number; // negative if overdue, 0 if today, positive if future
  label: string;
  progress_ratio: number; // 0 (just watered) -> 1 (due or overdue)
}

function toLocalDateMidnight(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function addDaysFromNow(days: number): string {
  const safeDays = Math.max(1, Math.round(days));
  const d = new Date();
  d.setDate(d.getDate() + safeDays);
  return d.toISOString();
}

export function computeWateringState(
  nextWateringAt: string,
  intervalDays: number
): WateringState {
  const now = new Date();
  const target = new Date(nextWateringAt);
  const msPerDay = 24 * 60 * 60 * 1000;
  const daysRemaining = Math.round(
    (toLocalDateMidnight(target) - toLocalDateMidnight(now)) / msPerDay
  );

  const safeInterval = Math.max(1, intervalDays || 4);
  const elapsed = safeInterval - daysRemaining;
  const progressRatio = Math.max(0, Math.min(1, elapsed / safeInterval));

  if (daysRemaining < 0) {
    const overdueDays = Math.abs(daysRemaining);
    return {
      status: 'overdue',
      needs_watering: true,
      days_remaining: daysRemaining,
      label: overdueDays === 1 ? 'Atrasada 1 dia' : `Atrasada ${overdueDays} dias`,
      progress_ratio: 1,
    };
  }

  if (daysRemaining === 0) {
    return {
      status: 'due_today',
      needs_watering: true,
      days_remaining: 0,
      label: 'Regar hoje!',
      progress_ratio: 1,
    };
  }

  if (daysRemaining === 1) {
    return {
      status: 'tomorrow',
      needs_watering: false,
      days_remaining: 1,
      label: 'Regar amanhã',
      progress_ratio: progressRatio,
    };
  }

  return {
    status: 'ok',
    needs_watering: false,
    days_remaining: daysRemaining,
    label: `Em ${daysRemaining} dias`,
    progress_ratio: progressRatio,
  };
}

export function computeFertilizingState(nextFertilizingAt: string | null) {
  if (!nextFertilizingAt) {
    return {
      needs_fertilizing: false,
      days_remaining: null as number | null,
      label: 'Sem agendamento',
    };
  }
  const now = new Date();
  const target = new Date(nextFertilizingAt);
  const msPerDay = 24 * 60 * 60 * 1000;
  const daysRemaining = Math.round(
    (toLocalDateMidnight(target) - toLocalDateMidnight(now)) / msPerDay
  );

  if (daysRemaining <= 0) {
    return {
      needs_fertilizing: true,
      days_remaining: daysRemaining,
      label: daysRemaining === 0 ? 'Adubar hoje' : `Adubação atrasada ${Math.abs(daysRemaining)}d`,
    };
  }
  return {
    needs_fertilizing: false,
    days_remaining: daysRemaining,
    label: `Adubar em ${daysRemaining} dias`,
  };
}

export function hydrateUserPlant(row: Record<string, unknown>) {
  const intervalDays = Number(row.watering_interval_days || 4);
  const nextWateringAt = String(row.next_watering_at || new Date().toISOString());
  const nextFertAt = row.next_fertilizing_at ? String(row.next_fertilizing_at) : null;

  let customCare: Record<string, unknown> = {};
  try {
    if (typeof row.custom_care_json === 'string' && row.custom_care_json) {
      customCare = JSON.parse(row.custom_care_json);
    }
  } catch {
    customCare = {};
  }

  return {
    id: Number(row.id),
    room_id: row.room_id ? Number(row.room_id) : null,
    room_name: row.room_name ? String(row.room_name) : 'Sem cômodo',
    room_icon: row.room_icon ? String(row.room_icon) : 'home',
    species_id: row.species_id ? Number(row.species_id) : null,
    nickname: String(row.nickname || ''),
    species_name: String(row.species_name || row.kb_common_name || ''),
    scientific_name: String(row.scientific_name || row.kb_scientific_name || ''),
    category: String(row.kb_category || 'folhagem'),
    photo_path: String(row.photo_path || row.kb_image_url || ''),
    watering_interval_days: intervalDays,
    last_watered_at: row.last_watered_at ? String(row.last_watered_at) : null,
    next_watering_at: nextWateringAt,
    watering_state: computeWateringState(nextWateringAt, intervalDays),
    fertilizing_interval_days: Number(row.fertilizing_interval_days || 30),
    last_fertilized_at: row.last_fertilized_at ? String(row.last_fertilized_at) : null,
    next_fertilizing_at: nextFertAt,
    fertilizing_state: computeFertilizingState(nextFertAt),
    recommended_fertilizer_id: row.recommended_fertilizer_id
      ? Number(row.recommended_fertilizer_id)
      : null,
    recommended_fertilizer_name: row.fert_name ? String(row.fert_name) : null,
    health_status: String(row.health_status || 'saudavel'),
    pot_size: String(row.pot_size || 'medio'),
    notes: String(row.notes || ''),
    custom_care: customCare,
    last_reminder_sent_at: row.last_reminder_sent_at ? String(row.last_reminder_sent_at) : null,
    created_at: String(row.created_at || ''),
    updated_at: String(row.updated_at || ''),
  };
}

export function listAllHydratedPlants(roomId?: number) {
  const db = getDb();
  const baseQuery = `
    SELECT
      up.*,
      r.name AS room_name,
      r.icon AS room_icon,
      s.common_name AS kb_common_name,
      s.scientific_name AS kb_scientific_name,
      s.category AS kb_category,
      s.image_url AS kb_image_url,
      f.name AS fert_name
    FROM user_plants up
    LEFT JOIN rooms r ON r.id = up.room_id
    LEFT JOIN species s ON s.id = up.species_id
    LEFT JOIN fertilizers f ON f.id = up.recommended_fertilizer_id
  `;

  const rows = roomId
    ? (db.prepare(`${baseQuery} WHERE up.room_id = ? ORDER BY up.next_watering_at ASC`).all(roomId) as Array<
        Record<string, unknown>
      >)
    : (db.prepare(`${baseQuery} ORDER BY up.next_watering_at ASC`).all() as Array<Record<string, unknown>>);

  return rows.map(hydrateUserPlant);
}

export function markPlantWatered(plantId: number, performedBy: string, notes = '') {
  const db = getDb();
  const plant = db
    .prepare('SELECT id, watering_interval_days FROM user_plants WHERE id = ?')
    .get(plantId) as { id: number; watering_interval_days: number } | undefined;

  if (!plant) return null;

  const nowIso = new Date().toISOString();
  const nextIso = addDaysFromNow(plant.watering_interval_days);

  const tx = db.transaction(() => {
    db.prepare(`
      UPDATE user_plants
      SET last_watered_at = ?,
          next_watering_at = ?,
          last_reminder_sent_at = NULL,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(nowIso, nextIso, plantId);

    db.prepare(`
      INSERT INTO watering_logs (plant_id, action_type, performed_by, notes, performed_at)
      VALUES (?, 'water', ?, ?, ?)
    `).run(plantId, performedBy || 'Celular', notes, nowIso);
  });

  tx();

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
    .get(plantId) as Record<string, unknown>;

  return hydrateUserPlant(updated);
}

export function markPlantFertilized(plantId: number, performedBy: string, notes = '') {
  const db = getDb();
  const plant = db
    .prepare('SELECT id, fertilizing_interval_days FROM user_plants WHERE id = ?')
    .get(plantId) as { id: number; fertilizing_interval_days: number } | undefined;

  if (!plant) return null;

  const nowIso = new Date().toISOString();
  const nextIso = addDaysFromNow(plant.fertilizing_interval_days || 30);

  const tx = db.transaction(() => {
    db.prepare(`
      UPDATE user_plants
      SET last_fertilized_at = ?,
          next_fertilizing_at = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(nowIso, nextIso, plantId);

    db.prepare(`
      INSERT INTO watering_logs (plant_id, action_type, performed_by, notes, performed_at)
      VALUES (?, 'fertilize', ?, ?, ?)
    `).run(plantId, performedBy || 'Celular', notes, nowIso);
  });

  tx();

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
    .get(plantId) as Record<string, unknown>;

  return hydrateUserPlant(updated);
}

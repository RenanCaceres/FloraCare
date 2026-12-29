import cron from 'node-cron';
import { getDb } from '../db/connection';
import { env } from '../config/env';
import { listAllHydratedPlants } from './watering.service';

interface ExpoPushMessage {
  to: string;
  sound?: 'default';
  title: string;
  body: string;
  data?: Record<string, unknown>;
  channelId?: string;
  priority?: 'default' | 'normal' | 'high';
}

interface DeviceRow {
  id: number;
  expo_push_token: string;
  device_name: string;
  platform: string;
  notifications_enabled: number;
  reminder_hour: number;
}

function isSameLocalDay(isoDate: string | null): boolean {
  if (!isoDate) return false;
  const a = new Date(isoDate);
  const b = new Date();
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export async function sendExpoPushMessages(messages: ExpoPushMessage[]): Promise<{
  sent: number;
  errors: Array<{ token: string; message: string }>;
}> {
  if (messages.length === 0) return { sent: 0, errors: [] };

  const validMessages = messages.filter(
    (m) => m.to.startsWith('ExponentPushToken[') || m.to.startsWith('ExpoPushToken[')
  );
  if (validMessages.length === 0) {
    return {
      sent: 0,
      errors: messages.map((m) => ({
        token: m.to,
        message: 'Token não é um Expo Push Token válido (verifique build APK / FCM).',
      })),
    };
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Accept-encoding': 'gzip, deflate',
    'Content-Type': 'application/json',
  };
  if (env.EXPO_ACCESS_TOKEN.trim()) {
    headers.Authorization = `Bearer ${env.EXPO_ACCESS_TOKEN.trim()}`;
  }

  try {
    const response = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers,
      body: JSON.stringify(validMessages),
    });

    const payload = (await response.json()) as {
      data?: Array<{ status: string; message?: string }>;
    };

    const errors: Array<{ token: string; message: string }> = [];
    let sent = 0;

    (payload.data || []).forEach((ticket, idx) => {
      if (ticket.status === 'ok') {
        sent += 1;
      } else {
        errors.push({
          token: validMessages[idx]?.to || 'unknown',
          message: ticket.message || 'Erro no Expo Push Service',
        });
      }
    });

    return { sent, errors };
  } catch (error) {
    return {
      sent: 0,
      errors: [{ token: 'all', message: (error as Error).message }],
    };
  }
}

export async function runWateringPushCheck(force = false): Promise<{
  checkedPlants: number;
  duePlants: number;
  devicesTargeted: number;
  sent: number;
  errors: Array<{ token: string; message: string }>;
}> {
  const db = getDb();
  const now = new Date();
  const currentHour = now.getHours();

  const devices = db
    .prepare('SELECT * FROM devices WHERE notifications_enabled = 1')
    .all() as DeviceRow[];

  const allPlants = listAllHydratedPlants();
  const duePlants = allPlants.filter((p) => {
    if (!p.watering_state.needs_watering) return false;
    if (force) return true;
    return !isSameLocalDay(p.last_reminder_sent_at);
  });

  if (duePlants.length === 0 || devices.length === 0) {
    return {
      checkedPlants: allPlants.length,
      duePlants: duePlants.length,
      devicesTargeted: 0,
      sent: 0,
      errors: [],
    };
  }

  const eligibleDevices = force
    ? devices
    : devices.filter((d) => currentHour >= (d.reminder_hour ?? env.DEFAULT_REMINDER_HOUR));

  if (eligibleDevices.length === 0) {
    return {
      checkedPlants: allPlants.length,
      duePlants: duePlants.length,
      devicesTargeted: 0,
      sent: 0,
      errors: [],
    };
  }

  let title: string;
  let body: string;

  if (duePlants.length === 1) {
    const p = duePlants[0];
    const overdueHint =
      p.watering_state.status === 'overdue' ? ` (${p.watering_state.label})` : '';
    title = `💧 Hora de regar: ${p.nickname}`;
    body = `${p.room_name}${overdueHint} • Rega a cada ${p.watering_interval_days} dias. Dê o check no FloraCare após regar!`;
  } else {
    const previewNames = duePlants
      .slice(0, 3)
      .map((p) => `${p.nickname} (${p.room_name})`)
      .join(', ');
    const extra = duePlants.length > 3 ? ` e +${duePlants.length - 3}` : '';
    title = `💧 ${duePlants.length} plantas precisam de rega hoje!`;
    body = `${previewNames}${extra}. Abra o app e marque o check após regar!`;
  }

  const messages: ExpoPushMessage[] = eligibleDevices.map((d) => ({
    to: d.expo_push_token,
    sound: 'default',
    title,
    body,
    channelId: 'watering-reminders',
    priority: 'high',
    data: {
      type: 'watering_reminder',
      plantIds: duePlants.map((p) => p.id),
    },
  }));

  const result = await sendExpoPushMessages(messages);

  // Record logs and mark plants as reminded today
  const logInsert = db.prepare(`
    INSERT INTO notification_logs (device_id, plant_id, title, body, status, error_message)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const nowIso = now.toISOString();

  const tx = db.transaction(() => {
    for (const dev of eligibleDevices) {
      const err = result.errors.find((e) => e.token === dev.expo_push_token || e.token === 'all');
      logInsert.run(
        dev.id,
        duePlants[0]?.id ?? null,
        title,
        body,
        err ? 'error' : 'sent',
        err ? err.message : ''
      );
    }

    if (result.sent > 0) {
      const markSent = db.prepare('UPDATE user_plants SET last_reminder_sent_at = ? WHERE id = ?');
      for (const p of duePlants) {
        markSent.run(nowIso, p.id);
      }
    }
  });

  tx();

  return {
    checkedPlants: allPlants.length,
    duePlants: duePlants.length,
    devicesTargeted: eligibleDevices.length,
    sent: result.sent,
    errors: result.errors,
  };
}

let scheduledTask: cron.ScheduledTask | null = null;

export function startPushScheduler(): void {
  const interval = env.PUSH_CHECK_INTERVAL_MINUTES;
  const cronExpr = interval >= 60 ? '0 * * * *' : `*/${interval} * * * *`;

  if (scheduledTask) {
    scheduledTask.stop();
  }

  scheduledTask = cron.schedule(cronExpr, async () => {
    try {
      const res = await runWateringPushCheck(false);
      if (res.sent > 0 || res.errors.length > 0) {
        console.log(
          `🔔 [Push Scheduler] Plantas pendentes: ${res.duePlants} | Enviadas: ${res.sent} | Erros: ${res.errors.length}`
        );
      }
    } catch (err) {
      console.error('❌ [Push Scheduler] Erro:', (err as Error).message);
    }
  });

  console.log(`⏰ Agendador de notificações de rega ativo (a cada ${interval} min, hora padrão ${env.DEFAULT_REMINDER_HOUR}h).`);
}

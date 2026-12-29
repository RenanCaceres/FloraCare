import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/connection';
import { env } from '../config/env';
import {
  sendExpoPushMessages,
  runWateringPushCheck,
} from '../services/notification.service';

const router = Router();

const registerDeviceSchema = z.object({
  expo_push_token: z.string().trim().min(10, 'Token inválido'),
  device_name: z.string().trim().min(1).max(60).optional().default('Celular'),
  platform: z.enum(['android', 'ios', 'web']).optional().default('android'),
  notifications_enabled: z.boolean().optional().default(true),
  reminder_hour: z.coerce.number().int().min(0).max(23).optional().default(env.DEFAULT_REMINDER_HOUR),
});

router.get('/', (_req, res) => {
  const db = getDb();
  const devices = db
    .prepare('SELECT id, device_name, platform, notifications_enabled, reminder_hour, last_seen_at, created_at FROM devices ORDER BY last_seen_at DESC')
    .all();

  const recentLogs = db
    .prepare('SELECT id, title, body, status, error_message, sent_at FROM notification_logs ORDER BY sent_at DESC LIMIT 15')
    .all();

  res.json({ devices, recent_logs: recentLogs });
});

router.post('/register', (req, res) => {
  const parsed = registerDeviceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Dados de dispositivo inválidos', details: parsed.error.flatten().fieldErrors });
    return;
  }

  const db = getDb();
  const d = parsed.data;

  db.prepare(`
    INSERT INTO devices (expo_push_token, device_name, platform, notifications_enabled, reminder_hour, last_seen_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(expo_push_token) DO UPDATE SET
      device_name = excluded.device_name,
      platform = excluded.platform,
      notifications_enabled = excluded.notifications_enabled,
      reminder_hour = excluded.reminder_hour,
      last_seen_at = datetime('now')
  `).run(
    d.expo_push_token,
    d.device_name,
    d.platform,
    d.notifications_enabled ? 1 : 0,
    d.reminder_hour
  );

  const saved = db
    .prepare('SELECT id, device_name, platform, notifications_enabled, reminder_hour, last_seen_at FROM devices WHERE expo_push_token = ?')
    .get(d.expo_push_token);

  res.json({ registered: true, device: saved });
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'ID inválido' });
    return;
  }
  const db = getDb();
  db.prepare('DELETE FROM devices WHERE id = ?').run(id);
  res.json({ deleted: true });
});

router.post('/test-push', async (req, res) => {
  const db = getDb();
  const targetToken = String(req.body?.expo_push_token || '').trim();

  const tokens = targetToken
    ? [targetToken]
    : (
        db
          .prepare('SELECT expo_push_token FROM devices WHERE notifications_enabled = 1')
          .all() as Array<{ expo_push_token: string }>
      ).map((r) => r.expo_push_token);

  if (tokens.length === 0) {
    res.status(400).json({
      error: 'Nenhum celular com Push Token registrado no servidor ainda. Abra o app instalado via APK e permita notificações.',
    });
    return;
  }

  const result = await sendExpoPushMessages(
    tokens.map((to) => ({
      to,
      sound: 'default',
      title: '🌿 FloraCare conectado!',
      body: 'As notificações de rega do seu servidor doméstico estão funcionando perfeitamente!',
      channelId: 'watering-reminders',
      priority: 'high',
      data: { type: 'test' },
    }))
  );

  res.json({
    message: `Teste enviado para ${tokens.length} aparelho(s).`,
    ...result,
  });
});

router.post('/trigger-watering-check', async (_req, res) => {
  const summary = await runWateringPushCheck(true);
  res.json(summary);
});

export default router;

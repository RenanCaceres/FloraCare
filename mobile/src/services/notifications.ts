import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import type { UserPlant } from '../types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const WATERING_CHANNEL_ID = 'watering-reminders';

export async function ensureNotificationPermissionsAndChannel(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(WATERING_CHANNEL_ID, {
      name: 'Lembretes de Rega',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 200, 250],
      lightColor: '#2D6A4F',
      sound: 'default',
    });
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  return finalStatus === 'granted';
}

/**
 * Obtém o Expo Push Token nativo do APK (para notificações remotas vindas do Home Server).
 * Requer dispositivo físico + EAS projectId + FCM (google-services.json) no Android.
 */
export async function getExpoPushTokenSafe(): Promise<{ token: string | null; reason?: string }> {
  try {
    const granted = await ensureNotificationPermissionsAndChannel();
    if (!granted) {
      return { token: null, reason: 'Permissão de notificação negada no aparelho.' };
    }

    if (!Device.isDevice) {
      return { token: null, reason: 'Push remoto requer aparelho físico (emulador não suporta).' };
    }

    const projectId =
      (Constants.expoConfig?.extra?.eas as { projectId?: string } | undefined)?.projectId ||
      (Constants as unknown as { easConfig?: { projectId?: string } }).easConfig?.projectId;

    if (!projectId) {
      return {
        token: null,
        reason:
          'Push local já está ativo! Para Push Remoto do servidor, configure EXPO_PUBLIC_EAS_PROJECT_ID e google-services.json (veja o README).',
      };
    }

    const tokenRes = await Notifications.getExpoPushTokenAsync({ projectId });
    return { token: tokenRes.data };
  } catch (err) {
    return {
      token: null,
      reason: `Push local ativo. Push remoto indisponível: ${(err as Error).message}`,
    };
  }
}

/**
 * Sincroniza lembretes LOCAIS nativos no Android/iOS para cada planta.
 * Garante que o APK avise nos dias certos mesmo antes de configurar Firebase/FCM ou offline!
 */
export async function syncLocalWateringReminders(
  plants: UserPlant[],
  reminderHour = 8,
  enabled = true
): Promise<number> {
  try {
    const granted = await ensureNotificationPermissionsAndChannel();
    if (!granted) return 0;

    // Clear previous FloraCare local watering notifications before re-scheduling fresh counts
    const existing = await Notifications.getAllScheduledNotificationsAsync();
    for (const item of existing) {
      if ((item.content.data as Record<string, unknown> | undefined)?.source === 'floracare-local') {
        await Notifications.cancelScheduledNotificationAsync(item.identifier);
      }
    }

    if (!enabled || plants.length === 0) return 0;

    let scheduledCount = 0;
    const now = new Date();

    for (const plant of plants) {
      const target = new Date(plant.next_watering_at);
      // Schedule at user's preferred hour on the due day
      const triggerDate = new Date(
        target.getFullYear(),
        target.getMonth(),
        target.getDate(),
        reminderHour,
        0,
        0
      );

      // If due date already passed today, schedule next morning at reminderHour (if still unwatered)
      if (triggerDate.getTime() <= now.getTime() + 60_000) {
        if (plant.watering_state.needs_watering) {
          triggerDate.setTime(now.getTime());
          triggerDate.setDate(triggerDate.getDate() + 1);
          triggerDate.setHours(reminderHour, 0, 0, 0);
        } else {
          continue;
        }
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `💧 Hora de regar: ${plant.nickname}`,
          body: `${plant.room_name} • Rega de ${plant.watering_interval_days} em ${plant.watering_interval_days} dias. Dê o check no FloraCare!`,
          sound: 'default',
          data: {
            source: 'floracare-local',
            plantId: plant.id,
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
          channelId: Platform.OS === 'android' ? WATERING_CHANNEL_ID : undefined,
        },
      });
      scheduledCount += 1;
    }

    return scheduledCount;
  } catch (err) {
    console.warn('[LocalNotifications] Erro ao agendar:', (err as Error).message);
    return 0;
  }
}

export async function fireLocalTestNotification(): Promise<boolean> {
  const granted = await ensureNotificationPermissionsAndChannel();
  if (!granted) return false;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🌿 Lembrete Local FloraCare',
      body: 'As notificações locais neste celular estão ativas! Você será avisado nos dias de rega.',
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 2,
      channelId: Platform.OS === 'android' ? WATERING_CHANNEL_ID : undefined,
    },
  });
  return true;
}

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { api, configureApiClient } from '../api/client';
import {
  getExpoPushTokenSafe,
  syncLocalWateringReminders,
} from '../services/notifications';
import type { ServerHealthResponse, UserPlant } from '../types';

const STORAGE_KEYS = {
  SERVER_URL: '@floracare:server_url',
  PIN: '@floracare:pin',
  DEVICE_NAME: '@floracare:device_name',
  REMINDER_HOUR: '@floracare:reminder_hour',
  NOTIF_ENABLED: '@floracare:notif_enabled',
};

const DEFAULT_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ||
  'http://192.168.1.50:3333';

interface AppContextValue {
  ready: boolean;
  serverUrl: string;
  pin: string;
  deviceName: string;
  reminderHour: number;
  notificationsEnabled: boolean;
  pushToken: string | null;
  pushStatusNote: string;
  serverHealth: ServerHealthResponse | null;
  refreshTick: number;
  triggerRefresh: () => void;
  saveSettings: (next: {
    serverUrl?: string;
    pin?: string;
    deviceName?: string;
    reminderHour?: number;
    notificationsEnabled?: boolean;
  }) => Promise<void>;
  checkServerAndRegisterPush: () => Promise<ServerHealthResponse | null>;
  syncRemindersForPlants: (plants: UserPlant[]) => Promise<number>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [serverUrl, setServerUrl] = useState(DEFAULT_URL);
  const [pin, setPin] = useState(process.env.EXPO_PUBLIC_APP_PIN || '');
  const [deviceName, setDeviceName] = useState(Device.deviceName || 'Meu Celular');
  const [reminderHour, setReminderHour] = useState(8);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [pushToken, setPushToken] = useState<string | null>(null);
  const [pushStatusNote, setPushStatusNote] = useState('');
  const [serverHealth, setServerHealth] = useState<ServerHealthResponse | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const triggerRefresh = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  const checkServerAndRegisterPush = useCallback(async (): Promise<ServerHealthResponse | null> => {
    try {
      const health = await api.getHealth();
      setServerHealth(health);

      const { token, reason } = await getExpoPushTokenSafe();
      if (token) {
        setPushToken(token);
        setPushStatusNote('Push remoto do servidor ativo neste celular!');
        try {
          await api.registerDevice({
            expo_push_token: token,
            device_name: deviceName,
            platform: Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web',
            notifications_enabled: notificationsEnabled,
            reminder_hour: reminderHour,
          });
        } catch (regErr) {
          setPushStatusNote(`Token obtido, erro ao registrar no servidor: ${(regErr as Error).message}`);
        }
      } else if (reason) {
        setPushStatusNote(reason);
      }

      return health;
    } catch {
      setServerHealth(null);
      return null;
    }
  }, [deviceName, notificationsEnabled, reminderHour]);

  useEffect(() => {
    (async () => {
      try {
        const [savedUrl, savedPin, savedName, savedHour, savedEnabled] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.SERVER_URL),
          AsyncStorage.getItem(STORAGE_KEYS.PIN),
          AsyncStorage.getItem(STORAGE_KEYS.DEVICE_NAME),
          AsyncStorage.getItem(STORAGE_KEYS.REMINDER_HOUR),
          AsyncStorage.getItem(STORAGE_KEYS.NOTIF_ENABLED),
        ]);

        const url = savedUrl || DEFAULT_URL;
        const p = savedPin ?? (process.env.EXPO_PUBLIC_APP_PIN || '');
        const name = savedName || Device.deviceName || 'Meu Celular';
        const hour = savedHour ? Number(savedHour) : 8;
        const enabled = savedEnabled !== null ? savedEnabled === 'true' : true;

        setServerUrl(url);
        setPin(p);
        setDeviceName(name);
        setReminderHour(Number.isFinite(hour) ? hour : 8);
        setNotificationsEnabled(enabled);

        configureApiClient({ baseUrl: url, pin: p, deviceName: name });
      } finally {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (ready) {
      checkServerAndRegisterPush();
    }
  }, [ready, checkServerAndRegisterPush]);

  const saveSettings = useCallback(
    async (next: {
      serverUrl?: string;
      pin?: string;
      deviceName?: string;
      reminderHour?: number;
      notificationsEnabled?: boolean;
    }) => {
      const url = (next.serverUrl ?? serverUrl).trim().replace(/\/+$/, '');
      const p = (next.pin ?? pin).trim();
      const name = (next.deviceName ?? deviceName).trim() || 'Meu Celular';
      const hour = next.reminderHour ?? reminderHour;
      const enabled = next.notificationsEnabled ?? notificationsEnabled;

      setServerUrl(url);
      setPin(p);
      setDeviceName(name);
      setReminderHour(hour);
      setNotificationsEnabled(enabled);

      configureApiClient({ baseUrl: url, pin: p, deviceName: name });

      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.SERVER_URL, url),
        AsyncStorage.setItem(STORAGE_KEYS.PIN, p),
        AsyncStorage.setItem(STORAGE_KEYS.DEVICE_NAME, name),
        AsyncStorage.setItem(STORAGE_KEYS.REMINDER_HOUR, String(hour)),
        AsyncStorage.setItem(STORAGE_KEYS.NOTIF_ENABLED, String(enabled)),
      ]);

      // Re-register push preferences with server
      if (pushToken) {
        api
          .registerDevice({
            expo_push_token: pushToken,
            device_name: name,
            platform: Platform.OS === 'ios' ? 'ios' : 'android',
            notifications_enabled: enabled,
            reminder_hour: hour,
          })
          .catch(() => {});
      }

      triggerRefresh();
    },
    [serverUrl, pin, deviceName, reminderHour, notificationsEnabled, pushToken, triggerRefresh]
  );

  const syncRemindersForPlants = useCallback(
    async (plants: UserPlant[]) => {
      return syncLocalWateringReminders(plants, reminderHour, notificationsEnabled);
    },
    [reminderHour, notificationsEnabled]
  );

  return (
    <AppContext.Provider
      value={{
        ready,
        serverUrl,
        pin,
        deviceName,
        reminderHour,
        notificationsEnabled,
        pushToken,
        pushStatusNote,
        serverHealth,
        refreshTick,
        triggerRefresh,
        saveSettings,
        checkServerAndRegisterPush,
        syncRemindersForPlants,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser usado dentro de AppProvider');
  return ctx;
}

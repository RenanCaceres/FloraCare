import Constants from 'expo-constants';
import type {
  DashboardPayload,
  DiagnosisResult,
  DiseaseRecord,
  FertilizerRecord,
  IdentificationResult,
  RegisteredDevice,
  Room,
  ServerHealthResponse,
  SpeciesRecord,
  SymptomRecord,
  UserPlant,
  WateringLog,
} from '../types';

const DEFAULT_API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ||
  'http://192.168.1.50:3333';

let currentBaseUrl = DEFAULT_API_URL.replace(/\/+$/, '');
let currentPin = process.env.EXPO_PUBLIC_APP_PIN || '';
let currentDeviceName = 'Meu Celular';

export function configureApiClient(opts: {
  baseUrl?: string;
  pin?: string;
  deviceName?: string;
}) {
  if (opts.baseUrl !== undefined) {
    currentBaseUrl = opts.baseUrl.trim().replace(/\/+$/, '') || DEFAULT_API_URL;
  }
  if (opts.pin !== undefined) {
    currentPin = opts.pin.trim();
  }
  if (opts.deviceName !== undefined) {
    currentDeviceName = opts.deviceName.trim() || 'Meu Celular';
  }
}

export function getApiBaseUrl(): string {
  return currentBaseUrl;
}

export function resolveImageUrl(pathOrUrl?: string | null): string | null {
  if (!pathOrUrl) return null;
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  return `${currentBaseUrl}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
}

function buildHeaders(isFormData = false): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'X-Device-Name': currentDeviceName,
  };
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  if (currentPin) {
    headers['X-App-Pin'] = currentPin;
  }
  return headers;
}

async function request<T>(path: string, init?: RequestInit, isFormData = false): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);

  try {
    const response = await fetch(`${currentBaseUrl}${path}`, {
      ...init,
      headers: {
        ...buildHeaders(isFormData),
        ...(init?.headers as Record<string, string> | undefined),
      },
      signal: controller.signal,
    });

    const text = await response.text();
    let json: Record<string, unknown> = {};
    try {
      json = text ? JSON.parse(text) : {};
    } catch {
      json = { error: text || `HTTP ${response.status}` };
    }

    if (!response.ok) {
      throw new Error(String(json.error || `Erro HTTP ${response.status}`));
    }

    return json as T;
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      throw new Error('Tempo esgotado ao conectar no servidor. Verifique se o servidor está rodando e o IP está correto.');
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

function appendPhotoToForm(form: FormData, photoUri: string, fieldName = 'photo') {
  const filename = photoUri.split('/').pop() || `photo_${Date.now()}.jpg`;
  const lower = filename.toLowerCase();
  const type = lower.endsWith('.png')
    ? 'image/png'
    : lower.endsWith('.webp')
      ? 'image/webp'
      : 'image/jpeg';

  form.append(fieldName, {
    uri: photoUri,
    name: filename,
    type,
  } as unknown as Blob);
}

export const api = {
  // Health & Status
  getHealth: () => request<ServerHealthResponse>('/api/health'),

  // Dashboard
  getDashboard: () => request<DashboardPayload>('/api/dashboard'),

  // Rooms
  getRooms: () => request<{ rooms: Room[] }>('/api/rooms'),
  getRoomDetail: (id: number) => request<{ room: Room; plants: UserPlant[] }>(`/api/rooms/${id}`),
  createRoom: (data: {
    name: string;
    icon: string;
    light_level: string;
    humidity_level: string;
    description?: string;
  }) =>
    request<{ room: Room }>('/api/rooms', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateRoom: (id: number, data: Partial<Room>) =>
    request<{ room: Room }>(`/api/rooms/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteRoom: (id: number) =>
    request<{ deleted: boolean }>(`/api/rooms/${id}`, { method: 'DELETE' }),

  // User Plants & Watering Check
  getPlants: (roomId?: number) =>
    request<{ plants: UserPlant[] }>(`/api/plants${roomId ? `?room_id=${roomId}` : ''}`),
  getPlantDetail: (id: number) =>
    request<{
      plant: UserPlant;
      species: SpeciesRecord | null;
      recommended_fertilizers: FertilizerRecord[];
      watering_history: WateringLog[];
      diagnoses: DiagnosisResult[];
    }>(`/api/plants/${id}`),
  createPlant: (payload: {
    nickname: string;
    room_id?: number | null;
    species_id?: number | null;
    species_name?: string;
    scientific_name?: string;
    watering_interval_days: number;
    watered_today: boolean;
    fertilizing_interval_days?: number;
    pot_size?: string;
    notes?: string;
    photoUri?: string | null;
  }) => {
    if (payload.photoUri) {
      const form = new FormData();
      form.append('nickname', payload.nickname);
      if (payload.room_id) form.append('room_id', String(payload.room_id));
      if (payload.species_id) form.append('species_id', String(payload.species_id));
      if (payload.species_name) form.append('species_name', payload.species_name);
      if (payload.scientific_name) form.append('scientific_name', payload.scientific_name);
      form.append('watering_interval_days', String(payload.watering_interval_days));
      form.append('watered_today', String(payload.watered_today));
      if (payload.fertilizing_interval_days) {
        form.append('fertilizing_interval_days', String(payload.fertilizing_interval_days));
      }
      if (payload.pot_size) form.append('pot_size', payload.pot_size);
      if (payload.notes) form.append('notes', payload.notes);
      form.append('performed_by', currentDeviceName);
      appendPhotoToForm(form, payload.photoUri, 'photo');
      return request<{ plant: UserPlant }>('/api/plants', { method: 'POST', body: form }, true);
    }

    return request<{ plant: UserPlant }>('/api/plants', {
      method: 'POST',
      body: JSON.stringify({ ...payload, performed_by: currentDeviceName }),
    });
  },
  updatePlant: (id: number, payload: Record<string, unknown>) =>
    request<{ plant: UserPlant }>(`/api/plants/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  waterPlant: (id: number, notes = '') =>
    request<{ message: string; plant: UserPlant }>(`/api/plants/${id}/water`, {
      method: 'POST',
      body: JSON.stringify({ performed_by: currentDeviceName, notes }),
    }),
  fertilizePlant: (id: number, notes = '') =>
    request<{ message: string; plant: UserPlant }>(`/api/plants/${id}/fertilize`, {
      method: 'POST',
      body: JSON.stringify({ performed_by: currentDeviceName, notes }),
    }),
  deletePlant: (id: number) =>
    request<{ deleted: boolean }>(`/api/plants/${id}`, { method: 'DELETE' }),

  // Structured Botanical Catalog
  getSpecies: (q = '', category = 'todas') =>
    request<{ species: SpeciesRecord[] }>(
      `/api/catalog/species?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}`
    ),
  getDiseases: (q = '', category = 'todas') =>
    request<{ diseases: DiseaseRecord[] }>(
      `/api/catalog/diseases?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}`
    ),
  getSymptoms: () => request<{ symptoms: SymptomRecord[] }>('/api/catalog/symptoms'),
  getFertilizers: (type = 'todos') =>
    request<{ fertilizers: FertilizerRecord[] }>(
      `/api/catalog/fertilizers?type=${encodeURIComponent(type)}`
    ),

  // Multi-API + AI Identification & Diagnosis
  identifyPlant: (params: { photoUri?: string | null; query?: string; organ?: string }) => {
    const form = new FormData();
    if (params.photoUri) {
      appendPhotoToForm(form, params.photoUri, 'photo');
    }
    if (params.query) form.append('query', params.query);
    if (params.organ) form.append('organ', params.organ);
    return request<IdentificationResult>(
      '/api/botanical/identify',
      { method: 'POST', body: form },
      true
    );
  },
  diagnosePlant: (params: {
    photoUri?: string | null;
    symptoms?: string[];
    plantId?: number | null;
    speciesName?: string;
    notes?: string;
  }) => {
    const form = new FormData();
    if (params.photoUri) {
      appendPhotoToForm(form, params.photoUri, 'photo');
    }
    if (params.symptoms?.length) {
      form.append('symptoms', JSON.stringify(params.symptoms));
    }
    if (params.plantId) form.append('plant_id', String(params.plantId));
    if (params.speciesName) form.append('species_name', params.speciesName);
    if (params.notes) form.append('notes', params.notes);

    return request<{ diagnosis: DiagnosisResult }>(
      '/api/botanical/diagnose',
      { method: 'POST', body: form },
      true
    );
  },

  // Devices & Push Notifications
  getDevices: () =>
    request<{
      devices: RegisteredDevice[];
      recent_logs: Array<{
        id: number;
        title: string;
        body: string;
        status: string;
        error_message: string;
        sent_at: string;
      }>;
    }>('/api/devices'),
  registerDevice: (payload: {
    expo_push_token: string;
    device_name: string;
    platform: 'android' | 'ios' | 'web';
    notifications_enabled: boolean;
    reminder_hour: number;
  }) =>
    request<{ registered: boolean; device: RegisteredDevice }>('/api/devices/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  sendTestPush: (token?: string) =>
    request<{ message: string; sent: number; errors: Array<{ token: string; message: string }> }>(
      '/api/devices/test-push',
      {
        method: 'POST',
        body: JSON.stringify(token ? { expo_push_token: token } : {}),
      }
    ),
  triggerWateringCheck: () =>
    request<{ duePlants: number; sent: number }>('/api/devices/trigger-watering-check', {
      method: 'POST',
    }),
};

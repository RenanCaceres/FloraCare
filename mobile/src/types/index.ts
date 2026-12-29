export type WateringUrgency = 'overdue' | 'due_today' | 'tomorrow' | 'ok';
export type HealthStatus = 'saudavel' | 'atencao' | 'doente' | 'critico';
export type LightLevel = 'sol_pleno' | 'meia_sombra' | 'luz_indireta' | 'sombra';
export type HumidityLevel = 'baixa' | 'media' | 'alta';

export interface WateringState {
  status: WateringUrgency;
  needs_watering: boolean;
  days_remaining: number;
  label: string;
  progress_ratio: number;
}

export interface FertilizingState {
  needs_fertilizing: boolean;
  days_remaining: number | null;
  label: string;
}

export interface Room {
  id: number;
  name: string;
  icon: string;
  light_level: LightLevel;
  humidity_level: HumidityLevel;
  description: string;
  plant_count: number;
  due_watering_count: number;
  health_alert_count?: number;
}

export interface UserPlant {
  id: number;
  room_id: number | null;
  room_name: string;
  room_icon: string;
  species_id: number | null;
  nickname: string;
  species_name: string;
  scientific_name: string;
  category: string;
  photo_path: string;
  watering_interval_days: number;
  last_watered_at: string | null;
  next_watering_at: string;
  watering_state: WateringState;
  fertilizing_interval_days: number;
  last_fertilized_at: string | null;
  next_fertilizing_at: string | null;
  fertilizing_state: FertilizingState;
  recommended_fertilizer_id: number | null;
  recommended_fertilizer_name: string | null;
  health_status: HealthStatus;
  pot_size: string;
  notes: string;
  created_at: string;
}

export interface SpeciesRecord {
  id: number;
  scientific_name: string;
  common_name: string;
  other_names: string[];
  family: string;
  category: string;
  description: string;
  watering_interval_days: number;
  watering_summer_days: number;
  watering_winter_days: number;
  watering_guide: string;
  light_level: LightLevel;
  light_guide: string;
  soil_type: string;
  humidity_level: HumidityLevel;
  temp_min_c: number;
  temp_max_c: number;
  fertilizer_frequency_days: number;
  fertilizer_guide: string;
  pruning_guide: string;
  propagation_guide: string;
  toxicity_pets: boolean;
  toxicity_notes: string;
  difficulty: string;
  common_problems: string[];
  image_url: string;
  source: string;
}

export interface DiseaseRecord {
  id: number;
  slug: string;
  name: string;
  scientific_name: string;
  category: string;
  severity: 'baixa' | 'media' | 'alta' | 'critica';
  is_dying_risk: boolean;
  urgency_hours: number;
  affected_parts: string[];
  description: string;
  causes: string[];
  visual_signs: string[];
  rescue_steps: string[];
  organic_treatments: string[];
  chemical_treatments: string[];
  prevention_tips: string[];
  recommended_fertilizer_note: string;
}

export interface SymptomRecord {
  id: number;
  slug: string;
  label: string;
  plant_part: string;
  description: string;
}

export interface FertilizerRecord {
  id: number;
  slug: string;
  name: string;
  npk_ratio: string;
  type: string;
  target_categories: string[];
  purpose: string;
  dosage: string;
  frequency_days: number;
  application_method: string;
  warnings: string;
  best_seasons: string;
}

export interface WateringLog {
  id: number;
  plant_id: number;
  action_type: 'water' | 'fertilize';
  performed_by: string;
  notes: string;
  performed_at: string;
  plant_name?: string;
  room_name?: string;
}

export interface DiagnosisIssue {
  name: string;
  category: string;
  confidence: number;
  severity: 'baixa' | 'media' | 'alta' | 'critica';
  causes: string[];
  organic_treatments: string[];
  chemical_treatments: string[];
}

export interface DiagnosisResult {
  id?: number;
  diagnosis_id?: number;
  photo_path?: string;
  health_status: HealthStatus;
  is_dying: boolean;
  dying_probability: number;
  can_be_saved: boolean;
  urgency_label: string;
  summary: string;
  detected_issues: DiagnosisIssue[];
  rescue_plan: string[];
  watering_adjustment_advice: string;
  fertilizer_advice: string;
  prevention_tips: string[];
  sources_used: string[];
  created_at?: string;
}

export interface IdentificationResult {
  species: SpeciesRecord;
  confidence: number;
  initial_health_observation: string;
  recommended_fertilizers: FertilizerRecord[];
  candidates: Array<{
    scientific_name: string;
    common_name: string;
    score: number;
    source: string;
  }>;
  sources_used: string[];
  uploaded_photo_path?: string;
  taxonomy: {
    family: string;
    genus: string;
    wikipedia_url?: string;
  };
}

export interface DashboardPayload {
  summary: {
    total_plants: number;
    total_rooms: number;
    overdue_count: number;
    due_today_count: number;
    urgent_watering_count: number;
    fertilizer_due_count: number;
    health_alert_count: number;
    connected_devices: number;
  };
  queues: {
    overdue: UserPlant[];
    due_today: UserPlant[];
    tomorrow: UserPlant[];
    upcoming: UserPlant[];
  };
  health_alerts: UserPlant[];
  recent_activity: WateringLog[];
}

export interface ServerHealthResponse {
  status: string;
  service: string;
  timezone: string;
  server_time: string;
  providers: {
    localStructuredDb: boolean;
    iNaturalist: boolean;
    gbif: boolean;
    plantNet: boolean;
    perenual: boolean;
    trefle: boolean;
    gemini: boolean;
    openai: boolean;
    pinProtected: boolean;
  };
  stats: {
    species: number;
    diseases: number;
    symptoms: number;
    fertilizers: number;
    rooms: number;
    user_plants: number;
    devices: number;
  };
}

export interface RegisteredDevice {
  id: number;
  device_name: string;
  platform: string;
  notifications_enabled: number;
  reminder_hour: number;
  last_seen_at: string;
}

import type Database from 'better-sqlite3';

export function initSchema(db: Database.Database): void {
  db.exec(`
    -- =========================================================================
    -- 1. BASE BOTÂNICA ESTRUTURADA (Espécies, Doenças/Pragas, Sintomas, Adubos)
    -- =========================================================================
    CREATE TABLE IF NOT EXISTS species (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      scientific_name TEXT NOT NULL UNIQUE,
      common_name TEXT NOT NULL,
      other_names TEXT NOT NULL DEFAULT '[]',
      family TEXT DEFAULT '',
      category TEXT NOT NULL DEFAULT 'folhagem',
      description TEXT NOT NULL DEFAULT '',
      watering_interval_days INTEGER NOT NULL DEFAULT 4,
      watering_summer_days INTEGER DEFAULT 3,
      watering_winter_days INTEGER DEFAULT 6,
      watering_guide TEXT NOT NULL DEFAULT '',
      light_level TEXT NOT NULL DEFAULT 'luz_indireta',
      light_guide TEXT NOT NULL DEFAULT '',
      soil_type TEXT NOT NULL DEFAULT '',
      humidity_level TEXT NOT NULL DEFAULT 'media',
      temp_min_c INTEGER DEFAULT 15,
      temp_max_c INTEGER DEFAULT 30,
      fertilizer_frequency_days INTEGER NOT NULL DEFAULT 30,
      fertilizer_guide TEXT NOT NULL DEFAULT '',
      pruning_guide TEXT DEFAULT '',
      propagation_guide TEXT DEFAULT '',
      toxicity_pets INTEGER NOT NULL DEFAULT 0,
      toxicity_notes TEXT DEFAULT '',
      difficulty TEXT NOT NULL DEFAULT 'facil',
      common_problems TEXT NOT NULL DEFAULT '[]',
      image_url TEXT DEFAULT '',
      source TEXT NOT NULL DEFAULT 'local_seed',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS diseases_pests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      scientific_name TEXT DEFAULT '',
      category TEXT NOT NULL,
      severity TEXT NOT NULL DEFAULT 'media',
      is_dying_risk INTEGER NOT NULL DEFAULT 0,
      urgency_hours INTEGER DEFAULT 72,
      affected_parts TEXT NOT NULL DEFAULT '[]',
      description TEXT NOT NULL,
      causes TEXT NOT NULL DEFAULT '[]',
      visual_signs TEXT NOT NULL DEFAULT '[]',
      rescue_steps TEXT NOT NULL DEFAULT '[]',
      organic_treatments TEXT NOT NULL DEFAULT '[]',
      chemical_treatments TEXT NOT NULL DEFAULT '[]',
      prevention_tips TEXT NOT NULL DEFAULT '[]',
      recommended_fertilizer_note TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS symptoms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      label TEXT NOT NULL,
      plant_part TEXT NOT NULL,
      description TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS symptom_disease_links (
      symptom_id INTEGER NOT NULL,
      disease_id INTEGER NOT NULL,
      weight REAL NOT NULL DEFAULT 1.0,
      PRIMARY KEY (symptom_id, disease_id),
      FOREIGN KEY (symptom_id) REFERENCES symptoms(id) ON DELETE CASCADE,
      FOREIGN KEY (disease_id) REFERENCES diseases_pests(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS fertilizers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      npk_ratio TEXT DEFAULT '',
      type TEXT NOT NULL DEFAULT 'organico',
      target_categories TEXT NOT NULL DEFAULT '[]',
      purpose TEXT NOT NULL,
      dosage TEXT NOT NULL,
      frequency_days INTEGER NOT NULL DEFAULT 30,
      application_method TEXT NOT NULL,
      warnings TEXT DEFAULT '',
      best_seasons TEXT DEFAULT 'Primavera e Verão'
    );

    -- =========================================================================
    -- 2. CÔMODOS, PLANTAS DA CASA, REGA E DIAGNÓSTICOS (SINCRONIZADO)
    -- =========================================================================
    CREATE TABLE IF NOT EXISTS rooms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'home',
      light_level TEXT NOT NULL DEFAULT 'luz_indireta',
      humidity_level TEXT NOT NULL DEFAULT 'media',
      description TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_plants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      room_id INTEGER,
      species_id INTEGER,
      nickname TEXT NOT NULL,
      species_name TEXT DEFAULT '',
      scientific_name TEXT DEFAULT '',
      photo_path TEXT DEFAULT '',
      watering_interval_days INTEGER NOT NULL DEFAULT 4,
      last_watered_at TEXT,
      next_watering_at TEXT NOT NULL,
      fertilizing_interval_days INTEGER NOT NULL DEFAULT 30,
      last_fertilized_at TEXT,
      next_fertilizing_at TEXT,
      recommended_fertilizer_id INTEGER,
      health_status TEXT NOT NULL DEFAULT 'saudavel',
      pot_size TEXT DEFAULT 'medio',
      notes TEXT DEFAULT '',
      custom_care_json TEXT DEFAULT '{}',
      last_reminder_sent_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL,
      FOREIGN KEY (species_id) REFERENCES species(id) ON DELETE SET NULL,
      FOREIGN KEY (recommended_fertilizer_id) REFERENCES fertilizers(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS watering_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plant_id INTEGER NOT NULL,
      action_type TEXT NOT NULL DEFAULT 'water',
      performed_by TEXT NOT NULL DEFAULT 'Celular',
      notes TEXT DEFAULT '',
      performed_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (plant_id) REFERENCES user_plants(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS diagnosis_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plant_id INTEGER,
      photo_path TEXT DEFAULT '',
      health_status TEXT NOT NULL DEFAULT 'atencao',
      is_dying INTEGER NOT NULL DEFAULT 0,
      dying_probability INTEGER NOT NULL DEFAULT 0,
      summary TEXT NOT NULL,
      detected_diseases_json TEXT NOT NULL DEFAULT '[]',
      symptoms_json TEXT NOT NULL DEFAULT '[]',
      rescue_plan_json TEXT NOT NULL DEFAULT '[]',
      fertilizer_advice TEXT DEFAULT '',
      sources_used_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (plant_id) REFERENCES user_plants(id) ON DELETE CASCADE
    );

    -- =========================================================================
    -- 3. CELULARES REGISTRADOS E LOGS DE NOTIFICAÇÕES PUSH
    -- =========================================================================
    CREATE TABLE IF NOT EXISTS devices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      expo_push_token TEXT NOT NULL UNIQUE,
      device_name TEXT NOT NULL DEFAULT 'Celular',
      platform TEXT NOT NULL DEFAULT 'android',
      notifications_enabled INTEGER NOT NULL DEFAULT 1,
      reminder_hour INTEGER NOT NULL DEFAULT 8,
      last_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notification_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_id INTEGER,
      plant_id INTEGER,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'sent',
      error_message TEXT DEFAULT '',
      sent_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
      FOREIGN KEY (plant_id) REFERENCES user_plants(id) ON DELETE SET NULL
    );

    -- Índices para buscas rápidas
    CREATE INDEX IF NOT EXISTS idx_species_common ON species(common_name);
    CREATE INDEX IF NOT EXISTS idx_species_category ON species(category);
    CREATE INDEX IF NOT EXISTS idx_user_plants_room ON user_plants(room_id);
    CREATE INDEX IF NOT EXISTS idx_user_plants_next_watering ON user_plants(next_watering_at);
    CREATE INDEX IF NOT EXISTS idx_watering_logs_plant ON watering_logs(plant_id);
    CREATE INDEX IF NOT EXISTS idx_diagnosis_plant ON diagnosis_records(plant_id);
  `);
}

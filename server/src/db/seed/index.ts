import type Database from 'better-sqlite3';
import { SEED_SPECIES } from './species.data';
import { SEED_DISEASES } from './diseases.data';
import { SEED_SYMPTOMS, SEED_SYMPTOM_LINKS } from './symptoms.data';
import { SEED_FERTILIZERS } from './fertilizers.data';

export function seedDatabase(db: Database.Database): void {
  const tx = db.transaction(() => {
    // 1. Seed Species
    const insertSpecies = db.prepare(`
      INSERT OR IGNORE INTO species (
        scientific_name, common_name, other_names, family, category, description,
        watering_interval_days, watering_summer_days, watering_winter_days, watering_guide,
        light_level, light_guide, soil_type, humidity_level, temp_min_c, temp_max_c,
        fertilizer_frequency_days, fertilizer_guide, pruning_guide, propagation_guide,
        toxicity_pets, toxicity_notes, difficulty, common_problems, source
      ) VALUES (
        @scientific_name, @common_name, @other_names, @family, @category, @description,
        @watering_interval_days, @watering_summer_days, @watering_winter_days, @watering_guide,
        @light_level, @light_guide, @soil_type, @humidity_level, @temp_min_c, @temp_max_c,
        @fertilizer_frequency_days, @fertilizer_guide, @pruning_guide, @propagation_guide,
        @toxicity_pets, @toxicity_notes, @difficulty, @common_problems, 'local_seed'
      )
    `);

    for (const sp of SEED_SPECIES) {
      insertSpecies.run({
        ...sp,
        other_names: JSON.stringify(sp.other_names),
        common_problems: JSON.stringify(sp.common_problems),
      });
    }

    // 2. Seed Diseases & Pests
    const insertDisease = db.prepare(`
      INSERT OR IGNORE INTO diseases_pests (
        slug, name, scientific_name, category, severity, is_dying_risk, urgency_hours,
        affected_parts, description, causes, visual_signs, rescue_steps,
        organic_treatments, chemical_treatments, prevention_tips, recommended_fertilizer_note
      ) VALUES (
        @slug, @name, @scientific_name, @category, @severity, @is_dying_risk, @urgency_hours,
        @affected_parts, @description, @causes, @visual_signs, @rescue_steps,
        @organic_treatments, @chemical_treatments, @prevention_tips, @recommended_fertilizer_note
      )
    `);

    for (const d of SEED_DISEASES) {
      insertDisease.run({
        ...d,
        affected_parts: JSON.stringify(d.affected_parts),
        causes: JSON.stringify(d.causes),
        visual_signs: JSON.stringify(d.visual_signs),
        rescue_steps: JSON.stringify(d.rescue_steps),
        organic_treatments: JSON.stringify(d.organic_treatments),
        chemical_treatments: JSON.stringify(d.chemical_treatments),
        prevention_tips: JSON.stringify(d.prevention_tips),
      });
    }

    // 3. Seed Symptoms
    const insertSymptom = db.prepare(`
      INSERT OR IGNORE INTO symptoms (slug, label, plant_part, description)
      VALUES (@slug, @label, @plant_part, @description)
    `);

    for (const sym of SEED_SYMPTOMS) {
      insertSymptom.run(sym);
    }

    // 4. Seed Symptom -> Disease Links
    const findSymptom = db.prepare('SELECT id FROM symptoms WHERE slug = ?');
    const findDisease = db.prepare('SELECT id FROM diseases_pests WHERE slug = ?');
    const insertLink = db.prepare(`
      INSERT OR IGNORE INTO symptom_disease_links (symptom_id, disease_id, weight)
      VALUES (?, ?, ?)
    `);

    for (const link of SEED_SYMPTOM_LINKS) {
      const sym = findSymptom.get(link.symptom_slug) as { id: number } | undefined;
      const dis = findDisease.get(link.disease_slug) as { id: number } | undefined;
      if (sym && dis) {
        insertLink.run(sym.id, dis.id, link.weight);
      }
    }

    // 5. Seed Fertilizers
    const insertFert = db.prepare(`
      INSERT OR IGNORE INTO fertilizers (
        slug, name, npk_ratio, type, target_categories, purpose,
        dosage, frequency_days, application_method, warnings, best_seasons
      ) VALUES (
        @slug, @name, @npk_ratio, @type, @target_categories, @purpose,
        @dosage, @frequency_days, @application_method, @warnings, @best_seasons
      )
    `);

    for (const f of SEED_FERTILIZERS) {
      insertFert.run({
        ...f,
        target_categories: JSON.stringify(f.target_categories),
      });
    }

    // 6. Default starter rooms ONLY on first boot when rooms table is empty
    const roomCount = (db.prepare('SELECT COUNT(*) as cnt FROM rooms').get() as { cnt: number }).cnt;
    if (roomCount === 0) {
      const insertRoom = db.prepare(`
        INSERT INTO rooms (name, icon, light_level, humidity_level, description)
        VALUES (?, ?, ?, ?, ?)
      `);
      insertRoom.run('Sala de Estar', 'sofa', 'luz_indireta', 'media', 'Ambiente interno iluminado por janela, ideal para folhagens tropicais.');
      insertRoom.run('Varanda / Sacada', 'sunny', 'sol_pleno', 'media', 'Boa ventilação e sol direto, ideal para suculentas, ervas e flores.');
      insertRoom.run('Cozinha', 'restaurant', 'meia_sombra', 'media', 'Ótima para temperos próximos à janela e plantas compactas.');
      insertRoom.run('Quarto', 'bed', 'sombra', 'media', 'Plantas resistentes e purificadoras como Espada-de-São-Jorge e Zamioculca.');
    }
  });

  tx();
}

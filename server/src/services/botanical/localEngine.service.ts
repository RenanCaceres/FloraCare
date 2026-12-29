import { getDb } from '../../db/connection';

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
  light_level: string;
  light_guide: string;
  soil_type: string;
  humidity_level: string;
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

function safeJsonArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.map(String);
  if (typeof val !== 'string') return [];
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function normalize(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function hydrateSpecies(row: Record<string, unknown>): SpeciesRecord {
  return {
    id: Number(row.id),
    scientific_name: String(row.scientific_name || ''),
    common_name: String(row.common_name || ''),
    other_names: safeJsonArray(row.other_names),
    family: String(row.family || ''),
    category: String(row.category || 'folhagem'),
    description: String(row.description || ''),
    watering_interval_days: Number(row.watering_interval_days || 4),
    watering_summer_days: Number(row.watering_summer_days || 3),
    watering_winter_days: Number(row.watering_winter_days || 6),
    watering_guide: String(row.watering_guide || ''),
    light_level: String(row.light_level || 'luz_indireta'),
    light_guide: String(row.light_guide || ''),
    soil_type: String(row.soil_type || ''),
    humidity_level: String(row.humidity_level || 'media'),
    temp_min_c: Number(row.temp_min_c ?? 15),
    temp_max_c: Number(row.temp_max_c ?? 30),
    fertilizer_frequency_days: Number(row.fertilizer_frequency_days || 30),
    fertilizer_guide: String(row.fertilizer_guide || ''),
    pruning_guide: String(row.pruning_guide || ''),
    propagation_guide: String(row.propagation_guide || ''),
    toxicity_pets: Boolean(row.toxicity_pets),
    toxicity_notes: String(row.toxicity_notes || ''),
    difficulty: String(row.difficulty || 'facil'),
    common_problems: safeJsonArray(row.common_problems),
    image_url: String(row.image_url || ''),
    source: String(row.source || 'local_seed'),
  };
}

export function hydrateDisease(row: Record<string, unknown>): DiseaseRecord {
  return {
    id: Number(row.id),
    slug: String(row.slug || ''),
    name: String(row.name || ''),
    scientific_name: String(row.scientific_name || ''),
    category: String(row.category || ''),
    severity: (row.severity as DiseaseRecord['severity']) || 'media',
    is_dying_risk: Boolean(row.is_dying_risk),
    urgency_hours: Number(row.urgency_hours || 72),
    affected_parts: safeJsonArray(row.affected_parts),
    description: String(row.description || ''),
    causes: safeJsonArray(row.causes),
    visual_signs: safeJsonArray(row.visual_signs),
    rescue_steps: safeJsonArray(row.rescue_steps),
    organic_treatments: safeJsonArray(row.organic_treatments),
    chemical_treatments: safeJsonArray(row.chemical_treatments),
    prevention_tips: safeJsonArray(row.prevention_tips),
    recommended_fertilizer_note: String(row.recommended_fertilizer_note || ''),
  };
}

export function hydrateFertilizer(row: Record<string, unknown>): FertilizerRecord {
  return {
    id: Number(row.id),
    slug: String(row.slug || ''),
    name: String(row.name || ''),
    npk_ratio: String(row.npk_ratio || ''),
    type: String(row.type || 'organico'),
    target_categories: safeJsonArray(row.target_categories),
    purpose: String(row.purpose || ''),
    dosage: String(row.dosage || ''),
    frequency_days: Number(row.frequency_days || 30),
    application_method: String(row.application_method || ''),
    warnings: String(row.warnings || ''),
    best_seasons: String(row.best_seasons || ''),
  };
}

export function findLocalSpeciesMatches(terms: string[]): SpeciesRecord[] {
  const db = getDb();
  const cleanTerms = terms.map(normalize).filter((t) => t.length >= 2);
  if (cleanTerms.length === 0) return [];

  const allRows = db.prepare('SELECT * FROM species').all() as Array<Record<string, unknown>>;
  const scored: Array<{ species: SpeciesRecord; score: number }> = [];

  for (const row of allRows) {
    const sp = hydrateSpecies(row);
    const sciNorm = normalize(sp.scientific_name);
    const comNorm = normalize(sp.common_name);
    const othersNorm = sp.other_names.map(normalize);
    const genusNorm = sciNorm.split(' ')[0] || '';

    let bestScore = 0;
    for (const term of cleanTerms) {
      if (sciNorm === term || comNorm === term || othersNorm.includes(term)) {
        bestScore = Math.max(bestScore, 100);
      } else if (sciNorm.includes(term) || term.includes(sciNorm) || comNorm.includes(term)) {
        bestScore = Math.max(bestScore, 80);
      } else if (othersNorm.some((o) => o.includes(term) || term.includes(o))) {
        bestScore = Math.max(bestScore, 75);
      } else if (genusNorm.length >= 4 && term.startsWith(genusNorm)) {
        bestScore = Math.max(bestScore, 55);
      }
    }

    if (bestScore > 0) {
      scored.push({ species: sp, score: bestScore });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((s) => s.species);
}

export function getFertilizersForCategory(category: string): FertilizerRecord[] {
  const db = getDb();
  const all = db.prepare('SELECT * FROM fertilizers').all() as Array<Record<string, unknown>>;
  const hydrated = all.map(hydrateFertilizer);
  const cat = normalize(category || 'folhagem');

  const direct = hydrated.filter((f) => f.target_categories.map(normalize).includes(cat));
  return direct.length > 0 ? direct.slice(0, 4) : hydrated.slice(0, 3);
}

export function upsertEnrichedSpecies(input: {
  scientific_name: string;
  common_name: string;
  other_names?: string[];
  family?: string;
  category?: string;
  description?: string;
  watering_interval_days?: number;
  watering_summer_days?: number;
  watering_winter_days?: number;
  watering_guide?: string;
  light_level?: string;
  light_guide?: string;
  soil_type?: string;
  humidity_level?: string;
  temp_min_c?: number;
  temp_max_c?: number;
  fertilizer_frequency_days?: number;
  fertilizer_guide?: string;
  pruning_guide?: string;
  propagation_guide?: string;
  toxicity_pets?: boolean;
  toxicity_notes?: string;
  difficulty?: string;
  common_problems?: string[];
  image_url?: string;
  source?: string;
}): SpeciesRecord {
  const db = getDb();
  const existing = db
    .prepare('SELECT * FROM species WHERE LOWER(scientific_name) = LOWER(?)')
    .get(input.scientific_name.trim()) as Record<string, unknown> | undefined;

  if (existing) {
    // Update image_url if missing
    if (!existing.image_url && input.image_url) {
      db.prepare('UPDATE species SET image_url = ? WHERE id = ?').run(input.image_url, existing.id);
      existing.image_url = input.image_url;
    }
    return hydrateSpecies(existing);
  }

  const res = db
    .prepare(`
      INSERT INTO species (
        scientific_name, common_name, other_names, family, category, description,
        watering_interval_days, watering_summer_days, watering_winter_days, watering_guide,
        light_level, light_guide, soil_type, humidity_level, temp_min_c, temp_max_c,
        fertilizer_frequency_days, fertilizer_guide, pruning_guide, propagation_guide,
        toxicity_pets, toxicity_notes, difficulty, common_problems, image_url, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      input.scientific_name.trim(),
      input.common_name.trim() || input.scientific_name.trim(),
      JSON.stringify(input.other_names || []),
      input.family || '',
      input.category || 'folhagem',
      input.description || '',
      Math.max(1, Math.min(30, Math.round(input.watering_interval_days || 4))),
      Math.max(1, Math.min(30, Math.round(input.watering_summer_days || 3))),
      Math.max(1, Math.min(45, Math.round(input.watering_winter_days || 7))),
      input.watering_guide || 'Verifique os 2 cm superiores do substrato antes de regar.',
      input.light_level || 'luz_indireta',
      input.light_guide || 'Luz indireta brilhante.',
      input.soil_type || 'Substrato leve e bem drenável.',
      input.humidity_level || 'media',
      input.temp_min_c ?? 15,
      input.temp_max_c ?? 30,
      Math.max(7, Math.min(120, Math.round(input.fertilizer_frequency_days || 30))),
      input.fertilizer_guide || 'NPK 10-10-10 ou húmus de minhoca mensalmente na primavera e verão.',
      input.pruning_guide || 'Remova folhas secas ou amareladas na base.',
      input.propagation_guide || 'Estaquia ou divisão de touceira.',
      input.toxicity_pets ? 1 : 0,
      input.toxicity_notes || 'Confirme toxicidade antes de deixar ao alcance de pets.',
      input.difficulty || 'moderada',
      JSON.stringify(input.common_problems || []),
      input.image_url || '',
      input.source || 'api_enriched'
    );

  const created = db
    .prepare('SELECT * FROM species WHERE id = ?')
    .get(res.lastInsertRowid) as Record<string, unknown>;

  return hydrateSpecies(created);
}

export interface LocalSymptomDiagnosis {
  health_status: 'saudavel' | 'atencao' | 'doente' | 'critico';
  is_dying: boolean;
  dying_probability: number;
  can_be_saved: boolean;
  urgency_label: string;
  summary: string;
  matches: Array<{
    disease: DiseaseRecord;
    score: number;
    confidence: number;
    matched_symptoms: string[];
  }>;
  rescue_plan: string[];
  fertilizer_advice: string;
  prevention_tips: string[];
}

export function diagnoseSymptomsLocally(symptomSlugs: string[]): LocalSymptomDiagnosis {
  const db = getDb();
  const uniqueSlugs = [...new Set(symptomSlugs.filter(Boolean))];

  if (uniqueSlugs.length === 0) {
    return {
      health_status: 'saudavel',
      is_dying: false,
      dying_probability: 0,
      can_be_saved: true,
      urgency_label: 'Rotina preventiva',
      summary: 'Nenhum sintoma de doença ou estresse foi selecionado. Mantenha o calendário de rega e adubação em dia.',
      matches: [],
      rescue_plan: ['Continue observando folhas novas e testando a umidade do solo antes de regar.'],
      fertilizer_advice: 'Siga a adubação de manutenção mensal na primavera e verão.',
      prevention_tips: ['Limpe o pó das folhas mensalmente e garanta boa circulação de ar.'],
    };
  }

  const placeholders = uniqueSlugs.map(() => '?').join(',');
  const rows = db
    .prepare(`
      SELECT
        d.*,
        s.label AS matched_symptom_label,
        l.weight AS link_weight
      FROM symptom_disease_links l
      JOIN symptoms s ON s.id = l.symptom_id
      JOIN diseases_pests d ON d.id = l.disease_id
      WHERE s.slug IN (${placeholders})
    `)
    .all(...uniqueSlugs) as Array<Record<string, unknown>>;

  const grouped = new Map<
    number,
    { disease: DiseaseRecord; score: number; matchedSymptoms: string[] }
  >();

  for (const r of rows) {
    const id = Number(r.id);
    const weight = Number(r.link_weight || 1);
    const label = String(r.matched_symptom_label || '');
    const existing = grouped.get(id);
    if (existing) {
      existing.score += weight;
      if (!existing.matchedSymptoms.includes(label)) {
        existing.matchedSymptoms.push(label);
      }
    } else {
      grouped.set(id, {
        disease: hydrateDisease(r),
        score: weight,
        matchedSymptoms: [label],
      });
    }
  }

  const maxPossible = Math.max(3, uniqueSlugs.length * 2.5);
  const matches = [...grouped.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((m) => ({
      disease: m.disease,
      score: Number(m.score.toFixed(2)),
      confidence: Math.min(98, Math.max(35, Math.round((m.score / maxPossible) * 100 + 25))),
      matched_symptoms: m.matchedSymptoms,
    }));

  const top = matches[0];
  if (!top) {
    return {
      health_status: 'atencao',
      is_dying: false,
      dying_probability: 15,
      can_be_saved: true,
      urgency_label: 'Atenção preventiva',
      summary: 'Os sintomas informados precisam de acompanhamento mais próximo. Envie uma foto nítida para análise complementar com IA.',
      matches: [],
      rescue_plan: [
        'Verifique se o substrato está encharcado ou seco demais.',
        'Inspecione o verso das folhas em busca de pragas pequenas.',
        'Confira se a luminosidade do cômodo combina com a espécie.'
      ],
      fertilizer_advice: 'Evite adubar até descobrir a causa do estresse.',
      prevention_tips: ['Mantenha regas regulares testando a terra com o dedo.'],
    };
  }

  const hasCritical = matches.some((m) => m.disease.severity === 'critica' && m.score >= 2.2);
  const hasDyingRisk = matches.some((m) => m.disease.is_dying_risk && m.score >= 2.0);
  const hasHigh = matches.some((m) => m.disease.severity === 'alta' && m.score >= 2.0);

  let health_status: LocalSymptomDiagnosis['health_status'] = 'atencao';
  let dying_probability = 15;
  let urgency_label = 'Moderada (agir nos próximos dias)';

  if (hasCritical) {
    health_status = 'critico';
    dying_probability = Math.min(92, Math.round(60 + top.score * 6));
    urgency_label = `EMERGÊNCIA — agir em até ${top.disease.urgency_hours}h`;
  } else if (hasDyingRisk || hasHigh) {
    health_status = 'doente';
    dying_probability = Math.min(70, Math.round(35 + top.score * 6));
    urgency_label = `Alta urgência — agir em até ${top.disease.urgency_hours}h`;
  } else if (top.disease.severity === 'media') {
    health_status = 'doente';
    dying_probability = 25;
    urgency_label = 'Atenção — iniciar tratamento esta semana';
  }

  const summary = `Principal suspeita estruturada: ${top.disease.name} (${top.confidence}% de compatibilidade com os sintomas: ${top.matched_symptoms.join(', ')}). ${top.disease.description}`;

  return {
    health_status,
    is_dying: hasCritical || (hasDyingRisk && dying_probability >= 55),
    dying_probability,
    can_be_saved: dying_probability < 95,
    urgency_label,
    summary,
    matches,
    rescue_plan: top.disease.rescue_steps,
    fertilizer_advice: top.disease.recommended_fertilizer_note || 'Aguarde sinais de recuperação antes de adubar.',
    prevention_tips: top.disease.prevention_tips,
  };
}

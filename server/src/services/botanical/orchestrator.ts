import { getDb } from '../../db/connection';
import { identifySpeciesWithPlantNet, identifyDiseaseWithPlantNet } from './plantnet.service';
import { lookupINaturalist } from './inaturalist.service';
import { matchGbifSpecies } from './gbif.service';
import { lookupPerenualSpecies, searchPerenualDiseases } from './perenual.service';
import { lookupTreflePlant } from './trefle.service';
import { runAiPlantIdentification, runAiPlantDiagnosis } from './ai.service';
import {
  findLocalSpeciesMatches,
  getFertilizersForCategory,
  upsertEnrichedSpecies,
  diagnoseSymptomsLocally,
  type SpeciesRecord,
  type FertilizerRecord,
} from './localEngine.service';

export interface UnifiedIdentificationResponse {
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
  taxonomy: {
    family: string;
    genus: string;
    wikipedia_url?: string;
  };
}

export async function identifyPlantOrchestrated(params: {
  imageBuffer?: Buffer;
  mimeType?: string;
  organ?: string;
  hintQuery?: string;
}): Promise<UnifiedIdentificationResponse> {
  const sourcesUsed: string[] = ['base_estruturada_local'];
  const candidates: UnifiedIdentificationResponse['candidates'] = [];

  // 1. Photo recognition with Pl@ntNet v2 (free 500/day)
  let plantNetResult = null;
  if (params.imageBuffer && params.mimeType) {
    plantNetResult = await identifySpeciesWithPlantNet(params.imageBuffer, params.mimeType, params.organ);
    if (plantNetResult && plantNetResult.candidates.length > 0) {
      sourcesUsed.push('plantnet_v2');
      for (const c of plantNetResult.candidates) {
        candidates.push({
          scientific_name: c.scientificName,
          common_name: c.commonNames[0] || c.scientificName,
          score: c.score,
          source: 'plantnet',
        });
      }
    }
  }

  // Gather lookup names
  const topPlantNet = plantNetResult?.candidates[0];
  const searchTerms = [
    topPlantNet?.scientificName,
    ...(topPlantNet?.commonNames || []),
    params.hintQuery,
  ].filter((x): x is string => Boolean(x && x.trim()));

  // 2. Parallel enrichment across Local SQLite + iNaturalist (no key!) + GBIF (no key!) + Perenual + Trefle
  const primaryQuery = topPlantNet?.scientificName || params.hintQuery || '';

  const [localMatches, inatData, gbifData, perenualData, trefleData] = await Promise.all([
    Promise.resolve(findLocalSpeciesMatches(searchTerms)),
    primaryQuery ? lookupINaturalist(primaryQuery) : Promise.resolve(null),
    primaryQuery ? matchGbifSpecies(primaryQuery) : Promise.resolve(null),
    primaryQuery ? lookupPerenualSpecies(primaryQuery) : Promise.resolve(null),
    primaryQuery ? lookupTreflePlant(primaryQuery) : Promise.resolve(null),
  ]);

  if (inatData) sourcesUsed.push('inaturalist_ptbr');
  if (gbifData) sourcesUsed.push('gbif_taxonomy');
  if (perenualData) sourcesUsed.push('perenual_v2');
  if (trefleData) sourcesUsed.push('trefle_v1');

  for (const lm of localMatches) {
    if (!candidates.some((c) => c.scientific_name.toLowerCase() === lm.scientific_name.toLowerCase())) {
      candidates.push({
        scientific_name: lm.scientific_name,
        common_name: lm.common_name,
        score: 85,
        source: 'local_kb',
      });
    }
  }

  // 3. AI Vision + Synthesis (Gemini free tier / OpenAI) combining photo + all external botanical evidence!
  const aiResponse = await runAiPlantIdentification(params.imageBuffer, params.mimeType, {
    hint_query: params.hintQuery || null,
    plantnet_top_candidates: plantNetResult?.candidates.slice(0, 3) || [],
    inaturalist: inatData,
    gbif: gbifData,
    perenual: perenualData,
    trefle: trefleData,
    local_kb_match: localMatches[0] || null,
  });

  if (aiResponse) {
    sourcesUsed.push(`ia_${aiResponse.provider}`);
  }

  // 4. If AI discovered a species name and we didn't have iNaturalist/Local yet (e.g. photo without Pl@ntNet key), enrich NOW!
  let finalLocal = localMatches[0] || null;
  let finalInat = inatData;
  let finalGbif = gbifData;

  if (aiResponse && !primaryQuery) {
    const aiTerms = [aiResponse.result.scientific_name, aiResponse.result.common_name];
    const postLocal = findLocalSpeciesMatches(aiTerms);
    if (postLocal[0]) finalLocal = postLocal[0];

    const [postInat, postGbif] = await Promise.all([
      lookupINaturalist(aiResponse.result.scientific_name),
      matchGbifSpecies(aiResponse.result.scientific_name),
    ]);
    if (postInat) {
      finalInat = postInat;
      if (!sourcesUsed.includes('inaturalist_ptbr')) sourcesUsed.push('inaturalist_ptbr');
    }
    if (postGbif) {
      finalGbif = postGbif;
      if (!sourcesUsed.includes('gbif_taxonomy')) sourcesUsed.push('gbif_taxonomy');
    }
  }

  // 5. Build canonical unified species record & persist/enrich into local SQLite KB
  let resolvedSpecies: SpeciesRecord;
  let confidence = topPlantNet?.score || 75;
  let initialHealthObs = 'Nenhuma anomalia grave aparente na avaliação inicial.';

  if (aiResponse) {
    const ai = aiResponse.result;
    confidence = Math.max(ai.confidence || 70, topPlantNet?.score || 0);
    initialHealthObs = ai.initial_health_observation || initialHealthObs;

    // If matched in our curated local DB, merge best fields; otherwise auto-save to local DB!
    if (finalLocal) {
      resolvedSpecies = {
        ...finalLocal,
        image_url: finalLocal.image_url || finalInat?.imageUrl || perenualData?.imageUrl || trefleData?.imageUrl || '',
      };
    } else {
      resolvedSpecies = upsertEnrichedSpecies({
        scientific_name: finalGbif?.canonicalName || ai.scientific_name,
        common_name: ai.common_name || finalInat?.commonNamePtBr || ai.scientific_name,
        other_names: ai.other_names,
        family: finalGbif?.family || ai.family || topPlantNet?.family || trefleData?.family || '',
        category: ai.category,
        description: ai.description,
        watering_interval_days: perenualData?.wateringBenchmarkDays || ai.watering_interval_days,
        watering_summer_days: ai.watering_summer_days,
        watering_winter_days: ai.watering_winter_days,
        watering_guide: ai.watering_guide,
        light_level: ai.light_level,
        light_guide: ai.light_guide,
        soil_type: ai.soil_type,
        humidity_level: ai.humidity_level,
        temp_min_c: ai.temp_min_c,
        temp_max_c: ai.temp_max_c,
        fertilizer_frequency_days: ai.fertilizer_frequency_days,
        fertilizer_guide: ai.fertilizer_guide,
        pruning_guide: ai.pruning_guide,
        propagation_guide: ai.propagation_guide,
        toxicity_pets: ai.toxicity_pets,
        toxicity_notes: ai.toxicity_notes,
        difficulty: ai.difficulty,
        common_problems: ai.common_problems,
        image_url: finalInat?.imageUrl || perenualData?.imageUrl || trefleData?.imageUrl || '',
        source: `api_${aiResponse.provider}`,
      });
    }
  } else if (finalLocal) {
    resolvedSpecies = {
      ...finalLocal,
      image_url: finalLocal.image_url || finalInat?.imageUrl || perenualData?.imageUrl || '',
    };
    confidence = Math.max(topPlantNet?.score || 0, 82);
  } else if (topPlantNet || finalInat || perenualData) {
    const sciName =
      finalGbif?.canonicalName ||
      topPlantNet?.scientificName ||
      finalInat?.scientificName ||
      perenualData?.scientificName ||
      params.hintQuery ||
      'Espécie não catalogada';
    const commonName =
      finalInat?.commonNamePtBr ||
      topPlantNet?.commonNames[0] ||
      perenualData?.commonName ||
      sciName;

    resolvedSpecies = upsertEnrichedSpecies({
      scientific_name: sciName,
      common_name: commonName,
      other_names: topPlantNet?.commonNames || [],
      family: finalGbif?.family || topPlantNet?.family || trefleData?.family || '',
      description:
        perenualData?.description ||
        `Espécie identificada via APIs botânicas gratuitas (${sourcesUsed.join(', ')}). Configure GEMINI_API_KEY no servidor para gerar guias hiper-personalizados em português.`,
      watering_interval_days: perenualData?.wateringBenchmarkDays || 4,
      light_guide: perenualData?.sunlight?.length
        ? `Luz sugerida (Perenual): ${perenualData.sunlight.join(', ')}`
        : 'Luz indireta brilhante (ajuste conforme a resposta da planta).',
      toxicity_pets: perenualData?.poisonousToPets ?? false,
      image_url: finalInat?.imageUrl || perenualData?.imageUrl || trefleData?.imageUrl || '',
      source: 'api_botanical',
    });
    confidence = topPlantNet?.score || 68;
  } else {
    throw new Error(
      'Não foi possível identificar a planta. Para identificação por foto, configure ao menos GEMINI_API_KEY (gratuito no Google AI Studio) ou PLANTNET_API_KEY (gratuito) no arquivo server/.env, ou informe um nome para buscar na base estruturada.'
    );
  }

  const fertilizers = getFertilizersForCategory(resolvedSpecies.category);

  if (
    !candidates.some(
      (c) => c.scientific_name.toLowerCase() === resolvedSpecies.scientific_name.toLowerCase()
    )
  ) {
    candidates.unshift({
      scientific_name: resolvedSpecies.scientific_name,
      common_name: resolvedSpecies.common_name,
      score: confidence,
      source: sourcesUsed[sourcesUsed.length - 1] || 'local_kb',
    });
  }

  return {
    species: resolvedSpecies,
    confidence,
    initial_health_observation: initialHealthObs,
    recommended_fertilizers: fertilizers,
    candidates: candidates.slice(0, 5),
    sources_used: [...new Set(sourcesUsed)],
    taxonomy: {
      family: resolvedSpecies.family || finalGbif?.family || '',
      genus: finalGbif?.genus || resolvedSpecies.scientific_name.split(' ')[0] || '',
      wikipedia_url: finalInat?.wikipediaUrl || '',
    },
  };
}

export interface UnifiedDiagnosisResponse {
  diagnosis_id: number;
  health_status: 'saudavel' | 'atencao' | 'doente' | 'critico';
  is_dying: boolean;
  dying_probability: number;
  can_be_saved: boolean;
  urgency_label: string;
  summary: string;
  detected_issues: Array<{
    name: string;
    category: string;
    confidence: number;
    severity: 'baixa' | 'media' | 'alta' | 'critica';
    causes: string[];
    organic_treatments: string[];
    chemical_treatments: string[];
  }>;
  rescue_plan: string[];
  watering_adjustment_advice: string;
  fertilizer_advice: string;
  prevention_tips: string[];
  sources_used: string[];
  photo_path: string;
}

export async function diagnosePlantOrchestrated(params: {
  imageBuffer?: Buffer;
  mimeType?: string;
  savedPhotoPath?: string;
  symptomSlugs?: string[];
  plantId?: number;
  speciesName?: string;
  notes?: string;
}): Promise<UnifiedDiagnosisResponse> {
  const db = getDb();
  const sourcesUsed: string[] = ['base_estruturada_local'];

  // Load plant context if linked
  let plantContext: Record<string, unknown> | null = null;
  if (params.plantId) {
    const p = db
      .prepare(`
        SELECT up.*, r.name AS room_name, r.light_level AS room_light, s.common_name AS kb_species_name,
               s.watering_interval_days AS ideal_watering_days, s.light_level AS ideal_light
        FROM user_plants up
        LEFT JOIN rooms r ON r.id = up.room_id
        LEFT JOIN species s ON s.id = up.species_id
        WHERE up.id = ?
      `)
      .get(params.plantId) as Record<string, unknown> | undefined;
    if (p) plantContext = p;
  }

  // 1. Deterministic Local Structured Engine + Pl@ntNet Disease API + Perenual Disease lookup in parallel
  const symptomSlugs = params.symptomSlugs || [];
  const localDiagnosis = diagnoseSymptomsLocally(symptomSlugs);

  const [plantNetDiseases, perenualDiseases] = await Promise.all([
    params.imageBuffer && params.mimeType
      ? identifyDiseaseWithPlantNet(params.imageBuffer, params.mimeType, 'leaf')
      : Promise.resolve(null),
    localDiagnosis.matches[0]?.disease.scientific_name
      ? searchPerenualDiseases(localDiagnosis.matches[0].disease.name.split(' ')[0])
      : Promise.resolve([]),
  ]);

  if (plantNetDiseases && plantNetDiseases.candidates.length > 0) {
    sourcesUsed.push('plantnet_diseases_v2');
  }
  if (perenualDiseases.length > 0) {
    sourcesUsed.push('perenual_diseases');
  }

  // 2. AI Pathologist Vision + Structured Synthesis
  const aiResult = await runAiPlantDiagnosis(params.imageBuffer, params.mimeType, {
    plant_info: plantContext,
    species_name: params.speciesName || plantContext?.species_name || null,
    user_notes: params.notes || null,
    selected_symptoms: symptomSlugs,
    local_kb_diagnosis: {
      health_status: localDiagnosis.health_status,
      is_dying: localDiagnosis.is_dying,
      top_matches: localDiagnosis.matches.map((m) => ({
        name: m.disease.name,
        category: m.disease.category,
        severity: m.disease.severity,
        confidence: m.confidence,
        matched_symptoms: m.matched_symptoms,
        rescue_steps: m.disease.rescue_steps,
      })),
    },
    plantnet_disease_candidates: plantNetDiseases?.candidates || [],
    perenual_diseases: perenualDiseases,
  });

  let finalResult: Omit<UnifiedDiagnosisResponse, 'diagnosis_id' | 'sources_used' | 'photo_path'>;

  if (aiResult) {
    sourcesUsed.push(`ia_${aiResult.provider}`);
    const ai = aiResult.result;
    finalResult = {
      health_status: ai.health_status,
      is_dying: Boolean(ai.is_dying),
      dying_probability: Math.max(0, Math.min(100, Math.round(ai.dying_probability || 0))),
      can_be_saved: ai.can_be_saved !== false,
      urgency_label: ai.urgency_label || 'Acompanhar evolução',
      summary: ai.summary,
      detected_issues: ai.detected_issues || [],
      rescue_plan: ai.rescue_plan || [],
      watering_adjustment_advice:
        ai.watering_adjustment_advice || 'Teste a umidade dos primeiros 2 cm do solo antes da próxima rega.',
      fertilizer_advice: ai.fertilizer_advice || localDiagnosis.fertilizer_advice,
      prevention_tips: ai.prevention_tips || [],
    };
  } else {
    // Fallback combining Local Structured Engine + Pl@ntNet Diseases API cleanly!
    const detectedIssues = localDiagnosis.matches.map((m) => ({
      name: m.disease.name,
      category: m.disease.category,
      confidence: m.confidence,
      severity: m.disease.severity,
      causes: m.disease.causes,
      organic_treatments: m.disease.organic_treatments,
      chemical_treatments: m.disease.chemical_treatments,
    }));

    if (plantNetDiseases?.candidates.length) {
      for (const pd of plantNetDiseases.candidates.slice(0, 2)) {
        detectedIssues.push({
          name: `${pd.name} (Pl@ntNet)`,
          category: pd.categories[0] || 'fungo',
          confidence: pd.score,
          severity: pd.score >= 60 ? 'alta' : 'media',
          causes: ['Detectado visualmente pela API Pl@ntNet Diseases'],
          organic_treatments: ['Isolar planta, remover folhas severamente afetadas e melhorar ventilação'],
          chemical_treatments: ['Avaliar fungicida/tratamento específico conforme evolução'],
        });
      }
    }

    if (detectedIssues.length === 0 && params.imageBuffer && symptomSlugs.length === 0) {
      finalResult = {
        health_status: 'atencao',
        is_dying: false,
        dying_probability: 20,
        can_be_saved: true,
        urgency_label: 'Selecione sintomas ou ative a IA no .env',
        summary:
          'Foto recebida! Como nenhuma chave de IA (GEMINI_API_KEY / OPENAI_API_KEY) ou Pl@ntNet está configurada no servidor ainda, marque os sintomas visuais abaixo para obter o diagnóstico completo pela base botânica estruturada.',
        detected_issues: [],
        rescue_plan: [
          'Marque os sintomas observados na aba de Sintomas para diagnóstico imediato offline.',
          'Configure GEMINI_API_KEY (gratuito) no server/.env para diagnóstico visual automático por foto.',
        ],
        watering_adjustment_advice: 'Verifique se o substrato está muito seco ou encharcado.',
        fertilizer_advice: 'Não adube enquanto não confirmar a causa.',
        prevention_tips: ['Mantenha boa ventilação e drenagem no vaso.'],
      };
    } else {
      finalResult = {
        health_status:
          detectedIssues.length > 0 && localDiagnosis.health_status === 'saudavel'
            ? 'doente'
            : localDiagnosis.health_status,
        is_dying: localDiagnosis.is_dying,
        dying_probability: localDiagnosis.dying_probability,
        can_be_saved: localDiagnosis.can_be_saved,
        urgency_label: localDiagnosis.urgency_label,
        summary: localDiagnosis.summary,
        detected_issues: detectedIssues,
        rescue_plan: localDiagnosis.rescue_plan,
        watering_adjustment_advice:
          localDiagnosis.matches[0]?.disease.slug === 'podridao-radicular'
            ? 'SUSPENDA as regas imediatamente e troque o substrato encharcado!'
            : localDiagnosis.matches[0]?.disease.slug === 'desidratacao-severa'
              ? 'Hidrate por imersão imediatamente e reduza o intervalo de rega no app.'
              : 'Mantenha regas equilibradas sempre testando o solo com o dedo antes.',
        fertilizer_advice: localDiagnosis.fertilizer_advice,
        prevention_tips: localDiagnosis.prevention_tips,
      };
    }
  }

  // 3. Persist diagnosis record & update plant health_status if linked!
  const insertRes = db
    .prepare(`
      INSERT INTO diagnosis_records (
        plant_id, photo_path, health_status, is_dying, dying_probability,
        summary, detected_diseases_json, symptoms_json, rescue_plan_json,
        fertilizer_advice, sources_used_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      params.plantId ?? null,
      params.savedPhotoPath || '',
      finalResult.health_status,
      finalResult.is_dying ? 1 : 0,
      finalResult.dying_probability,
      finalResult.summary,
      JSON.stringify(finalResult.detected_issues),
      JSON.stringify(symptomSlugs),
      JSON.stringify(finalResult.rescue_plan),
      finalResult.fertilizer_advice,
      JSON.stringify([...new Set(sourcesUsed)])
    );

  if (params.plantId) {
    db.prepare(`
      UPDATE user_plants
      SET health_status = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(finalResult.health_status, params.plantId);
  }

  return {
    diagnosis_id: Number(insertRes.lastInsertRowid),
    ...finalResult,
    sources_used: [...new Set(sourcesUsed)],
    photo_path: params.savedPhotoPath || '',
  };
}

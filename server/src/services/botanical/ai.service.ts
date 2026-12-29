import { env } from '../../config/env';

export interface AiIdentificationResult {
  scientific_name: string;
  common_name: string;
  other_names: string[];
  family: string;
  category: 'folhagem' | 'flor' | 'suculenta' | 'cacto' | 'orquidea' | 'erva' | 'frutifera' | 'trepadeira' | 'palmeira';
  confidence: number;
  description: string;
  watering_interval_days: number;
  watering_summer_days: number;
  watering_winter_days: number;
  watering_guide: string;
  light_level: 'sol_pleno' | 'meia_sombra' | 'luz_indireta' | 'sombra';
  light_guide: string;
  soil_type: string;
  humidity_level: 'baixa' | 'media' | 'alta';
  temp_min_c: number;
  temp_max_c: number;
  fertilizer_frequency_days: number;
  fertilizer_guide: string;
  recommended_npk: string;
  pruning_guide: string;
  propagation_guide: string;
  toxicity_pets: boolean;
  toxicity_notes: string;
  difficulty: 'facil' | 'moderada' | 'dificil';
  common_problems: string[];
  initial_health_observation: string;
}

export interface AiDiagnosisIssue {
  name: string;
  category: string;
  confidence: number;
  severity: 'baixa' | 'media' | 'alta' | 'critica';
  causes: string[];
  organic_treatments: string[];
  chemical_treatments: string[];
}

export interface AiDiagnosisResult {
  health_status: 'saudavel' | 'atencao' | 'doente' | 'critico';
  is_dying: boolean;
  dying_probability: number;
  can_be_saved: boolean;
  urgency_label: string;
  summary: string;
  detected_issues: AiDiagnosisIssue[];
  rescue_plan: string[];
  watering_adjustment_advice: string;
  fertilizer_advice: string;
  prevention_tips: string[];
}

function stripJsonFence(text: string): string {
  const cleaned = text.trim();
  const match = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return (match ? match[1] : cleaned).trim();
}

async function callGeminiJson<T>(
  prompt: string,
  imageBase64?: string,
  mimeType?: string
): Promise<T | null> {
  const apiKey = env.GEMINI_API_KEY.trim();
  if (!apiKey) return null;

  const model = env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const parts: Array<Record<string, unknown>> = [{ text: prompt }];
  if (imageBase64 && mimeType) {
    parts.push({
      inline_data: {
        mime_type: mimeType,
        data: imageBase64,
      },
    });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 35000);

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.warn(`[Gemini] HTTP ${response.status}: ${errText.slice(0, 250)}`);
      return null;
    }

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;

    return JSON.parse(stripJsonFence(rawText)) as T;
  } catch (error) {
    console.warn('[Gemini] Erro na chamada:', (error as Error).message);
    return null;
  }
}

async function callOpenAiJson<T>(
  prompt: string,
  imageBase64?: string,
  mimeType?: string
): Promise<T | null> {
  const apiKey = env.OPENAI_API_KEY.trim();
  if (!apiKey) return null;

  const model = env.OPENAI_MODEL || 'gpt-4o-mini';
  const content: Array<Record<string, unknown>> = [{ type: 'text', text: prompt }];
  if (imageBase64 && mimeType) {
    content.push({
      type: 'image_url',
      image_url: {
        url: `data:${mimeType};base64,${imageBase64}`,
      },
    });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 35000);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: 'Você é um engenheiro agrônomo e botânico especialista em plantas ornamentais, hortas caseiras, fitopatologia e jardinagem brasileira. Responda SEMPRE em JSON válido em Português do Brasil.',
          },
          { role: 'user', content },
        ],
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.warn(`[OpenAI] HTTP ${response.status}: ${errText.slice(0, 250)}`);
      return null;
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawText = data.choices?.[0]?.message?.content;
    if (!rawText) return null;

    return JSON.parse(stripJsonFence(rawText)) as T;
  } catch (error) {
    console.warn('[OpenAI] Erro na chamada:', (error as Error).message);
    return null;
  }
}

export async function runAiPlantIdentification(
  imageBuffer: Buffer | undefined,
  mimeType: string | undefined,
  externalContext: Record<string, unknown>
): Promise<{ result: AiIdentificationResult; provider: 'gemini' | 'openai' } | null> {
  const prompt = `Analise a planta (foto anexada, se houver) combinada com as evidências das APIs botânicas abaixo e gere uma ficha botânica estruturada completa em Português do Brasil.

Evidências externas já coletadas (Pl@ntNet, iNaturalist, GBIF, Perenual, Base Local):
${JSON.stringify(externalContext, null, 2)}

Retorne EXCLUSIVAMENTE um objeto JSON com exatamente estas chaves:
{
  "scientific_name": "Nome científico completo",
  "common_name": "Nome popular mais usado no Brasil",
  "other_names": ["outro nome 1", "outro nome 2"],
  "family": "Família botânica",
  "category": "folhagem" | "flor" | "suculenta" | "cacto" | "orquidea" | "erva" | "frutifera" | "trepadeira" | "palmeira",
  "confidence": 0-100,
  "description": "Descrição clara e útil da planta (2-3 frases)",
  "watering_interval_days": número inteiro recomendado de dias entre regas (ex: 4),
  "watering_summer_days": número inteiro no verão,
  "watering_winter_days": número inteiro no inverno,
  "watering_guide": "Como regar corretamente e testar umidade do substrato",
  "light_level": "sol_pleno" | "meia_sombra" | "luz_indireta" | "sombra",
  "light_guide": "Orientação prática de luminosidade e janela",
  "soil_type": "Mistura ideal de substrato/drenagem",
  "humidity_level": "baixa" | "media" | "alta",
  "temp_min_c": inteiro,
  "temp_max_c": inteiro,
  "fertilizer_frequency_days": inteiro (ex: 30),
  "fertilizer_guide": "Qual adubo usar (NPK e opção orgânica), dosagem e como aplicar",
  "recommended_npk": "Ex: NPK 10-10-10 ou Húmus de Minhoca",
  "pruning_guide": "Como e quando podar",
  "propagation_guide": "Como fazer mudas",
  "toxicity_pets": true ou false,
  "toxicity_notes": "Explicação sobre segurança para cães, gatos e crianças",
  "difficulty": "facil" | "moderada" | "dificil",
  "common_problems": ["problema comum 1", "problema comum 2"],
  "initial_health_observation": "Observação rápida sobre o estado aparente da planta na foto (saudável ou se há sinal de alerta)"
}`;

  const imageBase64 = imageBuffer ? imageBuffer.toString('base64') : undefined;

  const geminiResult = await callGeminiJson<AiIdentificationResult>(prompt, imageBase64, mimeType);
  if (geminiResult?.scientific_name) {
    return { result: geminiResult, provider: 'gemini' };
  }

  const openaiResult = await callOpenAiJson<AiIdentificationResult>(prompt, imageBase64, mimeType);
  if (openaiResult?.scientific_name) {
    return { result: openaiResult, provider: 'openai' };
  }

  return null;
}

export async function runAiPlantDiagnosis(
  imageBuffer: Buffer | undefined,
  mimeType: string | undefined,
  diagnosticContext: Record<string, unknown>
): Promise<{ result: AiDiagnosisResult; provider: 'gemini' | 'openai' } | null> {
  const prompt = `Você é um fitopatologista e botânico especialista em resgatar plantas domésticas.
Avalie atentamente a foto (se enviada), os sintomas estruturados relatados, o histórico de rega da planta e os sinais das APIs botânicas (Pl@ntNet Diseases, Perenual, Base Local) para diagnosticar:
1) A planta está saudável, precisando de atenção, doente ou em estado crítico/morrendo?
2) Qual a probabilidade (0-100) de ela morrer se nada for feito, e ela ainda pode ser salva?
3) Quais doenças, pragas, fungos, excessos/faltas de rega ou deficiências nutricionais estão presentes?
4) Qual o plano de resgate passo a passo (em ordem de urgência)?
5) Deve adubar agora ou suspender adubo? Se puder, qual adubo usar?

Contexto estruturado coletado:
${JSON.stringify(diagnosticContext, null, 2)}

Retorne EXCLUSIVAMENTE um JSON válido em Português do Brasil com estas chaves exatas:
{
  "health_status": "saudavel" | "atencao" | "doente" | "critico",
  "is_dying": true ou false,
  "dying_probability": 0-100,
  "can_be_saved": true ou false,
  "urgency_label": "Ex: Emergência (agir em até 24h) / Moderada (agir esta semana) / Rotina preventiva",
  "summary": "Diagnóstico claro, direto e acolhedor em 2-4 frases explicando o que está acontecendo",
  "detected_issues": [
    {
      "name": "Nome da doença, praga ou estresse",
      "category": "fungo | bacteria | praga | estresse_hidrico | estresse_luminoso | deficiencia_nutricional | substrato",
      "confidence": 0-100,
      "severity": "baixa" | "media" | "alta" | "critica",
      "causes": ["causa 1", "causa 2"],
      "organic_treatments": ["tratamento caseiro/orgânico 1"],
      "chemical_treatments": ["tratamento específico se necessário"]
    }
  ],
  "rescue_plan": [
    "Passo 1 bem prático...",
    "Passo 2 bem prático..."
  ],
  "watering_adjustment_advice": "Orientação clara sobre manter, reduzir ou aumentar regas",
  "fertilizer_advice": "Se deve adubar agora ou esperar, e qual adubo/NPK/orgânico usar",
  "prevention_tips": ["dica de prevenção 1", "dica 2"]
}`;

  const imageBase64 = imageBuffer ? imageBuffer.toString('base64') : undefined;

  const geminiResult = await callGeminiJson<AiDiagnosisResult>(prompt, imageBase64, mimeType);
  if (geminiResult?.health_status) {
    return { result: geminiResult, provider: 'gemini' };
  }

  const openaiResult = await callOpenAiJson<AiDiagnosisResult>(prompt, imageBase64, mimeType);
  if (openaiResult?.health_status) {
    return { result: openaiResult, provider: 'openai' };
  }

  return null;
}

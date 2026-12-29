import { env } from '../../config/env';

export interface PlantNetSpeciesCandidate {
  score: number;
  scientificName: string;
  commonNames: string[];
  family: string;
  genus: string;
}

export interface PlantNetDiseaseCandidate {
  code: string;
  name: string;
  description: string;
  score: number;
  categories: string[];
}

export async function identifySpeciesWithPlantNet(
  imageBuffer: Buffer,
  mimeType: string,
  organ: string = 'auto'
): Promise<{ candidates: PlantNetSpeciesCandidate[]; remainingRequests?: number } | null> {
  const apiKey = env.PLANTNET_API_KEY.trim();
  if (!apiKey) return null;

  try {
    const form = new FormData();
    const ext = mimeType.includes('png') ? 'png' : 'jpg';
    const blob = new Blob([new Uint8Array(imageBuffer)], { type: mimeType || 'image/jpeg' });
    form.append('images', blob, `plant.${ext}`);
    form.append('organs', organ || 'auto');

    const url = new URL('https://my-api.plantnet.org/v2/identify/all');
    url.searchParams.set('api-key', apiKey);
    url.searchParams.set('lang', 'pt');
    url.searchParams.set('nb-results', '5');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(url.toString(), {
      method: 'POST',
      body: form,
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.warn(`[Pl@ntNet Species] HTTP ${response.status}: ${errText.slice(0, 200)}`);
      return null;
    }

    const data = (await response.json()) as {
      remainingIdentificationRequests?: number;
      results?: Array<{
        score: number;
        species?: {
          scientificNameWithoutAuthor?: string;
          commonNames?: string[];
          family?: { scientificNameWithoutAuthor?: string; scientificName?: string };
          genus?: { scientificNameWithoutAuthor?: string; scientificName?: string };
        };
      }>;
    };

    const candidates: PlantNetSpeciesCandidate[] = (data.results || [])
      .filter((r) => r.species?.scientificNameWithoutAuthor)
      .map((r) => ({
        score: Math.round((r.score || 0) * 100),
        scientificName: r.species!.scientificNameWithoutAuthor!,
        commonNames: r.species!.commonNames || [],
        family:
          r.species!.family?.scientificNameWithoutAuthor ||
          r.species!.family?.scientificName ||
          '',
        genus:
          r.species!.genus?.scientificNameWithoutAuthor ||
          r.species!.genus?.scientificName ||
          '',
      }));

    return {
      candidates,
      remainingRequests: data.remainingIdentificationRequests,
    };
  } catch (error) {
    console.warn('[Pl@ntNet Species] Erro na chamada:', (error as Error).message);
    return null;
  }
}

export async function identifyDiseaseWithPlantNet(
  imageBuffer: Buffer,
  mimeType: string,
  organ: string = 'leaf'
): Promise<{ candidates: PlantNetDiseaseCandidate[]; remainingRequests?: number } | null> {
  const apiKey = env.PLANTNET_API_KEY.trim();
  if (!apiKey) return null;

  try {
    const form = new FormData();
    const ext = mimeType.includes('png') ? 'png' : 'jpg';
    const blob = new Blob([new Uint8Array(imageBuffer)], { type: mimeType || 'image/jpeg' });
    form.append('images', blob, `disease.${ext}`);
    form.append('organs', organ || 'auto');

    const url = new URL('https://my-api.plantnet.org/v2/diseases/identify');
    url.searchParams.set('api-key', apiKey);
    url.searchParams.set('lang', 'pt');
    url.searchParams.set('nb-results', '5');
    url.searchParams.set('no-reject', 'true');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(url.toString(), {
      method: 'POST',
      body: form,
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.warn(`[Pl@ntNet Diseases] HTTP ${response.status}: ${errText.slice(0, 200)}`);
      return null;
    }

    const data = (await response.json()) as {
      remainingIdentificationRequests?: number;
      results?: Array<{
        name?: string;
        score?: number;
        description?: string;
        categories?: string[];
      }>;
    };

    const candidates: PlantNetDiseaseCandidate[] = (data.results || []).map((r) => ({
      code: r.name || 'unknown',
      name: r.description || r.name || 'Patologia detectada',
      description: r.description || '',
      score: Math.round((r.score || 0) * 100),
      categories: r.categories || [],
    }));

    return {
      candidates,
      remainingRequests: data.remainingIdentificationRequests,
    };
  } catch (error) {
    console.warn('[Pl@ntNet Diseases] Erro na chamada:', (error as Error).message);
    return null;
  }
}

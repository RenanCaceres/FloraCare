import { env } from '../../config/env';

export interface PerenualSpeciesInfo {
  id: number;
  commonName: string;
  scientificName: string;
  watering: string;
  wateringBenchmarkDays?: number;
  sunlight: string[];
  careLevel: string;
  poisonousToPets: boolean;
  indoor: boolean;
  description: string;
  imageUrl: string;
  pestSusceptibility: string[];
}

export interface PerenualDiseaseInfo {
  id: number;
  commonName: string;
  scientificName: string;
  description: string;
  solution: string;
  host: string[];
}

function parseWateringDays(benchmark?: { value?: string; unit?: string }, wateringText?: string): number | undefined {
  if (benchmark?.value) {
    const match = String(benchmark.value).match(/\d+/);
    if (match) {
      const n = parseInt(match[0], 10);
      if (n > 0 && n <= 30) return n;
    }
  }
  const lower = (wateringText || '').toLowerCase();
  if (lower.includes('frequent')) return 2;
  if (lower.includes('average')) return 4;
  if (lower.includes('minimum')) return 10;
  return undefined;
}

export async function lookupPerenualSpecies(query: string): Promise<PerenualSpeciesInfo | null> {
  const key = env.PERENUAL_API_KEY.trim();
  if (!key || !query.trim()) return null;

  try {
    const listUrl = new URL('https://perenual.com/api/v2/species-list');
    listUrl.searchParams.set('key', key);
    listUrl.searchParams.set('q', query.trim());

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    const listRes = await fetch(listUrl.toString(), { signal: controller.signal });
    clearTimeout(timeout);

    if (!listRes.ok) return null;

    const listData = (await listRes.json()) as {
      data?: Array<{
        id: number;
        common_name?: string;
        scientific_name?: string[];
        watering?: string;
        sunlight?: string[];
        default_image?: { regular_url?: string; medium_url?: string };
      }>;
    };

    const first = listData.data?.[0];
    if (!first) return null;

    // Fetch detailed care sheet
    const detailUrl = `https://perenual.com/api/v2/species/details/${first.id}?key=${encodeURIComponent(key)}`;
    const detailController = new AbortController();
    const detailTimeout = setTimeout(() => detailController.abort(), 9000);
    const detailRes = await fetch(detailUrl, { signal: detailController.signal }).catch(() => null);
    clearTimeout(detailTimeout);

    if (detailRes && detailRes.ok) {
      const d = (await detailRes.json()) as {
        id: number;
        common_name?: string;
        scientific_name?: string[];
        watering?: string;
        watering_general_benchmark?: { value?: string; unit?: string };
        sunlight?: string[];
        care_level?: string;
        poisonous_to_pets?: number | boolean;
        indoor?: boolean;
        description?: string;
        pest_susceptibility?: string[];
        default_image?: { regular_url?: string; medium_url?: string };
      };

      return {
        id: d.id,
        commonName: d.common_name || first.common_name || '',
        scientificName: d.scientific_name?.[0] || first.scientific_name?.[0] || query,
        watering: d.watering || first.watering || '',
        wateringBenchmarkDays: parseWateringDays(d.watering_general_benchmark, d.watering),
        sunlight: Array.isArray(d.sunlight) ? d.sunlight : first.sunlight || [],
        careLevel: d.care_level || '',
        poisonousToPets: Boolean(d.poisonous_to_pets),
        indoor: Boolean(d.indoor),
        description: d.description || '',
        imageUrl: d.default_image?.medium_url || d.default_image?.regular_url || '',
        pestSusceptibility: Array.isArray(d.pest_susceptibility) ? d.pest_susceptibility : [],
      };
    }

    return {
      id: first.id,
      commonName: first.common_name || '',
      scientificName: first.scientific_name?.[0] || query,
      watering: first.watering || '',
      wateringBenchmarkDays: parseWateringDays(undefined, first.watering),
      sunlight: first.sunlight || [],
      careLevel: '',
      poisonousToPets: false,
      indoor: true,
      description: '',
      imageUrl: first.default_image?.medium_url || first.default_image?.regular_url || '',
      pestSusceptibility: [],
    };
  } catch (error) {
    console.warn('[Perenual Species] Erro:', (error as Error).message);
    return null;
  }
}

export async function searchPerenualDiseases(query: string): Promise<PerenualDiseaseInfo[]> {
  const key = env.PERENUAL_API_KEY.trim();
  if (!key || !query.trim()) return [];

  try {
    const url = new URL('https://perenual.com/api/pest-disease-list');
    url.searchParams.set('key', key);
    url.searchParams.set('q', query.trim());

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(url.toString(), { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) return [];

    const payload = (await res.json()) as {
      data?: Array<{
        id: number;
        common_name?: string;
        scientific_name?: string;
        description?: Array<{ subtitle?: string; description?: string }> | string;
        solution?: Array<{ subtitle?: string; description?: string }> | string;
        host?: string[];
      }>;
    };

    return (payload.data || []).slice(0, 5).map((item) => ({
      id: item.id,
      commonName: item.common_name || '',
      scientificName: item.scientific_name || '',
      description: Array.isArray(item.description)
        ? item.description.map((x) => `${x.subtitle ? x.subtitle + ': ' : ''}${x.description || ''}`).join(' ')
        : String(item.description || ''),
      solution: Array.isArray(item.solution)
        ? item.solution.map((x) => `${x.subtitle ? x.subtitle + ': ' : ''}${x.description || ''}`).join(' ')
        : String(item.solution || ''),
      host: Array.isArray(item.host) ? item.host : [],
    }));
  } catch (error) {
    console.warn('[Perenual Diseases] Erro:', (error as Error).message);
    return [];
  }
}

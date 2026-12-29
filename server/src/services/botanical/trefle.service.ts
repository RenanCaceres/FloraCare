import { env } from '../../config/env';

export interface TreflePlantInfo {
  id: number;
  commonName: string;
  scientificName: string;
  family: string;
  imageUrl: string;
}

export async function lookupTreflePlant(query: string): Promise<TreflePlantInfo | null> {
  const token = env.TREFLE_API_KEY.trim();
  if (!token || !query.trim()) return null;

  try {
    const url = new URL('https://trefle.io/api/v1/plants/search');
    url.searchParams.set('token', token);
    url.searchParams.set('q', query.trim());

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url.toString(), { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) return null;

    const data = (await res.json()) as {
      data?: Array<{
        id: number;
        common_name?: string;
        scientific_name?: string;
        family?: string;
        image_url?: string;
      }>;
    };

    const match = data.data?.[0];
    if (!match?.scientific_name) return null;

    return {
      id: match.id,
      commonName: match.common_name || '',
      scientificName: match.scientific_name,
      family: match.family || '',
      imageUrl: match.image_url || '',
    };
  } catch (error) {
    console.warn('[Trefle] Erro na consulta:', (error as Error).message);
    return null;
  }
}

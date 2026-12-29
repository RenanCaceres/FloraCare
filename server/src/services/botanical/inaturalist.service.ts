export interface INaturalistTaxon {
  id: number;
  scientificName: string;
  commonNamePtBr: string;
  wikipediaUrl: string;
  imageUrl: string;
  rank: string;
}

/**
 * iNaturalist API v1 — 100% GRATUITA e SEM necessidade de API Key!
 * Excelente para nomes populares em português (pt-BR), fotos de referência e validação taxonômica.
 */
export async function lookupINaturalist(query: string): Promise<INaturalistTaxon | null> {
  const clean = query.trim();
  if (!clean) return null;

  try {
    const url = new URL('https://api.inaturalist.org/v1/taxa');
    url.searchParams.set('q', clean);
    url.searchParams.set('locale', 'pt-BR');
    url.searchParams.set('per_page', '5');
    url.searchParams.set('iconic_taxa', 'Plantae');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(url.toString(), {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'FloraCareHomeServer/1.0',
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) return null;

    const data = (await response.json()) as {
      results?: Array<{
        id: number;
        name: string;
        rank: string;
        preferred_common_name?: string;
        wikipedia_url?: string;
        default_photo?: { medium_url?: string; square_url?: string };
      }>;
    };

    const match =
      data.results?.find((r) => r.name.toLowerCase() === clean.toLowerCase()) ||
      data.results?.[0];

    if (!match) return null;

    return {
      id: match.id,
      scientificName: match.name,
      commonNamePtBr: match.preferred_common_name || '',
      wikipediaUrl: match.wikipedia_url || '',
      imageUrl: match.default_photo?.medium_url || match.default_photo?.square_url || '',
      rank: match.rank || 'species',
    };
  } catch (error) {
    console.warn('[iNaturalist] Erro na consulta:', (error as Error).message);
    return null;
  }
}

export interface GbifTaxonMatch {
  canonicalName: string;
  scientificName: string;
  family: string;
  genus: string;
  order: string;
  confidence: number;
  matchType: string;
}

/**
 * GBIF Backbone Taxonomy API v1 — 100% GRATUITA e SEM necessidade de API Key!
 * Valida nomenclatura científica oficial, família e gênero botânico.
 */
export async function matchGbifSpecies(name: string): Promise<GbifTaxonMatch | null> {
  const clean = name.trim();
  if (!clean) return null;

  try {
    const url = new URL('https://api.gbif.org/v1/species/match');
    url.searchParams.set('name', clean);
    url.searchParams.set('kingdom', 'Plantae');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    const response = await fetch(url.toString(), {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) return null;

    const data = (await response.json()) as {
      matchType?: string;
      confidence?: number;
      canonicalName?: string;
      scientificName?: string;
      family?: string;
      genus?: string;
      order?: string;
    };

    if (!data.canonicalName || data.matchType === 'NONE') return null;

    return {
      canonicalName: data.canonicalName,
      scientificName: data.scientificName || data.canonicalName,
      family: data.family || '',
      genus: data.genus || '',
      order: data.order || '',
      confidence: data.confidence || 0,
      matchType: data.matchType || 'EXACT',
    };
  } catch (error) {
    console.warn('[GBIF] Erro na consulta:', (error as Error).message);
    return null;
  }
}

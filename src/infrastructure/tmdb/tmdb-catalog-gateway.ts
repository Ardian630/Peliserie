import { CatalogItem } from '../../application/dto';
import { CatalogGateway } from '../../application/ports/catalog-gateway';
import { mapTmdbSearchResponse } from './tmdb-mapper';

const TMDB_API_BASE = 'https://api.themoviedb.org/3';

export class TmdbCatalogGateway implements CatalogGateway {
  private readonly cache = new Map<string, readonly CatalogItem[]>();

  constructor(
    private readonly apiKey: string,
    private readonly fetchFn: typeof fetch = (input, init) => fetch(input, init),
  ) {}

  async search(query: string, signal?: AbortSignal): Promise<readonly CatalogItem[]> {
    const token = this.apiKey.trim();
    if (!token) {
      return [];
    }

    const normalizedKey = query.trim().toLowerCase();
    const cached = this.cache.get(normalizedKey);
    if (cached) {
      return cached;
    }

    const url = new URL(`${TMDB_API_BASE}/search/multi`);
    url.searchParams.set('query', query.trim());
    url.searchParams.set('language', 'es-ES');
    url.searchParams.set('include_adult', 'false');

    const isBearerToken = token.includes('.');
    const headers: HeadersInit = isBearerToken ? { Authorization: `Bearer ${token}` } : {};
    if (!isBearerToken) {
      url.searchParams.set('api_key', token);
    }

    const response = await this.fetchFn(url.toString(), { signal, headers });
    if (!response.ok) {
      throw new Error(`TMDB search failed with status ${response.status}`);
    }

    const data: unknown = await response.json();
    const items = mapTmdbSearchResponse(data);
    this.cache.set(normalizedKey, items);
    return items;
  }
}

import { describe, expect, it, vi } from 'vitest';
import { TmdbCatalogGateway } from './tmdb-catalog-gateway';
import { mapTmdbSearchResponse } from './tmdb-mapper';

describe('tmdb-mapper', () => {
  it('filters movie and tv results and maps fields', () => {
    const mapped = mapTmdbSearchResponse({
      results: [
        {
          id: 10,
          media_type: 'movie',
          title: 'Inception',
          release_date: '2010-07-16',
          poster_path: '/inc.jpg',
          overview: 'Dreams',
        },
        {
          id: 20,
          media_type: 'tv',
          name: 'Dark',
          first_air_date: '2017-12-01',
          poster_path: null,
          overview: '',
        },
        {
          id: 30,
          media_type: 'person',
          name: 'Actor',
        },
      ],
    });

    expect(mapped).toEqual([
      {
        tmdbId: 10,
        type: 'movie',
        title: 'Inception',
        year: 2010,
        posterUrl: 'https://image.tmdb.org/t/p/w342/inc.jpg',
        overview: 'Dreams',
      },
      {
        tmdbId: 20,
        type: 'tv',
        title: 'Dark',
        year: 2017,
        posterUrl: null,
        overview: null,
      },
    ]);
  });
});

describe('TmdbCatalogGateway', () => {
  it('returns empty array when apiKey is empty', async () => {
    const fetchMock = vi.fn();
    const gateway = new TmdbCatalogGateway('', fetchMock as unknown as typeof fetch);
    expect(await gateway.search('dune')).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('fetches, maps and caches results', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        results: [
          {
            id: 438631,
            media_type: 'movie',
            title: 'Dune',
            release_date: '2021-09-15',
            poster_path: '/dune.jpg',
            overview: 'Arrakis',
          },
        ],
      }),
    });

    const gateway = new TmdbCatalogGateway('test-key', fetchMock as unknown as typeof fetch);
    const first = await gateway.search('Dune');
    const second = await gateway.search('dune');

    expect(first).toHaveLength(1);
    expect(second).toEqual(first);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

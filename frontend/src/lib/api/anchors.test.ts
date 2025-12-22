import { describe, it, expect, vi, beforeEach } from 'vitest';
import { anchorsApi } from './anchors';
import type { Anchor, CreateAnchorDto } from './types';
import { AnchorStatus } from './types';

describe('anchorsApi', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  it('should fetch anchors by region', async () => {
    const mockAnchors: Anchor[] = [
      {
        id: '123',
        code: 'ANC001',
        regionId: 'region-1',
        name: 'Test Anchor',
        status: AnchorStatus.DRAFT,
        loreConstants: {},
        geographyConstants: {},
        materialConstants: {},
        moodAtmosphere: {},
        baseNarrative: 'A fortress...',
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01',
      },
    ];

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockAnchors,
    });

    const result = await anchorsApi.getByRegion('region-1');

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/regions/region-1/anchors',
      expect.objectContaining({ method: 'GET' }),
    );
    expect(result).toEqual(mockAnchors);
  });

  it('should create new anchor', async () => {
    const createDto: CreateAnchorDto = {
      code: 'ANC002',
      regionId: 'region-1',
      name: 'New Anchor',
      loreConstants: {},
      geographyConstants: {},
      materialConstants: {},
    };

    const mockResponse: Anchor = {
      id: '456',
      ...createDto,
      status: AnchorStatus.DRAFT,
      baseNarrative: '',
      moodAtmosphere: {},
      createdAt: '2025-01-01',
      updatedAt: '2025-01-01',
    };

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await anchorsApi.create(createDto);

    expect(result).toEqual(mockResponse);
  });

  it('should transition anchor state', async () => {
    const mockAnchor: Anchor = {
      id: '123',
      code: 'ANC001',
      regionId: 'region-1',
      name: 'Test',
      status: AnchorStatus.ROUGH_SKETCHES,
      loreConstants: {},
      geographyConstants: {},
      materialConstants: {},
      moodAtmosphere: {},
      baseNarrative: '',
      createdAt: '2025-01-01',
      updatedAt: '2025-01-01',
    };

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockAnchor,
    });

    const result = await anchorsApi.transition('123', AnchorStatus.ROUGH_SKETCHES);

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/anchors/123/transition',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ status: AnchorStatus.ROUGH_SKETCHES }),
      }),
    );
    expect(result.status).toBe(AnchorStatus.ROUGH_SKETCHES);
  });
});

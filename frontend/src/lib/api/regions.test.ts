import { describe, it, expect, vi, beforeEach } from 'vitest';
import { regionsApi } from './regions';
import type { Region, CreateRegionDto } from './types';

describe('regionsApi', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  it('should fetch all regions', async () => {
    const mockRegions: Region[] = [
      {
        id: '123',
        name: 'Test Region',
        description: 'A test region',
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01',
      },
    ];

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockRegions,
    });

    const result = await regionsApi.getAll();

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/regions',
      expect.objectContaining({ method: 'GET' }),
    );
    expect(result).toEqual(mockRegions);
  });

  it('should fetch region by id', async () => {
    const mockRegion: Region = {
      id: '123',
      name: 'Test Region',
      description: 'A test region',
      createdAt: '2025-01-01',
      updatedAt: '2025-01-01',
    };

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockRegion,
    });

    const result = await regionsApi.getById('123');

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/regions/123',
      expect.objectContaining({ method: 'GET' }),
    );
    expect(result).toEqual(mockRegion);
  });

  it('should create new region', async () => {
    const createDto: CreateRegionDto = {
      name: 'New Region',
      description: 'Description',
    };

    const mockResponse: Region = {
      id: '456',
      ...createDto,
      createdAt: '2025-01-01',
      updatedAt: '2025-01-01',
    };

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await regionsApi.create(createDto);

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/regions',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify(createDto),
      }),
    );
    expect(result).toEqual(mockResponse);
  });
});

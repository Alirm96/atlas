import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sketchesApi } from './sketches';
import type { Sketch, CreateSketchDto, UpdateSketchDto, SketchFilters } from './types';

describe('sketchesApi', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  describe('getByAnchor', () => {
    it('should fetch sketches for an anchor without filters', async () => {
      const mockSketches: Sketch[] = [
        {
          id: '1',
          anchorId: 'anchor-1',
          imageUrl: 'http://example.com/sketch1.jpg',
          phase: 'rough_sketches',
          selectionStatus: 'pending',
          createdAt: '2025-01-01T00:00:00Z',
          updatedAt: '2025-01-01T00:00:00Z',
        },
      ];

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockSketches,
      });

      const result = await sketchesApi.getByAnchor('anchor-1');

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/anchors/anchor-1/sketches',
        expect.objectContaining({
          method: 'GET',
        }),
      );
      expect(result).toEqual(mockSketches);
    });

    it('should fetch sketches with filters', async () => {
      const filters: SketchFilters = {
        phase: 'funnel_round_1',
        compositionCodes: ['C1', 'C3'],
        selectionStatus: 'selected',
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      });

      await sketchesApi.getByAnchor('anchor-1', filters);

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/anchors/anchor-1/sketches?'),
        expect.any(Object),
      );

      const callUrl = (global.fetch as any).mock.calls[0][0];
      expect(callUrl).toContain('phase=funnel_round_1');
      expect(callUrl).toContain('compositionCodes=C1');
      expect(callUrl).toContain('compositionCodes=C3');
      expect(callUrl).toContain('selectionStatus=selected');
    });

    it('should handle empty filter arrays', async () => {
      const filters: SketchFilters = {
        compositionCodes: [],
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      });

      await sketchesApi.getByAnchor('anchor-1', filters);

      const callUrl = (global.fetch as any).mock.calls[0][0];
      expect(callUrl).toBe('/api/anchors/anchor-1/sketches');
    });
  });

  describe('getById', () => {
    it('should fetch a single sketch by ID', async () => {
      const mockSketch: Sketch = {
        id: '1',
        anchorId: 'anchor-1',
        imageUrl: 'http://example.com/sketch1.jpg',
        phase: 'rough_sketches',
        compositionCode: 'C1',
        lightCode: 'L7',
        selectionStatus: 'selected',
        notes: 'Test notes',
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-01T00:00:00Z',
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockSketch,
      });

      const result = await sketchesApi.getById('1');

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/sketches/1',
        expect.objectContaining({
          method: 'GET',
        }),
      );
      expect(result).toEqual(mockSketch);
    });

    it('should throw error when sketch not found', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      });

      await expect(sketchesApi.getById('999')).rejects.toThrow('HTTP error: 404 Not Found');
    });
  });

  describe('create', () => {
    it('should create a new sketch', async () => {
      const createDto: CreateSketchDto = {
        anchorId: 'anchor-1',
        imageUrl: 'http://example.com/new-sketch.jpg',
        phase: 'rough_sketches',
      };

      const mockCreatedSketch: Sketch = {
        id: 'new-id',
        ...createDto,
        selectionStatus: 'pending',
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-01T00:00:00Z',
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockCreatedSketch,
      });

      const result = await sketchesApi.create(createDto);

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/sketches',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(createDto),
        }),
      );
      expect(result).toEqual(mockCreatedSketch);
    });
  });

  describe('update', () => {
    it('should update a sketch', async () => {
      const updateDto: UpdateSketchDto = {
        compositionCode: 'C2',
        lightCode: 'L3',
        selectionStatus: 'selected',
        notes: 'Updated notes',
      };

      const mockUpdatedSketch: Sketch = {
        id: '1',
        anchorId: 'anchor-1',
        imageUrl: 'http://example.com/sketch1.jpg',
        phase: 'funnel_round_1',
        ...updateDto,
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-02T00:00:00Z',
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockUpdatedSketch,
      });

      const result = await sketchesApi.update('1', updateDto);

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/sketches/1',
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify(updateDto),
        }),
      );
      expect(result).toEqual(mockUpdatedSketch);
    });
  });

  describe('bulkUpdate', () => {
    it('should update multiple sketches', async () => {
      const ids = ['1', '2', '3'];
      const updateDto: UpdateSketchDto = {
        compositionCode: 'C1',
        selectionStatus: 'selected',
      };

      const mockUpdatedSketches: Sketch[] = ids.map((id) => ({
        id,
        anchorId: 'anchor-1',
        imageUrl: `http://example.com/sketch${id}.jpg`,
        phase: 'funnel_round_1',
        ...updateDto,
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-02T00:00:00Z',
      }));

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockUpdatedSketches,
      });

      const result = await sketchesApi.bulkUpdate(ids, updateDto);

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/sketches/bulk',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ ids, data: updateDto }),
        }),
      );
      expect(result).toEqual(mockUpdatedSketches);
    });
  });

  describe('delete', () => {
    it('should delete a sketch', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => undefined,
      });

      await sketchesApi.delete('1');

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/sketches/1',
        expect.objectContaining({
          method: 'DELETE',
        }),
      );
    });

    it('should throw error when delete fails', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      });

      await expect(sketchesApi.delete('999')).rejects.toThrow('HTTP error: 404 Not Found');
    });
  });
});

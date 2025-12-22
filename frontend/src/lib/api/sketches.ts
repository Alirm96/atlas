import { apiClient } from './client';
import type { Sketch, CreateSketchDto, UpdateSketchDto, SketchFilters } from './types';

export const sketchesApi = {
  getByAnchor: async (anchorId: string, filters?: SketchFilters): Promise<Sketch[]> => {
    const params = new URLSearchParams();

    if (filters?.phase) {
      params.append('phase', filters.phase);
    }

    if (filters?.compositionCodes && filters.compositionCodes.length > 0) {
      filters.compositionCodes.forEach((code) => params.append('compositionCodes', code));
    }

    if (filters?.lightCodes && filters.lightCodes.length > 0) {
      filters.lightCodes.forEach((code) => params.append('lightCodes', code));
    }

    if (filters?.paletteCodes && filters.paletteCodes.length > 0) {
      filters.paletteCodes.forEach((code) => params.append('paletteCodes', code));
    }

    if (filters?.styleCodes && filters.styleCodes.length > 0) {
      filters.styleCodes.forEach((code) => params.append('styleCodes', code));
    }

    if (filters?.selectionStatus) {
      params.append('selectionStatus', filters.selectionStatus);
    }

    const query = params.toString();
    return apiClient.get(`/anchors/${anchorId}/sketches${query ? `?${query}` : ''}`);
  },

  getById: (id: string): Promise<Sketch> => apiClient.get(`/sketches/${id}`),

  create: (data: CreateSketchDto): Promise<Sketch> => apiClient.post('/sketches', data),

  update: (id: string, data: UpdateSketchDto): Promise<Sketch> =>
    apiClient.put(`/sketches/${id}`, data),

  bulkUpdate: (ids: string[], data: UpdateSketchDto): Promise<Sketch[]> =>
    apiClient.post('/sketches/bulk', { ids, data }),

  delete: (id: string): Promise<void> => apiClient.delete(`/sketches/${id}`),
};

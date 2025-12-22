import { apiClient } from './client';
import type { Region, CreateRegionDto, UpdateRegionDto } from './types';

export const regionsApi = {
  getAll: (): Promise<Region[]> => {
    return apiClient.get<Region[]>('/regions');
  },

  getById: (id: string): Promise<Region> => {
    return apiClient.get<Region>(`/regions/${id}`);
  },

  create: (data: CreateRegionDto): Promise<Region> => {
    return apiClient.post<Region>('/regions', data);
  },

  update: (id: string, data: UpdateRegionDto): Promise<Region> => {
    return apiClient.put<Region>(`/regions/${id}`, data);
  },

  delete: (id: string): Promise<void> => {
    return apiClient.delete<void>(`/regions/${id}`);
  },
};

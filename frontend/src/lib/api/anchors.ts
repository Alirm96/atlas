import { apiClient } from './client';
import type { Anchor, CreateAnchorDto, UpdateAnchorDto, AnchorStatus } from './types';

export const anchorsApi = {
  getByRegion: (regionId: string): Promise<Anchor[]> => {
    return apiClient.get<Anchor[]>(`/regions/${regionId}/anchors`);
  },

  getById: (id: string): Promise<Anchor> => {
    return apiClient.get<Anchor>(`/anchors/${id}`);
  },

  create: (data: CreateAnchorDto): Promise<Anchor> => {
    return apiClient.post<Anchor>('/anchors', data);
  },

  update: (id: string, data: UpdateAnchorDto): Promise<Anchor> => {
    return apiClient.put<Anchor>(`/anchors/${id}`, data);
  },

  delete: (id: string): Promise<void> => {
    return apiClient.delete<void>(`/anchors/${id}`);
  },

  transition: (id: string, status: AnchorStatus): Promise<Anchor> => {
    return apiClient.post<Anchor>(`/anchors/${id}/transition`, { status });
  },
};

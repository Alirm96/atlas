import { apiClient } from './client';
import type {
  FunnelState,
  GroupedSketches,
  GenerationJob,
} from './types';

/**
 * Funnel API client
 */
export const funnelApi = {
  /**
   * Get current funnel state for an anchor
   */
  getFunnelState: async (anchorId: string): Promise<FunnelState> => {
    return apiClient.get<FunnelState>(`/anchors/${anchorId}/funnel/state`);
  },

  /**
   * Get sketches for a round, grouped by axis
   */
  getRoundSketches: async (
    anchorId: string,
    round: 1 | 2 | 3 | 4,
    groupBy: 'composition' | 'light' | 'palette' | 'style' = 'composition',
  ): Promise<GroupedSketches> => {
    return apiClient.get<GroupedSketches>(
      `/anchors/${anchorId}/funnel/round/${round}/sketches?groupBy=${groupBy}`,
    );
  },

  /**
   * Mark sketches as selected winners
   */
  batchSelectWinners: async (
    anchorId: string,
    round: 1 | 2 | 3 | 4,
    sketchIds: string[],
  ): Promise<void> => {
    return apiClient.post(`/anchors/${anchorId}/funnel/round/${round}/select`, {
      sketchIds,
    });
  },

  /**
   * Advance to next round
   */
  advanceRound: async (anchorId: string, round: 1 | 2 | 3 | 4): Promise<void> => {
    return apiClient.post(`/anchors/${anchorId}/funnel/round/${round}/advance`, {});
  },

  /**
   * Generate sketches for a round
   */
  generateSketches: async (
    anchorId: string,
    round: 1 | 2 | 3 | 4,
    selections?: any,
  ): Promise<GenerationJob> => {
    return apiClient.post<GenerationJob>(`/anchors/${anchorId}/funnel/generate`, {
      round,
      selections,
    });
  },

  /**
   * Get generation job status
   */
  getGenerationStatus: async (jobId: string): Promise<GenerationJob> => {
    return apiClient.get<GenerationJob>(`/funnel/generation/${jobId}`);
  },
};

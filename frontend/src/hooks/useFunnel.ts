import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { funnelApi } from '@/lib/api/funnel';

// Query keys
const FUNNEL_KEYS = {
  all: ['funnel'] as const,
  state: (anchorId: string) => [...FUNNEL_KEYS.all, 'state', anchorId] as const,
  sketches: (anchorId: string, round: number, groupBy: string) =>
    [...FUNNEL_KEYS.all, 'sketches', anchorId, round, groupBy] as const,
  generation: (jobId: string) => [...FUNNEL_KEYS.all, 'generation', jobId] as const,
};

/**
 * Get current funnel state for an anchor
 */
export function useFunnelState(anchorId: string) {
  return useQuery({
    queryKey: FUNNEL_KEYS.state(anchorId),
    queryFn: () => funnelApi.getFunnelState(anchorId),
    enabled: !!anchorId,
  });
}

/**
 * Get sketches for a round, grouped by axis
 */
export function useFunnelRoundSketches(
  anchorId: string,
  round: 1 | 2 | 3 | 4,
  groupBy: 'composition' | 'light' | 'palette' | 'style' = 'composition',
) {
  return useQuery({
    queryKey: FUNNEL_KEYS.sketches(anchorId, round, groupBy),
    queryFn: () => funnelApi.getRoundSketches(anchorId, round, groupBy),
    enabled: !!anchorId && !!round,
  });
}

/**
 * Batch select sketches as winners
 */
export function useBatchSelectWinners() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      anchorId,
      round,
      sketchIds,
    }: {
      anchorId: string;
      round: 1 | 2 | 3 | 4;
      sketchIds: string[];
    }) => funnelApi.batchSelectWinners(anchorId, round, sketchIds),
    onSuccess: (_, variables) => {
      // Invalidate funnel state and round sketches
      queryClient.invalidateQueries({
        queryKey: FUNNEL_KEYS.state(variables.anchorId),
      });
      queryClient.invalidateQueries({
        queryKey: FUNNEL_KEYS.sketches(
          variables.anchorId,
          variables.round,
          'composition',
        ),
      });
      // Also invalidate all sketch queries for this anchor
      queryClient.invalidateQueries({
        queryKey: ['sketches', 'anchor', variables.anchorId],
      });
    },
  });
}

/**
 * Advance to next funnel round
 */
export function useAdvanceFunnelRound() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      anchorId,
      round,
    }: {
      anchorId: string;
      round: 1 | 2 | 3 | 4;
    }) => funnelApi.advanceRound(anchorId, round),
    onSuccess: (_, variables) => {
      // Invalidate funnel state and anchor
      queryClient.invalidateQueries({
        queryKey: FUNNEL_KEYS.state(variables.anchorId),
      });
      queryClient.invalidateQueries({
        queryKey: ['anchors', variables.anchorId],
      });
    },
  });
}

/**
 * Generate sketches for a round
 */
export function useGenerateFunnelSketches() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      anchorId,
      round,
      selections,
    }: {
      anchorId: string;
      round: 1 | 2 | 3 | 4;
      selections?: any;
    }) => funnelApi.generateSketches(anchorId, round, selections),
    onSuccess: (_, variables) => {
      // Invalidate funnel state and sketches
      queryClient.invalidateQueries({
        queryKey: FUNNEL_KEYS.state(variables.anchorId),
      });
      queryClient.invalidateQueries({
        queryKey: FUNNEL_KEYS.sketches(
          variables.anchorId,
          variables.round,
          'composition',
        ),
      });
    },
  });
}

/**
 * Get generation job status
 */
export function useGenerationStatus(jobId: string | null) {
  return useQuery({
    queryKey: FUNNEL_KEYS.generation(jobId || ''),
    queryFn: () => funnelApi.getGenerationStatus(jobId!),
    enabled: !!jobId,
    refetchInterval: (query) => {
      // Poll every 2 seconds if job is pending or in_progress
      const data = query.state.data;
      if (!data) return false;
      return data.status === 'pending' || data.status === 'in_progress' ? 2000 : false;
    },
  });
}

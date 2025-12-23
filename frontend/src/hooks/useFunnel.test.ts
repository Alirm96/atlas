import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import {
  useFunnelState,
  useFunnelRoundSketches,
  useBatchSelectWinners,
  useAdvanceFunnelRound,
  useGenerateFunnelSketches,
} from './useFunnel';
import { funnelApi } from '@/lib/api/funnel';

// Mock the API
jest.mock('@/lib/api/funnel');

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('useFunnel hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('useFunnelState', () => {
    it('should fetch funnel state', async () => {
      const mockState = {
        anchorId: 'anchor-1',
        currentRound: 1 as const,
        round1Selections: [],
        round2Selections: {},
        round3Selections: {},
        round4Selections: [],
        progressMetrics: {
          currentRound: 1,
          round1Complete: false,
          round2Complete: false,
          round3Complete: false,
          round4Complete: false,
          totalSketchesGenerated: 0,
          finalVariantsSelected: 0,
        },
      };

      (funnelApi.getFunnelState as jest.Mock).mockResolvedValue(mockState);

      const { result } = renderHook(() => useFunnelState('anchor-1'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockState);
      expect(funnelApi.getFunnelState).toHaveBeenCalledWith('anchor-1');
    });

    it('should not fetch if anchorId is not provided', () => {
      const { result } = renderHook(() => useFunnelState(''), {
        wrapper: createWrapper(),
      });

      expect(result.current.fetchStatus).toBe('idle');
      expect(funnelApi.getFunnelState).not.toHaveBeenCalled();
    });
  });

  describe('useFunnelRoundSketches', () => {
    it('should fetch sketches grouped by composition', async () => {
      const mockGroupedSketches = {
        groupBy: 'composition' as const,
        groups: [
          {
            code: 'C1',
            label: 'Aerial View',
            sketches: [],
            selectedCount: 0,
            totalCount: 8,
          },
        ],
      };

      (funnelApi.getRoundSketches as jest.Mock).mockResolvedValue(mockGroupedSketches);

      const { result } = renderHook(
        () => useFunnelRoundSketches('anchor-1', 1, 'composition'),
        { wrapper: createWrapper() },
      );

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockGroupedSketches);
      expect(funnelApi.getRoundSketches).toHaveBeenCalledWith('anchor-1', 1, 'composition');
    });

    it('should fetch sketches grouped by light', async () => {
      const mockGroupedSketches = {
        groupBy: 'light' as const,
        groups: [],
      };

      (funnelApi.getRoundSketches as jest.Mock).mockResolvedValue(mockGroupedSketches);

      const { result } = renderHook(() => useFunnelRoundSketches('anchor-1', 2, 'light'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(funnelApi.getRoundSketches).toHaveBeenCalledWith('anchor-1', 2, 'light');
    });
  });

  describe('useBatchSelectWinners', () => {
    it('should mark sketches as selected', async () => {
      (funnelApi.batchSelectWinners as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useBatchSelectWinners(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({
        anchorId: 'anchor-1',
        round: 1,
        sketchIds: ['sketch-1', 'sketch-2'],
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(funnelApi.batchSelectWinners).toHaveBeenCalledWith('anchor-1', 1, [
        'sketch-1',
        'sketch-2',
      ]);
    });

    it('should handle errors', async () => {
      const error = new Error('Failed to select');
      (funnelApi.batchSelectWinners as jest.Mock).mockRejectedValue(error);

      const { result } = renderHook(() => useBatchSelectWinners(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({
        anchorId: 'anchor-1',
        round: 1,
        sketchIds: ['sketch-1'],
      });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(error);
    });
  });

  describe('useAdvanceFunnelRound', () => {
    it('should advance to next round', async () => {
      (funnelApi.advanceRound as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useAdvanceFunnelRound(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ anchorId: 'anchor-1', round: 1 });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(funnelApi.advanceRound).toHaveBeenCalledWith('anchor-1', 1);
    });
  });

  describe('useGenerateFunnelSketches', () => {
    it('should generate sketches for Round 1', async () => {
      const mockJob = {
        jobId: 'job-1',
        status: 'completed' as const,
        progress: 100,
        totalSketches: 8,
        completedSketches: 8,
      };

      (funnelApi.generateSketches as jest.Mock).mockResolvedValue(mockJob);

      const { result } = renderHook(() => useGenerateFunnelSketches(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({
        anchorId: 'anchor-1',
        round: 1,
        selections: undefined,
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockJob);
      expect(funnelApi.generateSketches).toHaveBeenCalledWith('anchor-1', 1, undefined);
    });

    it('should generate sketches with selections', async () => {
      const mockJob = {
        jobId: 'job-2',
        status: 'in_progress' as const,
        progress: 50,
        totalSketches: 16,
        completedSketches: 8,
      };

      (funnelApi.generateSketches as jest.Mock).mockResolvedValue(mockJob);

      const { result } = renderHook(() => useGenerateFunnelSketches(), {
        wrapper: createWrapper(),
      });

      const selections = ['C1', 'C4'];
      result.current.mutate({
        anchorId: 'anchor-1',
        round: 2,
        selections,
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(funnelApi.generateSketches).toHaveBeenCalledWith('anchor-1', 2, selections);
    });
  });
});

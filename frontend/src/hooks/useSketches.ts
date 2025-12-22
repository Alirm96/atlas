import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sketchesApi } from '@/lib/api/sketches';
import type { CreateSketchDto, UpdateSketchDto, SketchFilters } from '@/lib/api/types';

const SKETCHES_KEY = ['sketches'] as const;

export function useSketches(anchorId: string, filters?: SketchFilters) {
  return useQuery({
    queryKey: [...SKETCHES_KEY, 'anchor', anchorId, filters],
    queryFn: () => sketchesApi.getByAnchor(anchorId, filters),
    enabled: !!anchorId,
  });
}

export function useSketch(id: string) {
  return useQuery({
    queryKey: [...SKETCHES_KEY, id],
    queryFn: () => sketchesApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateSketch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateSketchDto) => sketchesApi.create(data),
    onSuccess: (sketch) => {
      queryClient.invalidateQueries({
        queryKey: [...SKETCHES_KEY, 'anchor', sketch.anchorId],
      });
    },
  });
}

export function useUpdateSketch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateSketchDto }) =>
      sketchesApi.update(id, data),
    onSuccess: (sketch) => {
      queryClient.invalidateQueries({
        queryKey: [...SKETCHES_KEY, 'anchor', sketch.anchorId],
      });
      queryClient.invalidateQueries({
        queryKey: [...SKETCHES_KEY, sketch.id],
      });
    },
  });
}

export function useBulkUpdateSketches() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ids, data }: { ids: string[]; data: UpdateSketchDto }) =>
      sketchesApi.bulkUpdate(ids, data),
    onSuccess: (sketches) => {
      const anchorId = sketches[0]?.anchorId;
      if (anchorId) {
        queryClient.invalidateQueries({
          queryKey: [...SKETCHES_KEY, 'anchor', anchorId],
        });
      }
    },
  });
}

export function useDeleteSketch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => sketchesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SKETCHES_KEY });
    },
  });
}

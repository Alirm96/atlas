import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { regionsApi } from '@/lib/api/regions';
import type { CreateRegionDto, UpdateRegionDto } from '@/lib/api/types';

const REGIONS_KEY = ['regions'] as const;

export function useRegions() {
  return useQuery({
    queryKey: REGIONS_KEY,
    queryFn: () => regionsApi.getAll(),
  });
}

export function useRegion(id: string) {
  return useQuery({
    queryKey: [...REGIONS_KEY, id],
    queryFn: () => regionsApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateRegion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateRegionDto) => regionsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REGIONS_KEY });
    },
  });
}

export function useUpdateRegion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRegionDto }) =>
      regionsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REGIONS_KEY });
    },
  });
}

export function useDeleteRegion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => regionsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REGIONS_KEY });
    },
  });
}

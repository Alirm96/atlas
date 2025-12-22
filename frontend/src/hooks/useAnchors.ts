import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { anchorsApi } from '@/lib/api/anchors';
import type {
  CreateAnchorDto,
  UpdateAnchorDto,
  AnchorStatus,
} from '@/lib/api/types';

const ANCHORS_KEY = ['anchors'] as const;

export function useAnchors(regionId: string) {
  return useQuery({
    queryKey: [...ANCHORS_KEY, 'region', regionId],
    queryFn: () => anchorsApi.getByRegion(regionId),
    enabled: !!regionId,
  });
}

export function useAnchor(id: string) {
  return useQuery({
    queryKey: [...ANCHORS_KEY, id],
    queryFn: () => anchorsApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateAnchor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAnchorDto) => anchorsApi.create(data),
    onSuccess: (anchor) => {
      queryClient.invalidateQueries({
        queryKey: [...ANCHORS_KEY, 'region', anchor.regionId],
      });
    },
  });
}

export function useUpdateAnchor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAnchorDto }) =>
      anchorsApi.update(id, data),
    onSuccess: (anchor) => {
      queryClient.invalidateQueries({ queryKey: [...ANCHORS_KEY, anchor.id] });
      queryClient.invalidateQueries({
        queryKey: [...ANCHORS_KEY, 'region', anchor.regionId],
      });
    },
  });
}

export function useDeleteAnchor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => anchorsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ANCHORS_KEY });
    },
  });
}

export function useTransitionAnchor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AnchorStatus }) =>
      anchorsApi.transition(id, status),
    onSuccess: (anchor) => {
      queryClient.invalidateQueries({ queryKey: [...ANCHORS_KEY, anchor.id] });
      queryClient.invalidateQueries({
        queryKey: [...ANCHORS_KEY, 'region', anchor.regionId],
      });
    },
  });
}

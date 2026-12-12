import { useQuery } from '@tanstack/react-query';
import { systemApi } from '@/services/api';

export function useBackendHealth() {
  return useQuery({
    queryKey: ['system', 'health'],
    queryFn: systemApi.getHealth,
    retry: 1,
    refetchInterval: 30000,
  });
}

export function useBackendInfo() {
  return useQuery({
    queryKey: ['system', 'info'],
    queryFn: systemApi.getInfo,
    retry: 1,
    staleTime: 60000,
  });
}

import type { HealthResponse, InfoResponse } from '@/types/system';

// Default to relative /api/v1 so Vite's dev proxy forwards cleanly regardless of port.
// Override with VITE_API_BASE_URL when deploying frontend and backend on separate origins.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`API request failed (${response.status} ${response.statusText})`);
  }

  return (await response.json()) as T;
}

export const systemApi = {
  baseUrl: API_BASE_URL,
  getHealth: (): Promise<HealthResponse> => fetchJson<HealthResponse>('/health'),
  getInfo: (): Promise<InfoResponse> => fetchJson<InfoResponse>('/info'),
};

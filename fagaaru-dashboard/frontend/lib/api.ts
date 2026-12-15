const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }

  return response.json();
}

// Alertes épidémiques
export const getAlerts = () => fetchAPI<any[]>('/api/alerts');
export const getTrends = () => fetchAPI<any[]>('/api/alerts/trends');
export const resolveAlert = (id: string) =>
  fetchAPI(`/api/alerts/${id}/resolve`, { method: 'POST' });

// Stats
export const getOverviewStats = () => fetchAPI<any>('/api/stats/overview');
export const getKPIs = () => fetchAPI<any>('/api/stats/kpis');
export const getRegionStats = () => fetchAPI<any[]>('/api/stats/regions');
export const getVitals = () => fetchAPI<any[]>('/api/stats/vitals');

// Contenu préventif
export const getPreventionContents = () => fetchAPI<any[]>('/api/prevention');
export const getPreventionContent = (id: string) => fetchAPI<any>(`/api/prevention/${id}`);
export const createPreventionContent = (data: any) =>
  fetchAPI('/api/prevention', {
    method: 'POST',
    body: JSON.stringify(data),
  });
export const updatePreventionContent = (id: string, data: any) =>
  fetchAPI(`/api/prevention/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
export const deletePreventionContent = (id: string) =>
  fetchAPI(`/api/prevention/${id}`, { method: 'DELETE' });

// Statistiques épidémiologiques
export const getEpidemicStats = () => fetchAPI<any[]>('/api/epidemic-stats');
export const getEpidemicStatsByDisease = (disease: string) =>
  fetchAPI<any>(`/api/epidemic-stats/${disease}`);
export const updateEpidemicStats = (disease: string, data: any) =>
  fetchAPI(`/api/epidemic-stats/${disease}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
export const createEpidemicStats = (data: any) =>
  fetchAPI('/api/epidemic-stats', {
    method: 'POST',
    body: JSON.stringify(data),
  });

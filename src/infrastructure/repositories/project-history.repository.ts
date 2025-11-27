import { createApiUrl, apiRequest, apiRequestJson } from '../services/api-config';
import { ProjectHistoryEntry, HistoryFilters } from '../../domain/projects/project-history.types';

export const projectHistoryRepository = {
  async getHistory(filters?: HistoryFilters): Promise<ProjectHistoryEntry[]> {
    const params = new URLSearchParams();
    if (filters?.projectId) params.append('projectId', filters.projectId);
    if (filters?.userId) params.append('userId', filters.userId);
    // ... add other filters as needed

    const url = createApiUrl(`/projectHistory?${params.toString()}`);
    const history = await apiRequestJson<ProjectHistoryEntry[]>(url);
    
    // La API de json-server no ordena bien, así que lo hacemos en el cliente
    return history.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  async logChange(entry: ProjectHistoryEntry): Promise<ProjectHistoryEntry> {
    return await apiRequestJson<ProjectHistoryEntry>(createApiUrl('/projectHistory'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    });
  },
};

import { apiRequestJson } from '../infrastructure/services/api-config';

interface CleanupResult {
  success: boolean;
  cleaned: {
    backlogs: number;
    userStories: number;
    tasks: number;
    sprints: number;
    meetings: number;
  };
  errors: any[];
}

export async function cleanupOrphanedData(apiUrl: string): Promise<CleanupResult> {
  // Assuming the API endpoint is /cleanup-orphaned
  const endpoint = '/cleanup-orphaned';
  return await apiRequestJson<CleanupResult>(apiUrl + endpoint, {
    method: 'POST',
  });
}
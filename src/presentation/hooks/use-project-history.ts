import { useState } from 'react';
import { createApiUrl } from '../../infrastructure/services/api-config';

interface ProjectHistoryEntry {
  id: string;
  projectId: string;
  entityType: string;
  entityId: string;
  action: string;
  description: string;
  oldValue?: any;
  newValue?: any;
  metadata?: any;
  userId: string;
  userAgent: string;
  source: string;
  createdAt: string;
}

export function useProjectHistory() {
  const [isLoading, setIsLoading] = useState(false);

  const logChange = async (
    action: string,
    entityType: string,
    entityId: string,
    description: string,
    details?: Record<string, any>,
    metadata?: any
  ) => {
    try {
      setIsLoading(true);

      const historyEntry = {
        projectId: metadata?.projectId || '',
        entityType,
        entityId,
        action,
        description,
        ...details,
        metadata,
        userId: metadata?.userId || '',
        userAgent: metadata?.userAgent || 'ManageWise Mobile App',
        source: metadata?.source || 'manual',
        createdAt: new Date().toISOString()
      };

      const response = await fetch(createApiUrl('/projectHistory'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(historyEntry),
      });

      if (!response.ok) {
        console.error('Failed to log project history:', response.statusText);
      }
    } catch (error) {
      console.error('Error logging project history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getHistory = async (projectId: string, filters?: {
    entityType?: string;
    entityId?: string;
    userId?: string;
    dateFrom?: string;
    dateTo?: string;
  }) => {
    try {
      setIsLoading(true);

      const params = new URLSearchParams({ projectId });
      if (filters?.entityType) params.append('entityType', filters.entityType);
      if (filters?.entityId) params.append('entityId', filters.entityId);
      if (filters?.userId) params.append('userId', filters.userId);
      if (filters?.dateFrom) params.append('dateFrom', filters.dateFrom!);
      if (filters?.dateTo) params.append('dateTo', filters.dateTo!);

      const response = await fetch(createApiUrl(`/projectHistory?${params.toString()}`));
      if (!response.ok) {
        throw new Error('Failed to fetch project history');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching project history:', error);
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  return {
    logChange,
    getHistory,
    isLoading
  };
}
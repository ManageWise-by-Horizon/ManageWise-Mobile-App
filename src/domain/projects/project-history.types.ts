import { ChangeType, EntityType } from "../shared/common.types";

export interface ProjectHistoryEntry {
  id: string;
  projectId: string;
  userId: string;
  changeType: ChangeType;
  entityType: EntityType;
  entityId: string;
  description: string;
  details: Record<string, any>;
  timestamp: string;
  userAgent: string;
  metadata: {
    source: 'manual' | 'ai_generated' | 'system';
    version: string;
    [key: string]: any;
  };
}

export interface HistoryFilters {
  projectId?: string;
  userId?: string;
  changeType?: ChangeType;
  entityType?: EntityType;
  startDate?: string;
  endDate?: string;
}

export interface HistoryContext {
  userId: string;
  projectId: string;
  userAgent?: string;
  source?: 'manual' | 'ai_generated' | 'system';
}

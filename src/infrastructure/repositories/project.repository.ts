import { createApiUrl, apiRequest, apiRequestJson } from '../services/api-config';
import { CascadeDeleteResult, Project } from '../../domain/projects/project.types';
import { notificationRepository } from './notification.repository';

interface CascadeDeleteOptions {
  projectId: string;
  currentUserId?: string;
  onProgress?: (entity: string, count: number) => void;
  onError?: (entity: string, error: any) => void;
}

async function deleteRelatedEntities({
  entity,
  projectId,
  result,
  onProgress,
  onError,
}: {
  entity: keyof CascadeDeleteResult['deletedEntities'];
  projectId: string;
  result: CascadeDeleteResult;
  onProgress?: (entity: string, count: number) => void;
  onError?: (entity: string, error: any) => void;
}) {
  try {
    const items = await apiRequestJson<any[]>(createApiUrl(`/${entity}?projectId=${projectId}`));

    if (items.length === 0) {
      onProgress?.(entity, 0);
      return;
    }

    for (const item of items) {
      try {
        await apiRequest(createApiUrl(`/${entity}/${item.id}`), { method: 'DELETE' });
        result.deletedEntities[entity]++;
      } catch (error) {
        result.success = false;
        result.errors.push({ entity: `${entity}[${item.id}]`, error });
        onError?.(entity, error);
      }
    }

    onProgress?.(entity, result.deletedEntities[entity]);
  } catch (error) {
    // Ignoramos errores si la entidad no existe (ej. 404)
    if (!(error instanceof Error && error.message.includes('404'))) {
        result.success = false;
        result.errors.push({ entity, error });
        onError?.(entity, error);
    }
  }
}

export const projectRepository = {
  async getProjectById(projectId: string): Promise<Project> {
    return await apiRequestJson<Project>(createApiUrl(`/projects/${projectId}`));
  },

  async cascadeDeleteProject({
    projectId,
    currentUserId,
    onProgress,
    onError,
  }: CascadeDeleteOptions): Promise<CascadeDeleteResult> {
    const result: CascadeDeleteResult = {
      success: true,
      deletedEntities: {
        backlogs: 0,
        userStories: 0,
        tasks: 0,
        sprints: 0,
        meetings: 0,
        okrs: 0,
        invitations: 0,
        notifications: 0,
      },
      notifiedMembers: 0,
      errors: [],
    };

    try {
      const project = await apiRequestJson<Project>(createApiUrl(`/projects/${projectId}`));

      for (const memberId of project.members || []) {
        if (memberId !== currentUserId) {
          try {
            await notificationRepository.createNotification({
              userId: memberId,
              projectId: projectId,
              type: 'project_deleted',
              title: 'Proyecto eliminado',
              message: `El proyecto "${project.name}" ha sido eliminado`,
              data: {
                projectId: projectId,
                projectName: project.name,
                changedBy: currentUserId,
              },
            });
            result.notifiedMembers++;
          } catch (error) {
            onError?.('notification', error);
          }
        }
      }
    } catch (error) {
      // Continuar aunque falle la notificación
    }

    const entitiesToDelete: (keyof CascadeDeleteResult['deletedEntities'])[] = [
      'backlogs', 'userStories', 'tasks', 'sprints', 'meetings', 'okrs', 'invitations', 'notifications'
    ];

    for (const entity of entitiesToDelete) {
      await deleteRelatedEntities({ entity, projectId, result, onProgress, onError });
    }

    try {
      await apiRequest(createApiUrl(`/projects/${projectId}`), { method: 'DELETE' });
    } catch (error) {
      result.success = false;
      result.errors.push({ entity: 'project', error });
      onError?.('project', error);
    }

    return result;
  },
};

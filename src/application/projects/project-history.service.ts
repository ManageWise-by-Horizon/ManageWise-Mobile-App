import { projectHistoryRepository } from '../../infrastructure/repositories/project-history.repository';
import { notificationService } from '../notifications/notification.service';
import { ProjectHistoryEntry, HistoryContext } from '../../domain/projects/project-history.types';
import { ChangeType, EntityType } from '../../domain/shared/common.types';
import { NotificationType } from '../../domain/notifications/notification.types';
import { projectRepository } from '../../infrastructure/repositories/project.repository'; // Asumimos que existe

// Helper para mapear un cambio a una notificación
const mapChangeToNotification = (
  changeType: ChangeType,
  entityType: EntityType,
  details: Record<string, any>
): { type: NotificationType; title: string; message: string } | null => {
  switch (entityType) {
    case 'task':
      if (changeType === 'task_created') return { type: 'task_created', title: 'New Task', message: `Task "${details.title}" was created.` };
      if (changeType === 'task_assigned') return { type: 'task_assigned', title: 'Task Assigned', message: `You were assigned to task "${details.title}".` };
      // ... otros mapeos
      break;
    case 'sprint':
        if (changeType === 'sprint_created') return { type: 'sprint_created', title: 'New Sprint', message: `Sprint "${details.name}" has been created.` };
        // ... otros mapeos
        break;
  }
  return null;
};

export const projectHistoryService = {
  async logChange(
    changeType: ChangeType,
    entityType: EntityType,
    entityId: string,
    description: string,
    details: Record<string, any>,
    context: HistoryContext
  ): Promise<void> {
    const historyEntry: ProjectHistoryEntry = {
      id: `hist_${Date.now()}`,
      projectId: context.projectId,
      userId: context.userId,
      changeType,
      entityType,
      entityId,
      description,
      details,
      timestamp: new Date().toISOString(),
      userAgent: context.userAgent || 'ManageWize Mobile App',
      metadata: { source: context.source || 'manual', version: '1.0.0' },
    };

    await projectHistoryRepository.logChange(historyEntry);

    // Lógica de notificación post-evento
    const notificationInfo = mapChangeToNotification(changeType, entityType, details);
    if (notificationInfo) {
      try {
        // Asumimos que projectRepository.getProjectMembers existe
        const project = await projectRepository.getProjectById(context.projectId);
        if (!project) return;

        const usersToNotify = changeType === 'task_assigned' && details.assignedTo
          ? [details.assignedTo]
          : project.members;

        for (const memberId of usersToNotify) {
          if (memberId === context.userId) continue; // No notificarse a uno mismo
          
          await notificationService.createNotification({
            userId: memberId,
            projectId: context.projectId,
            type: notificationInfo.type,
            title: notificationInfo.title,
            message: notificationInfo.message,
            data: {
              ...details,
              projectId: context.projectId,
              changedBy: context.userId,
            },
          });
        }
      } catch (error) {
        console.error("Failed to create notification from change:", error);
        // No bloquear el flujo principal si las notificaciones fallan
      }
    }
  },

  async getHistory(filters?: any) {
    return await projectHistoryRepository.getHistory(filters);
  }
};

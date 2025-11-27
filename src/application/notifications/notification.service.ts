import { notificationRepository } from '../../infrastructure/repositories/notification.repository';
import { Notification, NotificationFilters, NotificationStats, CreateNotificationRequest, NotificationType } from '../../domain/notifications/notification.types';
import { User } from '../../domain/auth/user.types';

export const notificationService = {
  async getNotifications(userId: string, filters?: NotificationFilters): Promise<{ notifications: Notification[], stats: NotificationStats }> {
    const notifications = await notificationRepository.getNotifications(userId, filters);
    const stats = this.calculateStats(notifications);
    return { notifications, stats };
  },

  async createNotification(request: CreateNotificationRequest): Promise<Notification> {
    try {
      return await notificationRepository.createNotification(request);
    } catch (error) {
      const failedNotification = { ...request, retryCount: 0 };
      const failed = await notificationRepository.getFailedNotifications();
      failed.push(failedNotification);
      await notificationRepository.saveFailedNotifications(failed);
      throw error;
    }
  },

  async markAsRead(notificationId: string): Promise<void> {
    await notificationRepository.markAsRead(notificationId);
  },

  async markAllAsRead(notifications: Notification[], projectId?: string): Promise<void> {
    const unreadIds = notifications
      .filter(n => !n.read && (!projectId || n.projectId === projectId))
      .map(n => n.id);
    await notificationRepository.markAllAsRead(unreadIds);
  },

  async deleteNotification(notificationId: string): Promise<void> {
    await notificationRepository.deleteNotification(notificationId);
  },

  async retryFailedNotifications(user: User): Promise<{ successful: number, failed: number }> {
    const failed = await notificationRepository.getFailedNotifications();
    if (failed.length === 0) return { successful: 0, failed: 0 };

    let successfulCount = 0;
    const stillFailing: any[] = [];

    for (const request of failed) {
      try {
        await this.createNotification(request);
        successfulCount++;
      } catch {
        if (request.retryCount < 3) {
          stillFailing.push({ ...request, retryCount: request.retryCount + 1 });
        } else {
          await this.createSystemErrorNotification(user.id, 'notification_delivery', `Failed to deliver notification: ${request.title}`);
        }
      }
    }

    await notificationRepository.saveFailedNotifications(stillFailing);
    
    if (successfulCount > 0) {
        await this.createNotification({
            userId: user.id,
            type: 'system_recovery',
            title: 'System Recovery',
            message: `Successfully sent ${successfulCount} pending notifications.`,
            data: {}
        });
    }

    return { successful: successfulCount, failed: stillFailing.length };
  },

  async createSystemErrorNotification(userId: string, errorType: string, errorMessage: string): Promise<void> {
    try {
      await this.createNotification({
        userId,
        type: 'system_error',
        title: 'System Error',
        message: errorMessage,
        data: { errorType, errorMessage },
      });
    } catch (error) {
      console.error('CRITICAL: Failed to create system error notification', error);
    }
  },

  calculateStats(notifications: Notification[]): NotificationStats {
    const unread = notifications.filter(n => !n.read).length;
    const byType = notifications.reduce((acc, n) => {
      acc[n.type] = (acc[n.type] || 0) + 1;
      return acc;
    }, {} as Record<NotificationType, number>);
    const byProject = notifications.reduce((acc, n) => {
      if (n.projectId) {
        acc[n.projectId] = (acc[n.projectId] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    return { total: notifications.length, unread, byType, byProject };
  },
};

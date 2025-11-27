import AsyncStorage from '@react-native-async-storage/async-storage';
import { createApiUrl, apiRequest, apiRequestJson } from '../services/api-config';
import { Notification, NotificationFilters, CreateNotificationRequest } from '../../domain/notifications/notification.types';

const FAILED_NOTIFICATIONS_KEY = 'failed_notifications';

export const notificationRepository = {
  async getNotifications(userId: string, filters?: NotificationFilters): Promise<Notification[]> {
    const params = new URLSearchParams();
    params.append('userId', userId);
    if (filters?.projectId) params.append('projectId', filters.projectId);
    if (filters?.type) params.append('type', filters.type);
    if (filters?.read !== undefined) params.append('read', String(filters.read));
    params.append('_sort', 'createdAt');
    params.append('_order', 'desc');
    
    return await apiRequestJson<Notification[]>(createApiUrl(`/notifications?${params.toString()}`));
  },

  async createNotification(request: CreateNotificationRequest): Promise<Notification> {
    const newNotification = {
      id: `notif_${Date.now()}`,
      ...request,
      read: false,
      createdAt: new Date().toISOString(),
      readAt: null,
    };
    return await apiRequestJson<Notification>(createApiUrl('/notifications'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newNotification),
    });
  },

  async markAsRead(notificationId: string): Promise<Notification> {
    return await apiRequestJson<Notification>(createApiUrl(`/notifications/${notificationId}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ read: true, readAt: new Date().toISOString() }),
    });
  },

  async markAllAsRead(notificationIds: string[]): Promise<void> {
    await Promise.all(notificationIds.map(id => this.markAsRead(id)));
  },

  async deleteNotification(notificationId: string): Promise<void> {
    await apiRequest(createApiUrl(`/notifications/${notificationId}`), { method: 'DELETE' });
  },

  async getFailedNotifications(): Promise<any[]> {
    const failed = await AsyncStorage.getItem(FAILED_NOTIFICATIONS_KEY);
    return failed ? JSON.parse(failed) : [];
  },

  async saveFailedNotifications(notifications: any[]): Promise<void> {
    await AsyncStorage.setItem(FAILED_NOTIFICATIONS_KEY, JSON.stringify(notifications));
  },
};

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../providers/AuthProvider';
import { useToast } from './use-toast';
import { notificationService } from '../../application/notifications/notification.service';
import { Notification, NotificationFilters, NotificationStats, CreateNotificationRequest, NotificationType } from '../../domain/notifications/notification.types';

export function useNotifications(autoRefresh: boolean = true, refreshInterval: number = 30000) {
  const { user } = useAuth();
  const { toast } = useToast();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stats, setStats] = useState<NotificationStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = useCallback(async (filters?: NotificationFilters) => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    try {
      const { notifications, stats } = await notificationService.getNotifications(user.id, filters);
      setNotifications(notifications);
      setStats(stats);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setError(msg);
      toast({ title: "Error", description: msg, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  }, [user, toast]);

  const markAsRead = async (notificationId: string) => {
    try {
      await notificationService.markAsRead(notificationId);
      await fetchNotifications(); // Re-fetch to update state
    } catch (err) {
      toast({ title: "Error", description: "Failed to mark as read", variant: 'destructive' });
    }
  };

  const markAllAsRead = async (projectId?: string) => {
    try {
      await notificationService.markAllAsRead(notifications, projectId);
      await fetchNotifications();
    } catch (err) {
      toast({ title: "Error", description: "Failed to mark all as read", variant: 'destructive' });
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      await notificationService.deleteNotification(notificationId);
      await fetchNotifications();
    } catch (err) {
      toast({ title: "Error", description: "Failed to delete notification", variant: 'destructive' });
    }
  };
  
  const refreshNotifications = useCallback(async () => {
    if (!user) return;
    await fetchNotifications();
    const result = await notificationService.retryFailedNotifications(user);
    if (result.successful > 0) {
        toast({ title: "Success", description: `${result.successful} pending notifications sent.` });
        await fetchNotifications();
    }
  }, [user, fetchNotifications, toast]);

  useEffect(() => {
    if (user) {
      fetchNotifications();
    } else {
      setNotifications([]);
      setStats(null);
    }
  }, [user, fetchNotifications]);

  useEffect(() => {
    if (!autoRefresh || !user) return;
    const interval = setInterval(fetchNotifications, refreshInterval);
    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, user, fetchNotifications]);

  return {
    notifications,
    stats,
    unreadCount: stats?.unread || 0,
    isLoading,
    error,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refreshNotifications,
    retryFailedNotifications: refreshNotifications,
  };
}

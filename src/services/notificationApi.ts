import { api } from './api';
import type { Notification } from '../types';

export const notificationApi = {
  getNotifications: async (): Promise<Notification[]> => {
    return api.get<Notification[]>('/notifications');
  },

  getUnreadCount: async (): Promise<{ count: number }> => {
    return api.get<{ count: number }>('/notifications/unread-count');
  },

  createNotification: async (data: {
    userId: string;
    title: string;
    message: string;
    type?: 'info' | 'success' | 'warning' | 'error';
    link?: string;
  }): Promise<Notification> => {
    return api.post<Notification>('/notifications', data);
  },

  markAsRead: async (id: string): Promise<Notification> => {
    return api.put<Notification>(`/notifications/${id}/read`, {});
  },

  markAllAsRead: async (): Promise<{ success: boolean }> => {
    return api.put<{ success: boolean }>('/notifications/read-all', {});
  },

  deleteNotification: async (id: string): Promise<{ success: boolean }> => {
    return api.delete<{ success: boolean }>(`/notifications/${id}`);
  },

  clearAll: async (): Promise<{ success: boolean }> => {
    return api.delete<{ success: boolean }>('/notifications');
  },
};


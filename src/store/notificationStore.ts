import { create } from 'zustand';
import type { Notification } from '../types';
import { notificationApi } from '../services/notificationApi';

interface NotificationState {
  notifications: Notification[];
  isLoading: boolean;
  error: string | null;
  
  // Fetch actions
  fetchNotifications: () => Promise<void>;
  fetchUnreadCount: () => Promise<number>;
  
  // Actions
  addNotification: (notification: {
    userId: string;
    title: string;
    message: string;
    type?: 'info' | 'success' | 'warning' | 'error';
    link?: string;
  }) => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  clearAll: () => Promise<void>;
  
  // Getters
  getUnreadCount: (userId: string) => number;
  getNotifications: (userId: string) => Notification[];
  
  clearError: () => void;
}

export const useNotificationStore = create<NotificationState>()((set, get) => ({
  notifications: [],
  isLoading: false,
  error: null,

  fetchNotifications: async () => {
    try {
      set({ isLoading: true, error: null });
      const notifications = await notificationApi.getNotifications();
      set({ notifications, isLoading: false });
    } catch (error: any) {
      console.error('Fetch notifications error:', error);
      set({ error: error.message || 'Bildirimler yüklenemedi', isLoading: false });
    }
  },

  fetchUnreadCount: async () => {
    try {
      const { count } = await notificationApi.getUnreadCount();
      return count;
    } catch (error: any) {
      console.error('Fetch unread count error:', error);
      return 0;
    }
  },

  addNotification: async (notificationData) => {
    try {
      set({ error: null });
      const newNotification = await notificationApi.createNotification(notificationData);
      set((state) => ({
        notifications: [newNotification, ...state.notifications],
      }));
    } catch (error: any) {
      console.error('Add notification error:', error);
      set({ error: error.message || 'Bildirim oluşturulamadı' });
      // Don't throw - notifications are not critical
    }
  },

  markAsRead: async (notificationId) => {
    try {
      set({ error: null });
      const updated = await notificationApi.markAsRead(notificationId);
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === notificationId ? updated : n
        ),
      }));
    } catch (error: any) {
      console.error('Mark as read error:', error);
      set({ error: error.message || 'Bildirim okunamadı olarak işaretlenemedi' });
      // Optimistic update
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === notificationId ? { ...n, read: true } : n
        ),
      }));
    }
  },

  markAllAsRead: async () => {
    try {
      set({ error: null });
      await notificationApi.markAllAsRead();
      try {
        const authStore = (await import('./authStore')).useAuthStore;
        const user = authStore.getState().user;
        if (user) {
          set((state) => ({
            notifications: state.notifications.map((n) =>
              n.userId === user.id ? { ...n, read: true } : n
            ),
          }));
        }
      } catch (authError) {
        console.error('Failed to get user from auth store:', authError);
      }
    } catch (error: any) {
      console.error('Mark all as read error:', error);
      set({ error: error.message || 'Tüm bildirimler okunamadı olarak işaretlenemedi' });
    }
  },

  deleteNotification: async (notificationId) => {
    try {
      set({ error: null });
      await notificationApi.deleteNotification(notificationId);
      set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== notificationId),
      }));
    } catch (error: any) {
      console.error('Delete notification error:', error);
      set({ error: error.message || 'Bildirim silinemedi' });
      throw error;
    }
  },

  clearAll: async () => {
    try {
      set({ error: null });
      await notificationApi.clearAll();
      set({ notifications: [] });
    } catch (error: any) {
      console.error('Clear all notifications error:', error);
      set({ error: error.message || 'Tüm bildirimler silinemedi' });
      throw error;
    }
  },

  getUnreadCount: (userId) => {
    return get().notifications.filter((n) => n.userId === userId && !n.read).length;
  },

  getNotifications: (userId) => {
    return get().notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  clearError: () => set({ error: null }),
}));

// Initialize: Fetch notifications on mount if authenticated
if (typeof window !== 'undefined') {
  const checkAndFetch = async () => {
    try {
      const authStore = (await import('./authStore')).useAuthStore;
      const { isAuthenticated } = authStore.getState();
      if (isAuthenticated) {
        useNotificationStore.getState().fetchNotifications();
      }
    } catch (error) {
      console.error('Failed to initialize notification store:', error);
    }
  };
  checkAndFetch();
  
  // Listen for logout events
  window.addEventListener('auth:logout', () => {
    useNotificationStore.setState({ notifications: [] });
  });
}

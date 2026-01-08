import { useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Loading } from '../components/Loading';
import { format } from 'date-fns';

export const NotificationsPage = () => {
  const { user } = useAuthStore();
  const { 
    notifications,
    isLoading,
    getNotifications, 
    markAsRead, 
    markAllAsRead, 
    deleteNotification,
    clearAll,
    fetchNotifications,
  } = useNotificationStore();
  const navigate = useNavigate();

  // Fetch notifications on mount
  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user, fetchNotifications]);

  const userNotifications = useMemo(() => {
    if (!user) return [];
    return getNotifications(user.id);
  }, [user, notifications, getNotifications]);

  const unreadCount = useMemo(() => {
    if (!user) return 0;
    return useNotificationStore.getState().getUnreadCount(user.id);
  }, [user, notifications]);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      default: return 'ℹ️';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-300';
      case 'warning':
        return 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border-amber-500/30 text-amber-300';
      case 'error':
        return 'bg-gradient-to-r from-rose-500/20 to-pink-500/20 border-rose-500/30 text-rose-300';
      default:
        return 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-cyan-500/30 text-cyan-300';
    }
  };

  const handleNotificationClick = async (notification: typeof userNotifications[0]) => {
    if (!notification.read) {
      await markAsRead(notification.id);
    }
    
    if (notification.link) {
      navigate(notification.link);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!user) return;
    await markAllAsRead();
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteNotification(id);
    } catch (error: any) {
      console.error('Failed to delete notification:', error);
    }
  };

  const handleClearAll = async () => {
    if (!user) return;
    if (!confirm('Tüm bildirimleri silmek istediğinizden emin misiniz?')) {
      return;
    }
    try {
      await clearAll();
    } catch (error: any) {
      console.error('Failed to clear all notifications:', error);
    }
  };

  if (!user) return null;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loading />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Bildirimler</h1>
          <p className="text-gray-400">
            {unreadCount > 0 
              ? `${unreadCount} okunmamış bildirim` 
              : 'Tüm bildirimleriniz'}
          </p>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <Button
              variant="outline"
              onClick={handleMarkAllAsRead}
            >
              Tümünü Okundu İşaretle
            </Button>
          )}
          {userNotifications.length > 0 && (
            <Button
              variant="danger"
              size="sm"
              onClick={handleClearAll}
            >
              Tümünü Temizle
            </Button>
          )}
        </div>
      </div>

      {userNotifications.length === 0 ? (
        <Card>
          <EmptyState
            icon="🔔"
            title="Henüz bildirim yok"
            description="Yeni bildirimler burada görünecektir"
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {userNotifications.map((notification) => (
            <Card
              key={notification.id}
              hover
              className={`cursor-pointer transition-all ${
                !notification.read ? 'ring-2 ring-cyan-500/30' : ''
              }`}
              onClick={() => handleNotificationClick(notification)}
            >
              <div className="flex items-start gap-4">
                <div className={`text-2xl p-2 rounded-lg ${getNotificationColor(notification.type)}`}>
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className={`text-lg font-bold ${!notification.read ? 'text-cyan-300' : 'text-gray-200'}`}>
                      {notification.title}
                    </h3>
                    {!notification.read && (
                      <span className="px-2 py-0.5 bg-cyan-500 text-white rounded-full text-xs font-medium shrink-0">
                        Yeni
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-300 mb-2">
                    {notification.message}
                  </p>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-500">
                      {format(new Date(notification.createdAt), 'dd MMMM yyyy HH:mm')}
                    </p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(notification.id);
                      }}
                      className="text-xs text-gray-400 hover:text-red-400 transition-colors"
                    >
                      Sil
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};


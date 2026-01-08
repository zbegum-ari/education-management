import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';
import { ProfileDropdown } from './ProfileDropdown';

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const { user } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const { getUnreadCount } = useNotificationStore();
  
  const unreadCount = user ? getUnreadCount(user.id) : 0;

  const isActive = (path: string) => {
    if (path === '/assignments') {
      return location.pathname === '/assignments' || location.pathname === '/exams';
    }
    if (path === '/my-assignments') {
      return location.pathname === '/my-assignments' || location.pathname === '/my-exams';
    }
    return location.pathname === path;
  };

  if (!user) return <>{children}</>;

  const isTeacher = user.role === 'teacher';
  const navItems = isTeacher
    ? [
        { path: '/dashboard', label: 'Dashboard', icon: '📊' },
        { path: '/calendar', label: 'Takvim', icon: '📅' },
        { path: '/announcements', label: 'Duyurular', icon: '📢' },
        { path: '/classes', label: 'Dersler', icon: '📚' },
        { path: '/assignments', label: 'Ödevler ve Sınavlar', icon: '📝' },
        { path: '/grades', label: 'Notlar', icon: '⭐' },
      ]
    : [
        { path: '/dashboard', label: 'Dashboard', icon: '📊' },
        { path: '/join-class', label: 'Sınıfa Katıl', icon: '🔗' },
        { path: '/calendar', label: 'Takvim', icon: '📅' },
        { path: '/student-announcements', label: 'Duyurular', icon: '📢' },
        { path: '/my-assignments', label: 'Ödevlerim ve Sınavlarım', icon: '📝' },
        { path: '/my-grades', label: 'Notlarım', icon: '⭐' },
      ];

  return (
    <div className="min-h-screen text-gray-50">
      <nav className="relative bg-slate-900/80 backdrop-blur-xl border-b border-cyan-500/20 shadow-2xl shadow-cyan-900/10 z-40">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center flex-1">
              <div className="flex-shrink-0 mr-8 lg:mr-12 flex items-center gap-2 lg:gap-3">
                <img 
                  src="/bee.svg" 
                  alt="BeEdu Logo" 
                  className="h-8 w-8 lg:h-10 lg:w-10 flex-shrink-0 drop-shadow-lg"
                />
                <h1 className="text-lg lg:text-xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent drop-shadow-lg">
                  BeEdu
                </h1>
              </div>
              <div className="hidden sm:flex items-center space-x-1 lg:space-x-2">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`inline-flex items-center px-3 lg:px-4 py-2.5 border-b-2 text-sm font-medium transition-all duration-300 rounded-t-lg ${
                      isActive(item.path)
                        ? 'border-cyan-400 text-cyan-300 bg-gradient-to-b from-cyan-500/20 to-transparent shadow-lg shadow-cyan-500/20'
                        : 'border-transparent text-gray-300 hover:text-cyan-300 hover:border-cyan-400/50 hover:bg-gradient-to-b from-cyan-500/10 to-transparent'
                    }`}
                  >
                    <span className="mr-1.5 lg:mr-2 text-base">{item.icon}</span>
                    <span className="whitespace-nowrap">{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="relative flex items-center gap-3 flex-shrink-0 ml-4 lg:ml-6 z-50">
              {/* Bildirim İkonu */}
              <button
                onClick={() => navigate('/notifications')}
                className="relative p-2 text-gray-300 hover:text-cyan-300 hover:bg-cyan-500/10 rounded-lg transition-all"
                title="Bildirimler"
              >
                <span className="text-xl">🔔</span>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center border-2 border-slate-900">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              <ProfileDropdown />
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
};


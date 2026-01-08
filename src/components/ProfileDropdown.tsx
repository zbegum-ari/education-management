import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export const ProfileDropdown = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsOpen(false);
  };

  // Avatar URL helper - Base64 ise data URL formatına çevir
  const getAvatarUrl = (avatar?: string) => {
    if (!avatar) return null;
    // Eğer zaten data URL formatındaysa (data:image/...) olduğu gibi kullan
    if (avatar.startsWith('data:')) {
      return avatar;
    }
    // Eğer sadece base64 string ise, data URL formatına çevir
    return `data:image/png;base64,${avatar}`;
  };

  if (!user) return null;

  const avatarUrl = getAvatarUrl(user.avatar);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 lg:gap-3 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-slate-900 rounded-xl px-3 py-2 hover:bg-cyan-500/10 transition-all duration-300"
      >
        <div className="text-right hidden lg:block">
          <div className="text-sm font-medium text-white leading-tight">{user.name}</div>
          <div className="text-xs text-gray-300 capitalize leading-tight">
            {user.role === 'teacher' ? 'Öğretmen' : 'Öğrenci'}
          </div>
        </div>
        {avatarUrl ? (
          <div className="h-9 w-9 lg:h-10 lg:w-10 rounded-full overflow-hidden shadow-lg shadow-cyan-500/30 flex-shrink-0 ring-2 ring-cyan-500/30">
            <img
              src={avatarUrl}
              alt={user.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                // Avatar yüklenemezse gizle
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        ) : (
          <div className="h-9 w-9 lg:h-10 lg:w-10 rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 flex items-center justify-center text-white font-semibold hover:from-cyan-400 hover:via-blue-400 hover:to-indigo-400 transition-all shadow-lg shadow-cyan-500/30 flex-shrink-0 ring-2 ring-cyan-500/30">
            {user.name.charAt(0).toUpperCase()}
          </div>
        )}
        <svg
          className={`w-4 h-4 text-gray-300 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-gradient-to-br from-slate-900/95 via-slate-800/95 to-slate-900/95 backdrop-blur-xl border-2 border-cyan-500/30 rounded-2xl shadow-2xl shadow-cyan-900/30 z-[9999] animate-in fade-in overflow-hidden">
          <div className="p-4 border-b border-cyan-500/20 bg-gradient-to-r from-cyan-500/10 to-transparent">
            <div className="flex items-center gap-3 mb-3">
              {avatarUrl ? (
                <div className="h-12 w-12 rounded-full overflow-hidden ring-2 ring-cyan-500/30 flex-shrink-0">
                  <img
                    src={avatarUrl}
                    alt={user.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Avatar yüklenemezse gizle
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              ) : (
                <div className="h-12 w-12 rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 flex items-center justify-center text-white font-semibold ring-2 ring-cyan-500/30 flex-shrink-0">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                <p className="text-xs text-gray-400 mt-0.5 truncate">{user.email}</p>
              </div>
            </div>
            <p className="text-xs bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent capitalize font-semibold">
              {user.role === 'teacher' ? 'Öğretmen' : 'Öğrenci'}
            </p>
          </div>
          <div className="py-1.5">
            <Link
              to="/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:bg-gradient-to-r hover:from-cyan-500/20 hover:to-blue-500/20 hover:text-cyan-300 transition-all duration-200"
            >
              <span className="text-base">👤</span>
              <span>Profil</span>
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:bg-red-900/40 hover:text-red-300 transition-colors text-left"
            >
              <span className="text-base">🚪</span>
              <span>Çıkış Yap</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};


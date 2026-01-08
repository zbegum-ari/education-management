import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole } from '../types';
import { authApi } from '../services/authApi';
import { tokenManager } from '../services/api';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, name: string, role: UserRole) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  updateUserProfile: (updates: Partial<Pick<User, 'name' | 'email'>>) => Promise<void>;
  updateUserAvatar: (avatar: string) => Promise<void>;
  getCurrentUser: () => Promise<void>;
  initializeAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      token: null,
      isLoading: false,

      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true });
          const response = await authApi.login(email, password);

          if (response.success && response.token && response.user) {
            tokenManager.set(response.token);
            set({
              user: response.user,
              isAuthenticated: true,
              token: response.token,
            });
            return { success: true };
          }

          return { success: false, error: 'Giriş başarısız!' };
        } catch (error: any) {
          console.error('Login error:', error);
          return {
            success: false,
            error: error.message || 'E-posta veya şifre hatalı!',
          };
        } finally {
          set({ isLoading: false });
        }
      },

      register: async (email: string, password: string, name: string, role: UserRole) => {
        try {
          set({ isLoading: true });

          if (password.length < 6) {
            return { success: false, error: 'Şifre en az 6 karakter olmalıdır!' };
          }

          const response = await authApi.register(email, password, name, role);

          if (response.success && response.token && response.user) {
            tokenManager.set(response.token);
            set({
              user: response.user,
              isAuthenticated: true,
              token: response.token,
            });
            return { success: true };
          }

          return { success: false, error: 'Kayıt başarısız!' };
        } catch (error: any) {
          console.error('Register error:', error);
          return {
            success: false,
            error: error.message || 'Kayıt başarısız!',
          };
        } finally {
          set({ isLoading: false });
        }
      },

      logout: () => {
        tokenManager.remove();
        set({
          user: null,
          isAuthenticated: false,
          token: null,
        });
        // Dispatch logout event for other stores
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('auth:logout'));
        }
      },

      changePassword: async (currentPassword: string, newPassword: string) => {
        try {
          if (newPassword.length < 6) {
            return { success: false, error: 'Yeni şifre en az 6 karakter olmalıdır!' };
          }

          await authApi.changePassword(currentPassword, newPassword);
          return { success: true };
        } catch (error: any) {
          console.error('Change password error:', error);
          return {
            success: false,
            error: error.message || 'Şifre değiştirilemedi!',
          };
        }
      },

      updateUserProfile: async (updates: Partial<Pick<User, 'name' | 'email'>>) => {
        try {
          const updatedUser = await authApi.updateProfile(updates);
          set({ user: updatedUser });
        } catch (error: any) {
          console.error('Update profile error:', error);
          throw error;
        }
      },

      updateUserAvatar: async (avatar: string) => {
        try {
          const updatedUser = await authApi.updateAvatar(avatar);
          set({ user: updatedUser });
        } catch (error: any) {
          console.error('Update avatar error:', error);
          throw error;
        }
      },

      getCurrentUser: async () => {
        try {
          const user = await authApi.getCurrentUser();
          set({ user, isAuthenticated: true });
        } catch (error: any) {
          console.error('Get current user error:', error);
          // Token geçersizse logout yap
          if (error.status === 401) {
            get().logout();
          }
        }
      },

      initializeAuth: async () => {
        const token = tokenManager.get();
        if (token) {
          // Token varsa mevcut kullanıcıyı yükle
          const storedState = get();
          if (storedState.token === token && storedState.user) {
            // Token eşleşiyorsa, user'ı doğrula
            try {
              await get().getCurrentUser();
            } catch {
              // Token geçersizse logout
              get().logout();
            }
          } else {
            // Token değişmiş veya user yoksa, yeni token ile user'ı yükle
            set({ token });
            try {
              await get().getCurrentUser();
            } catch {
              get().logout();
            }
          }
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        token: state.token,
      }),
    }
  )
);

// Initialize auth on mount
if (typeof window !== 'undefined') {
  useAuthStore.getState().initializeAuth();
}

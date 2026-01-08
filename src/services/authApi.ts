import { api } from './api';
import type { User } from '../types';

interface LoginResponse {
  success: boolean;
  token: string;
  user: User;
}

interface RegisterResponse {
  success: boolean;
  token: string;
  user: User;
}

export const authApi = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    return api.post<LoginResponse>('/auth/login', { email, password });
  },

  register: async (
    email: string,
    password: string,
    name: string,
    role: 'teacher' | 'student'
  ): Promise<RegisterResponse> => {
    return api.post<RegisterResponse>('/auth/register', {
      email,
      password,
      name,
      role,
    });
  },

  getCurrentUser: async (): Promise<User> => {
    return api.get<User>('/users/me');
  },

  updateProfile: async (updates: Partial<Pick<User, 'name' | 'email'>>): Promise<User> => {
    return api.put<User>('/users/me', updates);
  },

  updateAvatar: async (avatar: string): Promise<User> => {
    return api.put<User>('/users/me/avatar', { avatar });
  },

  changePassword: async (
    currentPassword: string,
    newPassword: string
  ): Promise<{ success: boolean }> => {
    return api.put<{ success: boolean }>('/users/me/password', {
      currentPassword,
      newPassword,
    });
  },

  getStudents: async (): Promise<User[]> => {
    return api.get<User[]>('/users/students');
  },
};


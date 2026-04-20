import api from './api';
import { AuthResponse, User } from '@/types';

export const authService = {
  async register(data: { email: string; password: string; name: string; phone?: string }): Promise<AuthResponse> {
    const response = await api.post('/auth/register', data);
    this.saveTokens(response.data);
    return response.data;
  },

  async login(data: { email: string; password: string }): Promise<AuthResponse> {
    const response = await api.post('/auth/login', data);
    this.saveTokens(response.data);
    return response.data;
  },

  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      this.clearTokens();
    }
  },

  saveTokens(data: AuthResponse) {
    localStorage.setItem('access_token', data.accessToken);
    localStorage.setItem('refresh_token', data.refreshToken);
    localStorage.setItem('user', JSON.stringify(data.user));
  },

  clearTokens() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  },

  getUser(): User | null {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated(): boolean {
    if (typeof window === 'undefined') return false;
    return !!localStorage.getItem('access_token');
  },
};

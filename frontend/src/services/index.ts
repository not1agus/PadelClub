import api from './api';
export { default as api } from './api';
import { Reservation } from '@/types';

export const reservationsService = {
  async create(data: {
    courtId: string;
    startTime: string;
    isForRanking?: boolean;
    notes?: string;
  }): Promise<Reservation> {
    const response = await api.post('/reservations', data);
    return response.data;
  },

  async getMyReservations(page: number = 1, limit: number = 20) {
    const response = await api.get('/reservations', {
      params: { page, limit },
    });
    return response.data;
  },

  async getAll(page: number = 1, limit: number = 50) {
    const response = await api.get('/reservations/all', {
      params: { page, limit },
    });
    return response.data;
  },

  async getAvailability(date: string) {
    const response = await api.get('/reservations/availability', {
      params: { date },
    });
    return response.data;
  },

  async getById(id: string): Promise<Reservation> {
    const response = await api.get(`/reservations/${id}`);
    return response.data;
  },

  async cancel(id: string) {
    const response = await api.delete(`/reservations/${id}`);
    return response.data;
  },

  async adminDelete(id: string) {
    const response = await api.delete(`/reservations/${id}/admin`);
    return response.data;
  },
};

export const courtsService = {
  async getAll(includeInactive: boolean = false) {
    const response = await api.get('/courts', {
      params: { includeInactive },
    });
    return response.data;
  },

  async getById(id: string) {
    const response = await api.get(`/courts/${id}`);
    return response.data;
  },

  async checkAvailability(courtId: string, startTime: string, endTime: string) {
    const response = await api.get(`/courts/${courtId}/availability`, {
      params: { startTime, endTime },
    });
    return response.data;
  },

  async create(data: { name: string; description?: string; isActive?: boolean }) {
    const response = await api.post('/courts', data);
    return response.data;
  },
};

export const matchesService = {
  async create(data: {
    reservationId: string;
    categoryId: string;
    playerIds: string[];
    teams: number[];
  }) {
    const response = await api.post('/matches', data);
    return response.data;
  },

  async getAll(status?: string, categoryId?: string, page: number = 1, limit: number = 20) {
    const response = await api.get('/matches', {
      params: { status, categoryId, page, limit },
    });
    return response.data;
  },

  async getPending() {
    const response = await api.get('/matches/pending');
    return response.data;
  },

  async approve(id: string) {
    const response = await api.patch(`/matches/${id}/approve`);
    return response.data;
  },

  async reject(id: string, reason?: string) {
    const response = await api.patch(`/matches/${id}/reject`, { reason });
    return response.data;
  },

  async updateScore(id: string, team1Score: number, team2Score: number) {
    const response = await api.patch(`/matches/${id}/score`, {
      team1Score,
      team2Score,
    });
    return response.data;
  },
};

export const rankingService = {
  async getByCategory(categoryId: string, page: number = 1, limit: number = 50) {
    const response = await api.get(`/ranking/category/${categoryId}`, {
      params: { page, limit },
    });
    return response.data;
  },

  async getPairsRanking(categoryId: string) {
    const response = await api.get(`/ranking/category/${categoryId}/pairs`);
    return response.data;
  },

  async getByUser(userId: string) {
    const response = await api.get(`/ranking/user/${userId}`);
    return response.data;
  },

  async getMyRanking() {
    const response = await api.get('/ranking/me');
    return response.data;
  },
};

export const categoriesService = {
  async getAll() {
    const response = await api.get('/categories');
    return response.data;
  },

  async getById(id: string) {
    const response = await api.get(`/categories/${id}`);
    return response.data;
  },
};

export const newsService = {
  async getAll(page: number = 1, limit: number = 20, onlyPublished: boolean = true) {
    const response = await api.get('/news', {
      params: { page, limit, onlyPublished },
    });
    return response.data;
  },

  async getById(id: string) {
    const response = await api.get(`/news/${id}`);
    return response.data;
  },

  async create(data: { title: string; content: string; isPublished?: boolean }) {
    const response = await api.post('/news', data);
    return response.data;
  },
};

export const usersService = {
  async search(query: string) {
    const response = await api.get('/users/search', { params: { q: query } });
    return response.data;
  },
};

export const adminService = {
  async getDashboard() {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  async createBlockedSchedule(data: {
    courtId?: string;
    startTime: string;
    endTime: string;
    reason?: string;
  }) {
    const response = await api.post('/admin/block-schedule', data);
    return response.data;
  },

  async getBlockedSchedules() {
    const response = await api.get('/admin/block-schedule');
    return response.data;
  },

  async removeBlockedSchedule(id: string) {
    const response = await api.delete(`/admin/block-schedule/${id}`);
    return response.data;
  },
};

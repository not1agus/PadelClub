export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: 'USER' | 'ADMIN' | 'RESPONSABLE';
  isBlocked: boolean;
  categories?: UserCategory[];
}

export interface UserCategory {
  id: string;
  category: Category;
}

export interface Category {
  id: string;
  name: string;
  level: number;
  description?: string;
}

export interface Court {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
}

export interface Reservation {
  id: string;
  courtId: string;
  userId: string;
  startTime: string;
  endTime: string;
  isForRanking: boolean;
  notes?: string;
  court?: Court;
  user?: User;
  match?: Match;
}

export interface Match {
  id: string;
  reservationId: string;
  categoryId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  team1Score?: number;
  team2Score?: number;
  approvedBy?: string;
  approvedAt?: string;
  rejectedReason?: string;
  reservation?: Reservation;
  category?: Category;
  players?: MatchPlayer[];
}

export interface MatchPlayer {
  id: string;
  matchId: string;
  userId: string;
  team: number;
  user?: User;
}

export interface RankingEntry {
  id: string;
  userId: string;
  categoryId: string;
  points: number;
  matchesWon: number;
  matchesLost: number;
  user?: User;
  category?: Category;
}

export interface News {
  id: string;
  title: string;
  content: string;
  authorId: string;
  isPublished: boolean;
  author?: User;
  publishedAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

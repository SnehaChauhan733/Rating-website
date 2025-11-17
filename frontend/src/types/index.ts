export type UserRole = 'admin' | 'normal' | 'store_owner';

export interface User {
  id: string;
  name: string;
  email: string;
  address: string;
  role: UserRole;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface StoreSummary {
  id: string;
  name: string;
  email: string;
  address: string;
  ownerId?: string | null;
  overallRating: number | null;
  ratingCount: number;
  userRating: number | null;
  createdAt: string;
}

export interface RatingEntry {
  id: string;
  score: number;
  submittedAt: string;
  user: Pick<User, 'id' | 'name' | 'email'>;
}

export interface OwnerDashboardItem {
  store: {
    id: string;
    name: string;
    address: string;
  };
  averageRating: number | null;
  ratings: RatingEntry[];
}

export interface AdminDashboardMetrics {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}


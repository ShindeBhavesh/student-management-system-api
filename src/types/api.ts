export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: string[];
}

export interface LoginResponse {
  token: string;
  expiresAt: string;
}

export interface Student {
  id: number;
  name: string;
  email: string;
  age?: number | null;
  course: string;
  createdDate: string;
}

// Types used by useAuth hook

export interface User {
  uuid: string;
  email: string;
  name: string;
  phoneNumber?: string;
  role: string;
  isActive: boolean;
  isVerified: boolean;
  createdAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  userUuid: string;
  email: string;
  name: string;
  role: string;
  phoneNumber?: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: string;
  phoneNumber?: string;
}
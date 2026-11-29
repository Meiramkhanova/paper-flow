export interface Researcher {
  id: number;
  fullName: string;
  institution: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  createdAt: string;
  researcher: Researcher | null;
}

export interface AuthResponse {
  token: string;
  user: User;
}

import { request } from '@/shared/api/http';
import type { User } from '@/entities/session';

export const updateUsername = (username: string) =>
  request<User>('/profile/username', { method: 'PATCH', body: { username } });

import { api } from '@/shared/api/http';
import type { User } from '@/entities/session';

export const updateUsername = async (username: string) => {
  const { data } = await api.patch<User>('/profile/username', { username });
  return data;
};

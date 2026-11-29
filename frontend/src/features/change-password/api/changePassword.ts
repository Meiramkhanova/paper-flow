import { request } from '@/shared/api/http';

export const changePassword = (currentPassword: string, newPassword: string) =>
  request<{ message: string }>('/profile/password', {
    method: 'PATCH',
    body: { currentPassword, newPassword },
  });

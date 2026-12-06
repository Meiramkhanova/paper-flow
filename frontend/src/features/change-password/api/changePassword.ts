import { api } from '@/shared/api/http';

export const changePassword = async (
  currentPassword: string,
  newPassword: string,
) => {
  const { data } = await api.patch<{ message: string }>('/profile/password', {
    currentPassword,
    newPassword,
  });
  return data;
};

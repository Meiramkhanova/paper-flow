import { prisma } from '../prisma/client';
import { BadRequestError, ConflictError, UnauthorizedError } from '../errors/AppError';
import { hashPassword, verifyPassword } from '../utils/password';
import { publicUserSelect } from './auth.service';

export async function updateUsername(userId: number, username: string) {
  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing && existing.id !== userId) {
    throw new ConflictError('Username already taken');
  }

  return prisma.user.update({
    where: { id: userId },
    data: { username },
    select: publicUserSelect,
  });
}

export async function changePassword(
  userId: number,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true },
  });
  if (!user) throw new UnauthorizedError('User no longer exists');

  const isValid = await verifyPassword(currentPassword, user.passwordHash);
  if (!isValid) throw new BadRequestError('Current password is incorrect');

  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });
}

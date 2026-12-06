import { prisma } from "../prisma/client";
import { ConflictError, UnauthorizedError } from "../errors/AppError";
import { hashPassword, verifyPassword } from "../utils/password";
import { signToken } from "../utils/jwt";

type SignupInput = {
  username: string;
  email: string;
  password: string;
  fullName: string;
  institution: string;
};

type LoginInput = {
  email: string;
  password: string;
};

export const publicUserSelect = {
  id: true,
  username: true,
  email: true,
  createdAt: true,
  updatedAt: true,
  researcher: {
    select: { id: true, fullName: true, institution: true },
  },
} as const;

const INVALID_CREDENTIALS = "Invalid email or password";

export async function signup(input: SignupInput) {
  const { username, email, password, fullName, institution } = input;

  const userByEmail = await prisma.user.findUnique({ where: { email } });
  if (userByEmail) throw new ConflictError("Email already registered");

  const userByUsername = await prisma.user.findUnique({ where: { username } });
  if (userByUsername) throw new ConflictError("Username already taken");

  const researcherByEmail = await prisma.researcher.findUnique({
    where: { email },
  });
  if (researcherByEmail)
    throw new ConflictError(`Email already exists: ${email}`);

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      username,
      email,
      passwordHash,
      researcher: {
        create: { fullName, email, institution },
      },
    },
    select: publicUserSelect,
  });

  return { token: signToken(user.id), user };
}

export async function login(input: LoginInput) {
  const record = await prisma.user.findUnique({
    where: { email: input.email },
    select: { ...publicUserSelect, passwordHash: true },
  });
  if (!record) throw new UnauthorizedError(INVALID_CREDENTIALS);

  const { passwordHash, ...user } = record;
  const isValid = await verifyPassword(input.password, passwordHash);
  if (!isValid) throw new UnauthorizedError(INVALID_CREDENTIALS);

  return { token: signToken(user.id), user };
}

export async function getCurrentUser(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: publicUserSelect,
  });
  if (!user) throw new UnauthorizedError("User no longer exists");
  return user;
}

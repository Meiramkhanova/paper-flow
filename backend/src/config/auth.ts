const DEFAULT_EXPIRES_IN_SECONDS = 7200;

export type AuthConfig = {
  secret: string;
  expiresInSeconds: number;
};

export function getAuthConfig(): AuthConfig {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "JWT_SECRET must be set in .env and be at least 16 characters long",
    );
  }

  const expiresInSeconds =
    Number(process.env.JWT_EXPIRES_IN) || DEFAULT_EXPIRES_IN_SECONDS;
  return { secret, expiresInSeconds };
}

export function assertAuthConfig(): void {
  getAuthConfig();
}

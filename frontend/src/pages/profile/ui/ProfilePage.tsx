import { useSession } from '@/entities/session';
import { ChangePasswordForm } from '@/features/change-password';
import { UpdateUsernameForm } from '@/features/update-username';

export function ProfilePage() {
  const { user } = useSession();
  if (!user) return null;

  return (
    <section className="stack">
      <h1>Profile</h1>

      <div className="card">
        <p>
          <strong>Username:</strong> {user.username}
        </p>
        <p>
          <strong>Email:</strong> {user.email}
        </p>
        {user.researcher && (
          <p>
            <strong>Researcher:</strong> {user.researcher.fullName}, {user.researcher.institution}
          </p>
        )}
      </div>

      <div className="row">
        <UpdateUsernameForm />
        <ChangePasswordForm />
      </div>
    </section>
  );
}

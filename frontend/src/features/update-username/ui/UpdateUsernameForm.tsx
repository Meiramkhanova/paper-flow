import { useState, type FormEvent } from 'react';
import { useSession } from '@/entities/session';
import { toMessage } from '@/shared/api/http';
import { Alert, type AlertMessage } from '@/shared/ui/Alert';
import { updateUsername } from '../api/updateUsername';

export function UpdateUsernameForm() {
  const { user, updateUser } = useSession();
  const [username, setUsername] = useState(user?.username ?? '');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<AlertMessage | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setPending(true);
    try {
      updateUser(await updateUsername(username.trim()));
      setMessage({ type: 'success', text: 'Username updated' });
    } catch (err) {
      setMessage({ type: 'error', text: toMessage(err) });
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Username</h2>
      {message && <Alert {...message} />}

      <label className="field">
        New username
        <input
          required
          minLength={3}
          maxLength={30}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={pending}
        />
      </label>

      <button className="btn btn-primary" disabled={pending || username.trim() === user?.username}>
        Save
      </button>
    </form>
  );
}

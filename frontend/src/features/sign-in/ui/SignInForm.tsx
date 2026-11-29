import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '@/entities/session';
import { toMessage } from '@/shared/api/http';
import { Alert, type AlertMessage } from '@/shared/ui/Alert';

export function SignInForm() {
  const { signIn } = useSession();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<AlertMessage | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setPending(true);
    try {
      await signIn(form);
      navigate('/profile');
    } catch (err) {
      setMessage({ type: 'error', text: toMessage(err) });
      setPending(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h1>Sign in</h1>
      {message && <Alert {...message} />}

      <label className="field">
        Email
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          disabled={pending}
        />
      </label>

      <label className="field">
        Password
        <input
          type="password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          disabled={pending}
        />
      </label>

      <button className="btn btn-primary" disabled={pending}>
        {pending ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  );
}

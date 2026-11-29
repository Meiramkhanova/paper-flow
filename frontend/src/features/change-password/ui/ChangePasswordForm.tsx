import { useState, type FormEvent } from 'react';
import { toMessage } from '@/shared/api/http';
import { Alert, type AlertMessage } from '@/shared/ui/Alert';
import { changePassword } from '../api/changePassword';

const EMPTY_FORM = { currentPassword: '', newPassword: '', confirmPassword: '' };

export function ChangePasswordForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<AlertMessage | null>(null);

  const update = (name: keyof typeof EMPTY_FORM, value: string) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (form.newPassword !== form.confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }

    setPending(true);
    try {
      await changePassword(form.currentPassword, form.newPassword);
      setForm(EMPTY_FORM);
      setMessage({ type: 'success', text: 'Password changed' });
    } catch (err) {
      setMessage({ type: 'error', text: toMessage(err) });
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Password</h2>
      {message && <Alert {...message} />}

      <label className="field">
        Current password
        <input
          type="password"
          required
          value={form.currentPassword}
          onChange={(e) => update('currentPassword', e.target.value)}
          disabled={pending}
        />
      </label>

      <label className="field">
        New password
        <input
          type="password"
          required
          minLength={8}
          value={form.newPassword}
          onChange={(e) => update('newPassword', e.target.value)}
          disabled={pending}
        />
      </label>

      <label className="field">
        Confirm new password
        <input
          type="password"
          required
          minLength={8}
          value={form.confirmPassword}
          onChange={(e) => update('confirmPassword', e.target.value)}
          disabled={pending}
        />
      </label>

      <button className="btn btn-primary" disabled={pending}>
        Change password
      </button>
    </form>
  );
}

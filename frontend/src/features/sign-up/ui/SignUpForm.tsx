import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession, type SignUpPayload } from '@/entities/session';
import { toMessage } from '@/shared/api/http';
import { Alert, type AlertMessage } from '@/shared/ui/Alert';

const FIELDS: { name: keyof SignUpPayload; label: string; type?: string; minLength?: number }[] = [
  { name: 'username', label: 'Username', minLength: 3 },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'password', label: 'Password', type: 'password', minLength: 8 },
  { name: 'fullName', label: 'Full name' },
  { name: 'institution', label: 'Institution' },
];

const EMPTY_FORM: SignUpPayload = {
  username: '',
  email: '',
  password: '',
  fullName: '',
  institution: '',
};

export function SignUpForm() {
  const { signUp } = useSession();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<AlertMessage | null>(null);

  const update = (name: keyof SignUpPayload, value: string) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setPending(true);
    try {
      await signUp(form);
      navigate('/profile');
    } catch (err) {
      setMessage({ type: 'error', text: toMessage(err) });
      setPending(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h1>Sign up</h1>
      {message && <Alert {...message} />}

      {FIELDS.map((field) => (
        <label key={field.name} className="field">
          {field.label}
          <input
            type={field.type ?? 'text'}
            required
            minLength={field.minLength}
            value={form[field.name]}
            onChange={(e) => update(field.name, e.target.value)}
            disabled={pending}
          />
        </label>
      ))}

      <button className="btn btn-primary" disabled={pending}>
        {pending ? 'Creating account...' : 'Sign up'}
      </button>
    </form>
  );
}

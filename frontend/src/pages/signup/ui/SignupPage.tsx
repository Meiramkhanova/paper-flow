import { Link } from 'react-router-dom';
import { SignUpForm } from '@/features/sign-up';

export function SignupPage() {
  return (
    <section className="narrow stack">
      <SignUpForm />
      <p className="muted">
        Already registered? <Link to="/login">Sign in</Link>
      </p>
    </section>
  );
}

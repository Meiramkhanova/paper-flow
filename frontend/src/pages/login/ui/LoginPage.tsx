import { Link } from "react-router-dom";
import { SignInForm } from "@/features/sign-in";

export function LoginPage() {
  return (
    <section className="narrow stack">
      <SignInForm />
      <p className="muted">
        No account? <Link to="/signup">Sign up</Link>
      </p>
    </section>
  );
}

import { NavLink } from "react-router-dom";
import { useSession } from "@/entities/session";

export function Header() {
  const session = useSession();
  const isAuthenticated = session.status === "authenticated";

  return (
    <header className="header">
      <NavLink to="/" className="brand">
        PaperFlow
      </NavLink>

      <nav>
        <NavLink to="/" end>
          Journals
        </NavLink>
        {isAuthenticated && (
          <>
            <NavLink to="/manuscripts">Manuscripts</NavLink>
            <NavLink to="/submissions">Submissions</NavLink>
            <NavLink to="/profile">Profile</NavLink>
          </>
        )}
      </nav>

      {isAuthenticated ? (
        <div className="session">
          <span>@{session.user.username}</span>
          <button className="btn" onClick={session.signOut}>
            Logout
          </button>
        </div>
      ) : (
        <div className="session">
          <NavLink to="/login" className="btn btn-outline">
            Sign in
          </NavLink>
          <NavLink to="/signup" className="btn btn-primary">
            Sign up
          </NavLink>
        </div>
      )}
    </header>
  );
}

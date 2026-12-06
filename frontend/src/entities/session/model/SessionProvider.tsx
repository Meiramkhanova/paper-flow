import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { setUnauthorizedHandler, tokenStorage } from "@/shared/api/http";
import * as sessionApi from "../api/sessionApi";
import type { User } from "./types";

type SessionState =
  | { status: "loading"; user: null }
  | { status: "guest"; user: null }
  | { status: "authenticated"; user: User };

type SessionValue = SessionState & {
  signIn: (payload: sessionApi.SignInPayload) => Promise<void>;
  signUp: (payload: sessionApi.SignUpPayload) => Promise<void>;
  signOut: () => void;
  updateUser: (user: User) => void;
};

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>(() =>
    tokenStorage.get()
      ? { status: "loading", user: null }
      : { status: "guest", user: null },
  );

  useEffect(() => {
    setUnauthorizedHandler(() =>
      setState({ status: "guest", user: null }),
    );

    if (tokenStorage.get()) {
      sessionApi
        .getMe()
        .then((user) => setState({ status: "authenticated", user }))
        .catch(() => setState({ status: "guest", user: null }));
    }

    return () => setUnauthorizedHandler(null);
  }, []);

  const value: SessionValue = {
    ...state,
    signIn: async (payload) => {
      const { token, user } = await sessionApi.signIn(payload);
      tokenStorage.set(token);
      setState({ status: "authenticated", user });
    },
    signUp: async (payload) => {
      const { token, user } = await sessionApi.signUp(payload);
      tokenStorage.set(token);
      setState({ status: "authenticated", user });
    },
    signOut: () => {
      tokenStorage.clear();
      setState({ status: "guest", user: null });
    },
    updateUser: (user) => {
      setState((prev) =>
        prev.status === "authenticated"
          ? { status: "authenticated", user }
          : prev,
      );
    },
  };

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}

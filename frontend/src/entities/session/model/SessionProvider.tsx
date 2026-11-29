import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { UNAUTHORIZED_EVENT, tokenStorage } from '@/shared/api/http';
import * as sessionApi from '../api/sessionApi';
import type { AuthResponse, User } from './types';

type Status = 'loading' | 'guest' | 'authenticated';

interface SessionValue {
  user: User | null;
  status: Status;
  signIn: (payload: sessionApi.SignInPayload) => Promise<void>;
  signUp: (payload: sessionApi.SignUpPayload) => Promise<void>;
  signOut: () => void;
  updateUser: (user: User) => void;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<Status>(tokenStorage.get() ? 'loading' : 'guest');

  useEffect(() => {
    const drop = () => {
      setUser(null);
      setStatus('guest');
    };
    window.addEventListener(UNAUTHORIZED_EVENT, drop);

    if (tokenStorage.get()) {
      sessionApi
        .getMe()
        .then((me) => {
          setUser(me);
          setStatus('authenticated');
        })
        .catch(drop);
    }

    return () => window.removeEventListener(UNAUTHORIZED_EVENT, drop);
  }, []);

  const start = ({ token, user: nextUser }: AuthResponse) => {
    tokenStorage.set(token);
    setUser(nextUser);
    setStatus('authenticated');
  };

  const value: SessionValue = {
    user,
    status,
    signIn: async (payload) => start(await sessionApi.signIn(payload)),
    signUp: async (payload) => start(await sessionApi.signUp(payload)),
    signOut: () => {
      tokenStorage.clear();
      setUser(null);
      setStatus('guest');
    },
    updateUser: setUser,
  };

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}

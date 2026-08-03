import { useEffect, useMemo, useState } from "react";
import { setAuthToken } from "../api/client";
import { logout as logoutRequest } from "../../features/auth/api/authService";
import { buildSession, clearSession, loadSession, saveSession } from "./sessionStorage";
import { onSessionChange } from "./sessionEvents";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const initialSession = loadSession();
    // Applied during the initializer, not in an effect: effects run
    // child-first, so any page component that fetches on mount would
    // otherwise fire its request before this provider's effect had
    // attached the bearer token, and get a 401 on first paint.
    setAuthToken(initialSession?.accessToken);
    return initialSession;
  });

  // Still mirrored in an effect for every *subsequent* session change that
  // doesn't go through persistSession/signOut (e.g. the axios
  // interceptor's silent refresh, below). Setting the same value twice is
  // a no-op.
  useEffect(() => {
    setAuthToken(session?.accessToken);
  }, [session]);

  // The axios interceptor (client.js) lives outside React and updates
  // localStorage directly on silent token refresh or a forced sign-out (an
  // unrecoverable 401) - this is how that flows back into context state
  // without a hard page reload.
  useEffect(() => {
    return onSessionChange((nextSession) => {
      setSession(nextSession);
    });
  }, []);

  const value = useMemo(
    () => ({
      session,
      isAuthenticated: Boolean(session?.accessToken),
      persistSession(payload) {
        const nextSession = buildSession(payload);
        saveSession(nextSession);
        // Synchronously, before the caller navigates: the destination
        // page's own mount-time fetches run before this provider's effect
        // does (effects fire child-first), so waiting for the effect
        // means the first request on the new route goes out unauthorized.
        setAuthToken(nextSession.accessToken);
        setSession(nextSession);
      },
      signOut() {
        const refreshToken = session?.refreshToken;

        clearSession();
        setSession(null);
        setAuthToken(null);

        if (refreshToken) {
          logoutRequest(refreshToken).catch(() => {});
        }
      },
    }),
    [session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

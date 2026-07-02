/**
 * AuthProvider
 *
 * Provides authentication context to the entire application.
 * Currently a placeholder — wraps children with AuthContext.
 * Full implementation with Supabase in Milestone 3.
 */

import { useState, useCallback, useMemo, useEffect } from "react";
import AuthContext from "./AuthContext.js";
import authService from "./authService.js";
import supabase from "../lib/supabase.js";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize session on mount
  useEffect(() => {
    const initSession = async () => {
      const { user: currentUser, session: currentSession } = await authService.getSession();
      setUser(currentUser);
      setSession(currentSession);
      setLoading(false);
    };

    initSession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user || null);
        setSession(session || null);
        setLoading(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const result = await authService.login(email, password);
      if (result.user) {
        await authService.createProfileIfMissing(result.user.id, email);
      }
      setUser(result.user);
      setSession(result.session);
      return result;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await authService.logout();
      setUser(null);
      setSession(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const value = useMemo(() => ({
    user,
    session,
    loading,
    login,
    logout,
    isAuthenticated: user !== null && session !== null,
  }), [user, session, loading, login, logout]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
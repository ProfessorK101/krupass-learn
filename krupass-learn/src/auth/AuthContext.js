/**
 * AuthContext
 *
 * React context for authentication state.
 * Currently a placeholder — full implementation in Milestone 3.
 *
 * Future shape:
 *   user: { id, email, name, role } | null
 *   session: { accessToken, refreshToken, expiresAt } | null
 *   loading: boolean
 */

import { createContext } from "react";

const AuthContext = createContext({
  user: null,
  session: null,
  loading: false,
  login: async () => {},
  logout: async () => {},
  register: async () => {},
  refreshSession: async () => {},
  isAuthenticated: false,
});

export default AuthContext;
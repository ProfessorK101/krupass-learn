/**
 * GuestRoute
 *
 * Route guard for unauthenticated users (login/register pages).
 * Redirects authenticated users to the dashboard.
 * Currently a placeholder — full implementation in Milestone 3.
 *
 * Usage (future):
 *   <GuestRoute>
 *     <LoginPage />
 *   </GuestRoute>
 */

import AuthContext from "./AuthContext.js";

export default function GuestRoute({ children }) {
  // Placeholder — implement actual redirect logic in Milestone 3
  // const { isAuthenticated } = useContext(AuthContext);
  // if (isAuthenticated) return <Navigate to="/dashboard" />;
  return children;
}
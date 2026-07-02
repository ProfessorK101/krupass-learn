/**
 * PrivateRoute
 *
 * Route guard for authenticated users.
 * Redirects unauthenticated users to the login page.
 * Currently a placeholder — full implementation in Milestone 3.
 *
 * Usage (future):
 *   <PrivateRoute>
 *     <DashboardPage />
 *   </PrivateRoute>
 */

import AuthContext from "./AuthContext.js";

export default function PrivateRoute({ children }) {
  // Placeholder — implement actual redirect logic in Milestone 3
  // const { isAuthenticated, loading } = useContext(AuthContext);
  // if (loading) return <Spinner />;
  // if (!isAuthenticated) return <Navigate to="/login" />;
  return children;
}
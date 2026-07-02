/**
 * DashboardLayout
 *
 * Layout for the main study dashboard.
 * Shows summary stats, progress overview, and quick-access to topics.
 */

export default function DashboardLayout({ children }) {
  return (
    <div className="dashboard-layout">
      {children}
    </div>
  );
}
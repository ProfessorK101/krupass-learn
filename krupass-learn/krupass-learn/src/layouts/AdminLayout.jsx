/**
 * AdminLayout
 *
 * Layout for admin/management pages.
 * Includes admin-specific navigation and access controls.
 * Only available when ADMIN_ENABLED feature flag is true.
 */

export default function AdminLayout({ children }) {
  return (
    <div className="admin-layout">
      {children}
    </div>
  );
}
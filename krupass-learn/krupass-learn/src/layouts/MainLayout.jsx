/**
 * MainLayout
 *
 * Primary application layout.
 * Wraps all pages with Header, NavigationBar, and content area.
 */

export default function MainLayout({ children }) {
  return (
    <div className="main-layout">
      {children}
    </div>
  );
}
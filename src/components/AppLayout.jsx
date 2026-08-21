import { useState } from 'react';
import TopBar from './TopBar';

// the shell every dashboard sits in - sidebar, top bar, content
const AppLayout = ({ sidebar, title, showSearch = false, search = '', onSearchChange, children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="app-shell">
      <aside className={`app-sidebar${mobileOpen ? ' open' : ''}`}>{sidebar}</aside>
      {mobileOpen && (
        <div className="sidebar-backdrop" onClick={() => setMobileOpen(false)} />
      )}

      <div className="app-body">
        <TopBar
          title={title}
          showSearch={showSearch}
          search={search}
          onSearchChange={onSearchChange}
          onMenuClick={() => setMobileOpen((v) => !v)}
        />
        <main className="app-main">{children}</main>
      </div>
    </div>
  );
};

export default AppLayout;

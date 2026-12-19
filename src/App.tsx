import React, { useState } from 'react';
import { AppProvider, useApp } from './services/store';
import { PageId } from './types';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { LandingPage, PublicView } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { ImportReplayPage } from './pages/ImportReplayPage';
import { EventHistoryPage } from './pages/EventHistoryPage';
import { AlertsPage } from './pages/AlertsPage';
import { ResponseApprovalsPage } from './pages/ResponseApprovalsPage';
import { ResponseRulesPage } from './pages/ResponseRulesPage';
import { ModelManagementPage } from './pages/ModelManagementPage';
import { UserManagementPage } from './pages/UserManagementPage';
import { AuditLogPage } from './pages/AuditLogPage';
import { ReportsPage } from './pages/ReportsPage';
import { ProfilePage } from './pages/ProfilePage';
import { ShieldAlert } from 'lucide-react';
import { btn } from './components/ui';

const ADMIN_ONLY_PAGES: PageId[] = [
  'import-replay',
  'response-approvals',
  'response-rules',
  'models',
  'users',
  'audit',
];

const Shell: React.FC = () => {
  const { currentUser } = useApp();
  const [publicView, setPublicView] = useState<PublicView>('landing');
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);

  if (!currentUser) {
    if (publicView === 'login') return <LoginPage onNavigate={setPublicView} />;
    if (publicView === 'register') return <RegisterPage onNavigate={setPublicView} />;
    return <LandingPage onNavigate={setPublicView} />;
  }

  const isAdmin = currentUser.role === 'administrator';
  const denied = !isAdmin && ADMIN_ONLY_PAGES.includes(activePage);

  const handleInspectAlert = (alertId: string) => {
    setSelectedAlertId(alertId);
    setActivePage('alerts');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#0b0c0e] text-zinc-100">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          activePage={activePage}
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          onNavigate={setActivePage}
        />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-[1440px]">
            {denied ? (
              <div className="soc-card mx-auto mt-16 max-w-sm rounded-lg p-6 text-center">
                <ShieldAlert className="mx-auto h-6 w-6 text-zinc-500" strokeWidth={1.75} />
                <h2 className="mt-3 text-sm font-semibold text-zinc-100">
                  Administrator access required
                </h2>
                <p className="mt-1.5 text-xs text-zinc-500">
                  Your role does not have permission to open this page.
                </p>
                <button onClick={() => setActivePage('dashboard')} className={`${btn.secondary} mt-5`}>
                  Back to overview
                </button>
              </div>
            ) : activePage === 'dashboard' ? (
              <DashboardPage
                onNavigate={setActivePage}
                onInspectAlert={handleInspectAlert}
              />
            ) : activePage === 'alerts' ? (
              <AlertsPage
                globalSearch={globalSearch}
                selectedAlertId={selectedAlertId}
                onSelectAlert={setSelectedAlertId}
              />
            ) : activePage === 'events' ? (
              <EventHistoryPage globalSearch={globalSearch} />
            ) : activePage === 'import-replay' ? (
              <ImportReplayPage />
            ) : activePage === 'response-approvals' ? (
              <ResponseApprovalsPage />
            ) : activePage === 'response-rules' ? (
              <ResponseRulesPage />
            ) : activePage === 'models' ? (
              <ModelManagementPage />
            ) : activePage === 'users' ? (
              <UserManagementPage />
            ) : activePage === 'audit' ? (
              <AuditLogPage />
            ) : activePage === 'profile' ? (
              <ProfilePage />
            ) : (
              <ReportsPage />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}

export default App;

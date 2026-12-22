import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/AppShell';
import { QuickMenusModal } from './components/QuickMenusModal';
import { Toast } from './components/ui/Toast';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { HomeView } from './components/views/HomeView';
import { FinanceView } from './components/views/FinanceView';
import { AddTransactionView } from './components/views/AddTransactionView';
import { HistoryView } from './components/views/HistoryView';
import { ProfileView } from './components/views/ProfileView';

function MainContent() {
  const { activeTab } = useFinance();

  return (
    <AppShell>
      {activeTab === 'beranda' && <HomeView />}
      {activeTab === 'keuangan' && <FinanceView />}
      {activeTab === 'tambah' && <AddTransactionView />}
      {activeTab === 'histori' && <HistoryView />}
      {activeTab === 'profil' && <ProfileView />}
      <QuickMenusModal />
      <Toast />
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FinanceProvider>
        <MainContent />
      </FinanceProvider>
    </ErrorBoundary>
  );
}

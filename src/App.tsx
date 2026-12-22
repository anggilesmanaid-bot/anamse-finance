import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/AppShell';
import { QuickMenusModal } from './components/QuickMenusModal';
import { LoginScreen } from './components/LoginScreen';
import { Toast } from './components/ui/Toast';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { SecurityProvider } from './context/SecurityContext';
import { HomeView } from './components/views/HomeView';
import { FinanceView } from './components/views/FinanceView';
import { AddTransactionModal } from './components/views/AddTransactionView';
import { HistoryView } from './components/views/HistoryView';
import { ProfileView } from './components/views/ProfileView';

function MainContent() {
  const { activeTab } = useFinance();

  return (
    <AppShell>
      <div key={activeTab} className="ios-page-enter">
        {activeTab === 'beranda' && <HomeView />}
        {activeTab === 'keuangan' && <FinanceView />}
        {activeTab === 'histori' && <HistoryView />}
        {activeTab === 'profil' && <ProfileView />}
      </div>
      <AddTransactionModal />
      <QuickMenusModal />
      <LoginScreen />
      <Toast />
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FinanceProvider>
        <SecurityProvider>
          <MainContent />
        </SecurityProvider>
      </FinanceProvider>
    </ErrorBoundary>
  );
}

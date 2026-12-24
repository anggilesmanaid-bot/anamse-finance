import { useCallback, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/AppShell';
import { QuickMenusModal } from './components/QuickMenusModal';
import { LoginScreen } from './components/LoginScreen';
import { SplashScreen } from './components/SplashScreen';
import { OfflineIndicator } from './components/ui/OfflineIndicator';
import { Toast } from './components/ui/Toast';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { SecurityProvider } from './context/SecurityContext';
import { HomeView } from './components/views/HomeView';
import { FinanceView } from './components/views/FinanceView';
import { AddTransactionModal } from './components/views/AddTransactionView';
import { HistoryView } from './components/views/HistoryView';
import { ProfileView } from './components/views/ProfileView';
import { QrisScannerModal } from './components/ui/QrisScannerModal';

function MainContent() {
  const { activeTab, activeQuickMenu, openQuickMenu } = useFinance();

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
      <QrisScannerModal
        open={activeQuickMenu === 'qris'}
        onClose={() => openQuickMenu(null)}
      />
      <LoginScreen />
      <OfflineIndicator />
      <Toast />
    </AppShell>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const handleSplashFinish = useCallback(() => setShowSplash(false), []);

  return (
    <ErrorBoundary>
      <FinanceProvider>
        <SecurityProvider>
          <MainContent />
          {showSplash && <SplashScreen onFinish={handleSplashFinish} />}
        </SecurityProvider>
      </FinanceProvider>
    </ErrorBoundary>
  );
}

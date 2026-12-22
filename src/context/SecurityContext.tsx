import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  clearStoredPin,
  createOrUpdatePin,
  hasAnyLockConfigured,
  hasPinConfigured,
  readSecurityConfig,
  writeSecurityConfig,
  type AppSecurityConfig,
} from '../lib/appSecurity';

export const TEMP_PREVIEW_PIN = '123456';

interface SecurityContextValue {
  securityConfig: AppSecurityConfig;
  pinEnabled: boolean;
  usingTempPin: boolean;
  anyLockEnabled: boolean;
  loginScreenOpen: boolean;
  openLoginScreen: () => void;
  closeLoginScreen: () => void;
  savePin: (pin: string) => Promise<void>;
  disablePin: () => void;
  updateSecurityConfig: (patch: Partial<AppSecurityConfig>) => void;
}

const SecurityContext = createContext<SecurityContextValue | null>(null);

export function SecurityProvider({ children }: { children: React.ReactNode }) {
  const [securityConfig, setSecurityConfig] = useState<AppSecurityConfig>(() =>
    readSecurityConfig()
  );
  const [loginScreenOpen, setLoginScreenOpen] = useState<boolean>(true);

  const pinEnabled = useMemo(() => hasPinConfigured(securityConfig), [securityConfig]);
  const usingTempPin = !pinEnabled;
  const anyLockEnabled = useMemo(() => hasAnyLockConfigured(securityConfig), [securityConfig]);

  const openLoginScreen = useCallback(() => {
    setLoginScreenOpen(true);
  }, []);

  const closeLoginScreen = useCallback(() => {
    setLoginScreenOpen(false);
  }, []);

  const savePin = useCallback(async (pin: string) => {
    const next = await createOrUpdatePin(pin);
    setSecurityConfig(next);
  }, []);

  const disablePin = useCallback(() => {
    const next = clearStoredPin();
    setSecurityConfig(next);
  }, []);

  const updateSecurityConfig = useCallback((patch: Partial<AppSecurityConfig>) => {
    setSecurityConfig((prev) => {
      const next = { ...prev, ...patch };
      writeSecurityConfig(next);
      return next;
    });
  }, []);

  const value = useMemo<SecurityContextValue>(
    () => ({
      securityConfig,
      pinEnabled,
      usingTempPin,
      anyLockEnabled,
      loginScreenOpen,
      openLoginScreen,
      closeLoginScreen,
      savePin,
      disablePin,
      updateSecurityConfig,
    }),
    [
      securityConfig,
      pinEnabled,
      usingTempPin,
      anyLockEnabled,
      loginScreenOpen,
      openLoginScreen,
      closeLoginScreen,
      savePin,
      disablePin,
      updateSecurityConfig,
    ]
  );

  return <SecurityContext.Provider value={value}>{children}</SecurityContext.Provider>;
}

export function useSecurity() {
  const ctx = useContext(SecurityContext);
  if (!ctx) throw new Error('useSecurity must be used inside SecurityProvider');
  return ctx;
}

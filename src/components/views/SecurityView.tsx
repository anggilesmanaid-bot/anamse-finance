import React, { useEffect, useState } from 'react';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  updatePassword,
} from 'firebase/auth';
import {
  IOS27ArrowLeft,
  IOS27ChevronRight,
  IOS27Eye,
  IOS27EyeOff,
  IOS27Fingerprint,
  IOS27KeyRound,
  IOS27Lock,
  IOS27ScanFace,
  IOS27ShieldCheck,
  IOS27UserRound,
} from '../ui/IOS27Icon';
import { AppleOSSquircle } from '../ui/AppleOSIcon';
import { Modal } from '../ui/Modal';
import { PinKeypad } from '../ui/PinKeypad';
import { useFinance } from '../../context/FinanceContext';
import { useSecurity } from '../../context/SecurityContext';
import { auth } from '../../lib/firebase';
import {
  isPlatformBiometricSupported,
  registerPlatformBiometric,
  verifyStoredPin,
} from '../../lib/appSecurity';

type PinModalFlow = 'create' | 'confirm' | 'verify_old' | 'disable_verify';

export function SecurityView({ onBack }: { onBack: () => void }) {
  const {
    user,
    isGuestMode,
    profile,
    updatePreferences,
    signInGoogle,
    signOutUser,
    showToast,
  } = useFinance();
  const {
    securityConfig,
    pinEnabled,
    anyLockEnabled,
    openLoginScreen,
    savePin,
    disablePin,
    updateSecurityConfig,
  } = useSecurity();

  const [bioSupported, setBioSupported] = useState<boolean | null>(null);
  const [busyBio, setBusyBio] = useState<'touch' | 'face' | null>(null);

  // PIN modal state
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinFlow, setPinFlow] = useState<PinModalFlow>('create');
  const [pinInput, setPinInput] = useState('');
  const [pendingNewPin, setPendingNewPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [pinHint, setPinHint] = useState('');

  // Change password modal state
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  const hasPasswordProvider = Boolean(
    user?.providerData?.some((p) => p.providerId === 'password')
  );
  const hasGoogleProvider = Boolean(
    user?.providerData?.some((p) => p.providerId === 'google.com')
  );

  useEffect(() => {
    let active = true;
    void isPlatformBiometricSupported().then((ok) => {
      if (active) setBioSupported(ok);
    });
    return () => {
      active = false;
    };
  }, []);

  const triggerPinError = (msg: string) => {
    setPinError(true);
    setPinHint(msg);
    window.setTimeout(() => {
      setPinError(false);
      setPinInput('');
    }, 520);
  };

  const openPinSetup = (mode: 'setup_or_change' | 'disable') => {
    setPinInput('');
    setPendingNewPin('');
    setPinError(false);
    setPinHint('');
    if (mode === 'disable') {
      setPinFlow('disable_verify');
    } else if (pinEnabled) {
      setPinFlow('verify_old');
    } else {
      setPinFlow('create');
    }
    setPinModalOpen(true);
  };

  useEffect(() => {
    if (!pinModalOpen || pinInput.length < 6) return;

    let cancelled = false;
    const handleComplete = async () => {
      if (pinFlow === 'verify_old') {
        const ok = await verifyStoredPin(pinInput);
        if (cancelled) return;
        if (!ok) {
          triggerPinError('PIN lama tidak sesuai. Coba lagi.');
          return;
        }
        setPinInput('');
        setPinHint('');
        setPinFlow('create');
        return;
      }

      if (pinFlow === 'disable_verify') {
        const ok = await verifyStoredPin(pinInput);
        if (cancelled) return;
        if (!ok) {
          triggerPinError('PIN tidak sesuai. Gagal menonaktifkan.');
          return;
        }
        disablePin();
        setPinModalOpen(false);
        showToast('Kunci sandi (PIN) dinonaktifkan', 'info');
        return;
      }

      if (pinFlow === 'create') {
        setPendingNewPin(pinInput);
        setPinInput('');
        setPinHint('');
        setPinFlow('confirm');
        return;
      }

      if (pinFlow === 'confirm') {
        if (pinInput !== pendingNewPin) {
          triggerPinError('Konfirmasi PIN tidak sama. Ulangi.');
          return;
        }
        try {
          await savePin(pinInput);
          if (cancelled) return;
          setPinModalOpen(false);
          showToast(
            pinEnabled ? 'PIN masuk berhasil diperbarui' : 'PIN masuk berhasil dibuat',
            'success'
          );
        } catch {
          triggerPinError('Gagal menyimpan PIN pada perangkat ini.');
        }
      }
    };

    void handleComplete();
    return () => {
      cancelled = true;
    };
  }, [pinInput, pinFlow, pinModalOpen, pendingNewPin, pinEnabled, savePin, disablePin, showToast]);

  const handleToggleBiometric = async (kind: 'touch' | 'face') => {
    const label = kind === 'touch' ? 'Touch ID' : 'Face ID';
    const enabledKey = kind === 'touch' ? 'touchIdEnabled' : 'faceIdEnabled';
    const currentlyEnabled = securityConfig[enabledKey];

    if (currentlyEnabled) {
      updateSecurityConfig({ [enabledKey]: false });
      showToast(`${label} dinonaktifkan`, 'info');
      return;
    }

    setBusyBio(kind);
    try {
      const result = await registerPlatformBiometric(
        user?.email || profile.displayName || 'Finance',
        label
      );
      if (!result.ok) {
        showToast(result.message, 'error');
        return;
      }
      updateSecurityConfig({
        [enabledKey]: true,
        webAuthnCredentialId: result.credentialId,
      });
      showToast(`${label} berhasil diaktifkan`, 'success');
    } finally {
      setBusyBio(null);
    }
  };

  const handleOpenPasswordModal = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPass(false);
    setPasswordModalOpen(true);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.email || !hasPasswordProvider) return;
    if (newPassword.length < 6) {
      showToast('Kata sandi baru minimal 6 karakter', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Konfirmasi kata sandi tidak cocok', 'error');
      return;
    }

    setSavingPassword(true);
    try {
      const cred = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, cred);
      await updatePassword(user, newPassword);
      setPasswordModalOpen(false);
      showToast('Kata sandi akun berhasil diubah', 'success');
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        showToast('Kata sandi saat ini tidak sesuai', 'error');
      } else if (code === 'auth/weak-password') {
        showToast('Kata sandi baru terlalu lemah', 'error');
      } else if (code === 'auth/too-many-requests') {
        showToast('Terlalu banyak percobaan. Coba beberapa saat lagi.', 'error');
      } else {
        showToast('Gagal mengubah kata sandi akun', 'error');
      }
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSendPasswordReset = async () => {
    const targetEmail = user?.email || profile.email || '';
    if (!targetEmail) {
      showToast('Email akun tidak ditemukan', 'error');
      return;
    }
    setSendingReset(true);
    try {
      await sendPasswordResetEmail(auth, targetEmail);
      showToast(`Tautan atur ulang kata sandi dikirim ke ${targetEmail}`, 'success');
    } catch {
      showToast('Tidak dapat mengirim tautan reset kata sandi saat ini', 'error');
    } finally {
      setSendingReset(false);
    }
  };

  const pinModalTitle =
    pinFlow === 'verify_old'
      ? 'Masukkan PIN Lama'
      : pinFlow === 'disable_verify'
        ? 'Verifikasi PIN'
        : pinFlow === 'confirm'
          ? 'Konfirmasi PIN Baru'
          : pinEnabled
            ? 'Buat PIN Baru'
            : 'Buat PIN Masuk';

  const pinModalSubtitle =
    pinFlow === 'verify_old'
      ? 'Masukkan 6 digit PIN saat ini untuk mengubahnya.'
      : pinFlow === 'disable_verify'
        ? 'Masukkan 6 digit PIN untuk menonaktifkan kunci sandi.'
        : pinFlow === 'confirm'
          ? 'Masukkan ulang 6 digit PIN yang sama.'
          : 'Gunakan 6 digit angka yang mudah Anda ingat dan sulit ditebak.';

  return (
    <div key="subview-keamanan" className="max-w-[540px] mx-auto space-y-5 pt-2 pb-6 ios-page-enter">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali ke Profil"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#1C1C1E] hover:bg-[#2C2C2E] border border-white/[0.08] transition-colors cursor-pointer shrink-0"
          >
            <IOS27ArrowLeft className="w-4 h-4 text-[#0088FF]" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg font-bold tracking-tight text-[#F5F5F7] truncate">
              Masuk & Keamanan
            </h1>
            <p className="text-xs text-[#8E8E93] truncate">
              PIN, biometrik, dan kata sandi akun
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openLoginScreen}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1C1C1E] hover:bg-[#2C2C2E] border border-white/[0.08] text-xs font-semibold text-[#F5F5F7] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <IOS27Lock className="w-3.5 h-3.5 text-[#30D158]" />
          <span>Kunci</span>
        </button>
      </div>

      {/* Account Status Card */}
      <section className="rounded-2xl bg-[#1C1C1E] border border-white/[0.08] p-4 flex items-center gap-3.5">
        {profile.photoURL || user?.photoURL ? (
          <img
            src={profile.photoURL || user?.photoURL || ''}
            alt={profile.displayName}
            referrerPolicy="no-referrer"
            className="w-12 h-12 rounded-full object-cover shrink-0 bg-[#2C2C2E]"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gradient-to-b from-[#9EA4B0] to-[#636875] flex items-center justify-center shrink-0 overflow-hidden">
            <IOS27UserRound className="w-7 h-7 text-white translate-y-1" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-semibold text-[#F5F5F7] truncate">
              {profile.displayName}
            </p>
            {anyLockEnabled && (
              <IOS27ShieldCheck className="w-4 h-4 text-[#30D158] shrink-0" />
            )}
          </div>
          <p className="text-xs text-[#8E8E93] truncate mt-0.5">
            {isGuestMode
              ? 'Mode Pratinjau Lokal'
              : user?.email || 'Tersinkron Cloud'}
          </p>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
            anyLockEnabled
              ? 'bg-[#30D158]/16 text-[#30D158]'
              : 'bg-white/[0.07] text-[#8E8E93]'
          }`}
        >
          {anyLockEnabled ? 'Terlindungi' : 'Standar'}
        </span>
      </section>

      {/* Group: Keamanan Masuk */}
      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8E8E93] px-1">
          Keamanan Masuk
        </h2>
        <div className="rounded-2xl bg-[#1C1C1E] overflow-hidden divide-y divide-white/[0.08]">
          {/* Kunci Sandi (PIN) */}
          <button
            type="button"
            onClick={() => openPinSetup('setup_or_change')}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/[0.04] active:bg-white/[0.07] transition-colors text-left cursor-pointer"
          >
            <AppleOSSquircle gradientFrom="#FF453A" gradientTo="#C4141D" sizeClass="w-[36px] h-[36px]">
              <IOS27Lock className="w-full h-full" />
            </AppleOSSquircle>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium text-[#F5F5F7]">Kunci Sandi (PIN)</p>
              <p className="text-xs text-[#8E8E93] mt-0.5">
                {pinEnabled
                  ? 'Aktif · Ketuk untuk mengubah PIN 6 digit'
                  : 'Buat PIN 6 digit untuk masuk ke aplikasi'}
              </p>
            </div>
            <span
              className={`text-xs font-semibold shrink-0 ${
                pinEnabled ? 'text-[#30D158]' : 'text-[#8E8E93]'
              }`}
            >
              {pinEnabled ? 'Aktif' : 'Atur'}
            </span>
            <IOS27ChevronRight className="w-4 h-4 text-[#636366] shrink-0" />
          </button>

          {pinEnabled && (
            <div className="px-4 py-2.5 flex items-center justify-between gap-3 bg-white/[0.02]">
              <span className="text-xs text-[#A1A1A6]">Ingin melepas kunci PIN perangkat ini?</span>
              <button
                type="button"
                onClick={() => openPinSetup('disable')}
                className="text-xs font-semibold text-[#FF453A] hover:underline cursor-pointer shrink-0"
              >
                Nonaktifkan PIN
              </button>
            </div>
          )}

          {/* Touch ID */}
          <div className="flex items-center gap-3 px-4 py-3">
            <AppleOSSquircle gradientFrom="#FF6496" gradientTo="#D7003A" sizeClass="w-[36px] h-[36px]">
              <IOS27Fingerprint className="w-full h-full" />
            </AppleOSSquircle>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium text-[#F5F5F7]">Touch ID</p>
              <p className="text-xs text-[#8E8E93] mt-0.5">
                {securityConfig.touchIdEnabled
                  ? 'Aktif pada perangkat ini'
                  : bioSupported === false
                    ? 'Perangkat ini belum mendukung biometrik sidik jari'
                    : 'Masuk cepat menggunakan sidik jari'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={securityConfig.touchIdEnabled}
              aria-label="Aktifkan Touch ID"
              disabled={busyBio !== null}
              onClick={() => void handleToggleBiometric('touch')}
              className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0 cursor-pointer disabled:opacity-50 ${
                securityConfig.touchIdEnabled
                  ? 'bg-[#30D158] justify-end'
                  : 'bg-[#3A3A3C] justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow" />
            </button>
          </div>

          {/* Face ID */}
          <div className="flex items-center gap-3 px-4 py-3">
            <AppleOSSquircle gradientFrom="#64D2FF" gradientTo="#007AFF" sizeClass="w-[36px] h-[36px]">
              <IOS27ScanFace className="w-full h-full" />
            </AppleOSSquircle>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium text-[#F5F5F7]">Face ID</p>
              <p className="text-xs text-[#8E8E93] mt-0.5">
                {securityConfig.faceIdEnabled
                  ? 'Aktif pada perangkat ini'
                  : bioSupported === false
                    ? 'Perangkat ini belum mendukung pengenalan wajah'
                    : 'Masuk cepat menggunakan pengenalan wajah'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={securityConfig.faceIdEnabled}
              aria-label="Aktifkan Face ID"
              disabled={busyBio !== null}
              onClick={() => void handleToggleBiometric('face')}
              className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0 cursor-pointer disabled:opacity-50 ${
                securityConfig.faceIdEnabled
                  ? 'bg-[#30D158] justify-end'
                  : 'bg-[#3A3A3C] justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow" />
            </button>
          </div>

          {/* Ubah Kata Sandi Akun */}
          <button
            type="button"
            onClick={handleOpenPasswordModal}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/[0.04] active:bg-white/[0.07] transition-colors text-left cursor-pointer"
          >
            <AppleOSSquircle gradientFrom="#BF5AF2" gradientTo="#5856D6" sizeClass="w-[36px] h-[36px]">
              <IOS27KeyRound className="w-full h-full" />
            </AppleOSSquircle>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium text-[#F5F5F7]">Ubah Kata Sandi Akun</p>
              <p className="text-xs text-[#8E8E93] mt-0.5">
                {isGuestMode
                  ? 'Masuk akun terlebih dahulu untuk mengatur kata sandi'
                  : hasPasswordProvider
                    ? 'Perbarui kata sandi akun aplikasi Anda'
                    : 'Dikelola melalui keamanan akun Google Anda'}
              </p>
            </div>
            <IOS27ChevronRight className="w-4 h-4 text-[#636366] shrink-0" />
          </button>
        </div>
      </section>

      {/* Group: Privasi & Sesi */}
      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8E8E93] px-1">
          Privasi & Sesi
        </h2>
        <div className="rounded-2xl bg-[#1C1C1E] overflow-hidden divide-y divide-white/[0.08]">
          <button
            type="button"
            onClick={() =>
              updateSecurityConfig({ autoLockOnLoad: !securityConfig.autoLockOnLoad })
            }
            className="w-full px-4 py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer"
          >
            <div>
              <p className="text-sm font-medium text-[#F5F5F7]">Kunci Saat Aplikasi Dibuka</p>
              <p className="text-xs text-[#8E8E93] mt-0.5">
                Tampilkan layar login jika PIN atau biometrik aktif
              </p>
            </div>
            <span
              className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
                securityConfig.autoLockOnLoad
                  ? 'bg-[#30D158] justify-end'
                  : 'bg-[#3A3A3C] justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => void updatePreferences({ hideBalances: !profile.hideBalances })}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer"
          >
            <div>
              <p className="text-sm font-medium text-[#F5F5F7]">Sembunyikan Saldo</p>
              <p className="text-xs text-[#8E8E93] mt-0.5">Samarkan angka di layar utama</p>
            </div>
            <span
              className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
                profile.hideBalances ? 'bg-[#30D158] justify-end' : 'bg-[#3A3A3C] justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow" />
            </span>
          </button>

          <button
            type="button"
            onClick={openLoginScreen}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.04] active:bg-white/[0.07] transition-colors text-left cursor-pointer"
          >
            <div>
              <p className="text-sm font-medium text-[#F5F5F7]">Buka Halaman Login</p>
              <p className="text-xs text-[#8E8E93] mt-0.5">
                Masuk kembali dengan PIN, Touch ID, atau Face ID
              </p>
            </div>
            <IOS27ChevronRight className="w-4 h-4 text-[#636366] shrink-0" />
          </button>
        </div>
      </section>

      {/* Sign out / Sign in */}
      <button
        type="button"
        onClick={() => {
          if (isGuestMode) {
            void signInGoogle();
          } else {
            void signOutUser().then(() => openLoginScreen());
          }
        }}
        className={`w-full py-3 rounded-2xl text-sm font-semibold transition-colors cursor-pointer ${
          isGuestMode
            ? 'accent-bg text-white'
            : 'bg-[#FF453A]/15 text-[#FF453A] hover:bg-[#FF453A]/25'
        }`}
      >
        {isGuestMode ? 'Masuk dengan Google' : 'Keluar dari Akun'}
      </button>

      {/* Modal: Buat / Ubah / Nonaktifkan PIN */}
      <Modal
        open={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        title={pinModalTitle}
        subtitle={pinModalSubtitle}
        maxWidthClass="max-w-sm"
      >
        <div className="space-y-5 py-1">
          {pinHint && (
            <p className="text-center text-xs font-medium text-[#FF453A] bg-[#FF453A]/10 border border-[#FF453A]/25 rounded-xl px-3 py-2">
              {pinHint}
            </p>
          )}

          <PinKeypad
            value={pinInput}
            length={6}
            error={pinError}
            onChange={(next) => {
              setPinError(false);
              setPinHint('');
              setPinInput(next);
            }}
            leftAction={
              <button
                type="button"
                onClick={() => setPinModalOpen(false)}
                className="text-xs font-medium text-[#8E8E93] hover:text-[#F5F5F7] cursor-pointer"
              >
                Batal
              </button>
            }
          />

          <p className="text-[11px] text-center text-[#8E8E93] leading-relaxed">
            PIN disimpan terenkripsi (SHA-256) hanya pada perangkat ini dan digunakan saat membuka layar kunci aplikasi.
          </p>
        </div>
      </Modal>

      {/* Modal: Ubah Kata Sandi Akun */}
      <Modal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Ubah Kata Sandi Akun"
        subtitle="Kelola kata sandi yang digunakan untuk akun aplikasi Anda."
      >
        {hasPasswordProvider && user?.email ? (
          <form onSubmit={(e) => void handleChangePassword(e)} className="space-y-4">
            <div>
              <label htmlFor="sec-cur-pass" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Kata Sandi Saat Ini
              </label>
              <div className="relative flex items-center">
                <input
                  id="sec-cur-pass"
                  type={showPass ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Masukkan kata sandi saat ini"
                  className="apple-input w-full rounded-xl pl-3.5 pr-10 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute right-3 text-[#8E8E93] hover:text-[#F5F5F7] cursor-pointer"
                >
                  {showPass ? <IOS27EyeOff className="w-4 h-4" /> : <IOS27Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="sec-new-pass" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Kata Sandi Baru
              </label>
              <input
                id="sec-new-pass"
                type={showPass ? 'text' : 'password'}
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="sec-cfm-pass" className="block text-xs font-medium text-[#A1A1A6] mb-1.5">
                Konfirmasi Kata Sandi Baru
              </label>
              <input
                id="sec-cfm-pass"
                type={showPass ? 'text' : 'password'}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi baru"
                className="apple-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="flex items-center justify-between gap-2.5 pt-2 flex-wrap">
              <button
                type="button"
                disabled={sendingReset}
                onClick={() => void handleSendPasswordReset()}
                className="text-xs font-medium text-[#0A84FF] hover:underline cursor-pointer disabled:opacity-50"
              >
                {sendingReset ? 'Mengirim...' : 'Kirim Tautan Reset Email'}
              </button>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-sm font-medium text-[#F5F5F7] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="px-5 py-2.5 rounded-xl accent-bg text-white text-sm font-medium cursor-pointer disabled:opacity-50"
                >
                  {savingPassword ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4 space-y-2">
              <p className="text-sm font-semibold text-[#F5F5F7]">
                {hasGoogleProvider
                  ? 'Akun Terhubung dengan Google'
                  : 'Belum Masuk ke Akun Cloud'}
              </p>
              <p className="text-xs text-[#A1A1A6] leading-relaxed">
                {hasGoogleProvider
                  ? `Akun ${user?.email || ''} masuk menggunakan Google. Kata sandi akun dikelola langsung melalui pengaturan keamanan Google Anda. Jika Anda juga ingin menggunakan kata sandi terpisah di aplikasi, aktifkan metode Email/Password di Firebase Console (Authentication → Sign-in method).`
                  : 'Saat ini Anda berada di Mode Pratinjau Lokal. Masuk dengan akun Google untuk menyinkronkan data Anda, atau aktifkan metode Email/Password di Firebase Console jika ingin menggunakan kata sandi akun aplikasi.'}
              </p>
            </div>

            {hasGoogleProvider && user?.email && (
              <div className="rounded-2xl bg-[#0A84FF]/10 border border-[#0A84FF]/25 p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#F5F5F7]">Kirim Tautan Atur Kata Sandi</p>
                  <p className="text-[11px] text-[#A1A1A6] truncate mt-0.5">{user.email}</p>
                </div>
                <button
                  type="button"
                  disabled={sendingReset}
                  onClick={() => void handleSendPasswordReset()}
                  className="px-3.5 py-2 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 text-white text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {sendingReset ? 'Mengirim...' : 'Kirim Email'}
                </button>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-sm font-medium text-[#F5F5F7] cursor-pointer"
              >
                Tutup
              </button>
              {isGuestMode && (
                <button
                  type="button"
                  onClick={() => {
                    setPasswordModalOpen(false);
                    void signInGoogle();
                  }}
                  className="px-5 py-2.5 rounded-xl accent-bg text-white text-sm font-medium cursor-pointer"
                >
                  Masuk dengan Google
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

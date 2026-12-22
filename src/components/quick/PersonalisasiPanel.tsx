import { IOS27Check, IOS27Moon, IOS27Sun } from '../ui/IOS27Icon';
import { useFinance } from '../../context/FinanceContext';
import { type CurrencyCode, type ThemeMode } from '../../types/finance';

export function PersonalisasiPanel() {
  const { profile, updatePreferences, showToast } = useFinance();

  const handleThemeMode = async (themeMode: ThemeMode) => {
    await updatePreferences({ themeMode });
    showToast(`Mode tampilan diubah ke ${themeMode === 'light' ? 'Terang' : 'Gelap'}`, 'info');
  };

  const handleCurrency = async (currency: CurrencyCode) => {
    await updatePreferences({ currency });
    showToast(`Format mata uang diubah ke ${currency}`, 'info');
  };

  return (
    <div className="space-y-6">
      {/* Theme Mode (Gelap / Terang) */}
      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-[#F5F5F7]">Mode Tampilan</h3>
          <p className="text-xs text-[#8E8E93] mt-0.5">
            Pilih tema tampilan gelap atau terang sesuai kenyamanan mata Anda.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {(
            [
              { key: 'dark' as const, label: 'Gelap', desc: 'OLED Dark', Icon: IOS27Moon },
              { key: 'light' as const, label: 'Terang', desc: 'Clean Light', Icon: IOS27Sun },
            ]
          ).map(({ key, label, desc, Icon }) => {
            const active = profile.themeMode === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => void handleThemeMode(key)}
                className={`rounded-2xl p-3 flex items-center gap-3 border transition-colors cursor-pointer text-left ${
                  active
                    ? 'accent-soft-bg accent-border'
                    : 'bg-[#242426] border-transparent hover:bg-white/[0.06]'
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-[26.5%] flex items-center justify-center shrink-0 border ${
                    key === 'dark'
                      ? active
                        ? 'bg-[#5856D6] border-white/30 text-white shadow-sm'
                        : 'bg-[#5856D6]/18 border-[#5856D6]/30 text-[#7D7AFF]'
                      : active
                        ? 'bg-[#FF9500] border-white/30 text-white shadow-sm'
                        : 'bg-[#FF9500]/18 border-[#FF9500]/30 text-[#FF9F0A]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-semibold text-[#F5F5F7] leading-tight">
                    {label}
                  </p>
                  <p className="text-[11px] text-[#8E8E93] mt-0.5">{desc}</p>
                </div>
                {active && <IOS27Check className="w-4 h-4 accent-text shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Currency Display */}
      <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
        <div>
          <h3 className="text-sm font-semibold text-[#F5F5F7]">Tampilan Mata Uang</h3>
          <p className="text-xs text-[#8E8E93] mt-0.5">
            Konversi tampilan estimasi dari nominal dasar Rupiah (IDR).
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(['IDR', 'USD', 'SGD'] as CurrencyCode[]).map((cur) => (
            <button
              key={cur}
              type="button"
              onClick={() => void handleCurrency(cur)}
              className={`py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                profile.currency === cur
                  ? 'accent-bg text-white'
                  : 'bg-[#242426] text-[#A1A1A6] hover:text-[#F5F5F7]'
              }`}
            >
              {cur}
            </button>
          ))}
        </div>
      </div>

      {/* Display Toggles */}
      <div className="space-y-3 pt-4 border-t border-white/[0.08]">
        <button
          type="button"
          onClick={() => void updatePreferences({ compactNumbers: !profile.compactNumbers })}
          className="w-full flex items-center justify-between gap-4 py-2 text-left cursor-pointer"
        >
          <div>
            <p className="text-sm font-medium text-[#F5F5F7]">Format Angka Ringkas</p>
            <p className="text-xs text-[#8E8E93]">Tampilkan seperti Rp 12,5 jt atau Rp 1,2 M</p>
          </div>
          <span
            className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
              profile.compactNumbers ? 'accent-bg justify-end' : 'bg-[#3A3A3C] justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white shadow" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => void updatePreferences({ hideBalances: !profile.hideBalances })}
          className="w-full flex items-center justify-between gap-4 py-2 text-left cursor-pointer"
        >
          <div>
            <p className="text-sm font-medium text-[#F5F5F7]">Sembunyikan Saldo</p>
            <p className="text-xs text-[#8E8E93]">Samarkan nominal saat di tempat umum</p>
          </div>
          <span
            className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
              profile.hideBalances ? 'accent-bg justify-end' : 'bg-[#3A3A3C] justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white shadow" />
          </span>
        </button>
      </div>
    </div>
  );
}

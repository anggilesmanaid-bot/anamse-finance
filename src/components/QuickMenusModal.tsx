import { useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import type { QuickMenuKey } from '../types/finance';
import { Modal } from './ui/Modal';
import { PanduanPanel } from './quick/PanduanPanel';
import { KategoriPanel } from './quick/KategoriPanel';
import { AnggotaPanel } from './quick/AnggotaPanel';
import { OtomatisPanel } from './quick/OtomatisPanel';
import { HutangPiutangPanel } from './quick/HutangPiutangPanel';
import { AnggaranPanel } from './quick/AnggaranPanel';
import { PersonalisasiPanel } from './quick/PersonalisasiPanel';
import { FeedbackPanel } from './quick/FeedbackPanel';
import { ImportStatementPanel } from './quick/ImportStatementPanel';

const META: Record<QuickMenuKey, { title: string; subtitle: string }> = {
  panduan: { title: 'Panduan', subtitle: 'Ringkasan cara kerja fitur dan rumus keuangan Arta.' },
  kategori: { title: 'Kategori', subtitle: 'Atur kategori pemasukan dan pengeluaran sesuai kebutuhan.' },
  anggota: { title: 'Anggota', subtitle: 'Kelola anggota keluarga atau dompet bersama.' },
  otomatis: { title: 'Transaksi Otomatis', subtitle: 'Jadwalkan pemasukan dan pengeluaran rutin Anda.' },
  hutang_piutang: { title: 'Hutang Piutang', subtitle: 'Pantau pinjaman aktif, jatuh tempo, dan pelunasan.' },
  anggaran: { title: 'Anggaran & Target', subtitle: 'Atur batas belanja bulanan dan pantau target tabungan Anda.' },
  personalisasi: { title: 'Personalisasi', subtitle: 'Sesuaikan mode tampilan, mata uang, dan tampilan angka.' },
  feedback: { title: 'Feedback', subtitle: 'Kirim saran atau laporan untuk meningkatkan Arta.' },
  target_tabungan: { title: 'Anggaran & Target', subtitle: 'Pantau progres impian finansial dan estimasi setoran bulanan.' },
  impor_mutasi: { title: 'Impor Mutasi Bank', subtitle: 'Unggah file CSV atau Excel dari bank untuk impor otomatis.' },
  qris: { title: 'QRIS Otomatis', subtitle: 'Pindai QRIS dan bayar langsung dari rekening bank Anda.' },
};

export function QuickMenusModal() {
  const { activeQuickMenu, openQuickMenu, openQrisModal } = useFinance();

  useEffect(() => {
    if (activeQuickMenu === 'qris') {
      openQrisModal();
      openQuickMenu(null);
    }
  }, [activeQuickMenu, openQrisModal, openQuickMenu]);

  if (!activeQuickMenu || activeQuickMenu === 'qris') return null;

  const info = META[activeQuickMenu];

  return (
    <Modal
      open={Boolean(activeQuickMenu)}
      onClose={() => openQuickMenu(null)}
      title={info.title}
      subtitle={info.subtitle}
      maxWidthClass={activeQuickMenu === 'impor_mutasi' ? 'max-w-2xl' : 'max-w-xl'}
    >
      {activeQuickMenu === 'panduan' && <PanduanPanel />}
      {activeQuickMenu === 'kategori' && <KategoriPanel />}
      {activeQuickMenu === 'anggota' && <AnggotaPanel />}
      {activeQuickMenu === 'otomatis' && <OtomatisPanel />}
      {activeQuickMenu === 'hutang_piutang' && <HutangPiutangPanel />}
      {activeQuickMenu === 'anggaran' && <AnggaranPanel initialTab="anggaran" />}
      {activeQuickMenu === 'target_tabungan' && <AnggaranPanel initialTab="target" />}
      {activeQuickMenu === 'personalisasi' && <PersonalisasiPanel />}
      {activeQuickMenu === 'feedback' && <FeedbackPanel />}
      {activeQuickMenu === 'impor_mutasi' && <ImportStatementPanel />}
    </Modal>
  );
}

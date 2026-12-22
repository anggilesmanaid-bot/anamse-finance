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

const META: Record<QuickMenuKey, { title: string; subtitle: string }> = {
  panduan: { title: 'Panduan', subtitle: 'Ringkasan cara kerja fitur dan rumus keuangan Arta.' },
  kategori: { title: 'Kategori', subtitle: 'Atur kategori pemasukan dan pengeluaran sesuai kebutuhan.' },
  anggota: { title: 'Anggota', subtitle: 'Kelola anggota keluarga atau dompet bersama.' },
  otomatis: { title: 'Transaksi Otomatis', subtitle: 'Jadwalkan pemasukan dan pengeluaran rutin Anda.' },
  hutang_piutang: { title: 'Hutang Piutang', subtitle: 'Pantau pinjaman aktif, jatuh tempo, dan pelunasan.' },
  anggaran: { title: 'Anggaran', subtitle: 'Tetapkan batas belanja bulanan per kategori.' },
  personalisasi: { title: 'Personalisasi', subtitle: 'Sesuaikan mode tampilan, warna aksen, mata uang, dan tampilan angka.' },
  feedback: { title: 'Feedback', subtitle: 'Kirim saran atau laporan untuk meningkatkan Arta.' },
};

export function QuickMenusModal() {
  const { activeQuickMenu, openQuickMenu } = useFinance();
  if (!activeQuickMenu) return null;

  const info = META[activeQuickMenu];

  return (
    <Modal
      open={Boolean(activeQuickMenu)}
      onClose={() => openQuickMenu(null)}
      title={info.title}
      subtitle={info.subtitle}
      maxWidthClass="max-w-xl"
    >
      {activeQuickMenu === 'panduan' && <PanduanPanel />}
      {activeQuickMenu === 'kategori' && <KategoriPanel />}
      {activeQuickMenu === 'anggota' && <AnggotaPanel />}
      {activeQuickMenu === 'otomatis' && <OtomatisPanel />}
      {activeQuickMenu === 'hutang_piutang' && <HutangPiutangPanel />}
      {activeQuickMenu === 'anggaran' && <AnggaranPanel />}
      {activeQuickMenu === 'personalisasi' && <PersonalisasiPanel />}
      {activeQuickMenu === 'feedback' && <FeedbackPanel />}
    </Modal>
  );
}

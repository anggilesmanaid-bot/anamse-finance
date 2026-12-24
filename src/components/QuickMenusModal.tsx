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
import { KalenderPanel } from './quick/KalenderPanel';
import { SplitBillPanel } from './quick/SplitBillPanel';
import { KesehatanPanel } from './quick/KesehatanPanel';
import { KalkulatorPanel } from './quick/KalkulatorPanel';

const META: Record<QuickMenuKey, { title: string; subtitle: string }> = {
  panduan: { title: 'Panduan', subtitle: 'Ringkasan cara kerja fitur dan rumus keuangan Anamsel.' },
  kategori: { title: 'Kategori', subtitle: 'Atur kategori pemasukan dan pengeluaran sesuai kebutuhan.' },
  anggota: { title: 'Anggota', subtitle: 'Kelola anggota keluarga atau dompet bersama.' },
  otomatis: { title: 'Transaksi Otomatis', subtitle: 'Jadwalkan pemasukan dan pengeluaran rutin Anda.' },
  hutang_piutang: { title: 'Hutang Piutang', subtitle: 'Pantau pinjaman aktif, jatuh tempo, dan pelunasan.' },
  anggaran: { title: 'Anggaran & Target', subtitle: 'Atur batas belanja bulanan dan pantau target tabungan Anda.' },
  personalisasi: { title: 'Personalisasi', subtitle: 'Sesuaikan mode tampilan, mata uang, dan tampilan angka.' },
  feedback: { title: 'Feedback', subtitle: 'Kirim saran atau laporan untuk meningkatkan Anamsel.' },
  target_tabungan: { title: 'Anggaran & Target', subtitle: 'Pantau progres impian finansial dan estimasi setoran bulanan.' },
  impor_mutasi: { title: 'Impor Mutasi Bank', subtitle: 'Unggah file CSV atau Excel dari bank untuk impor otomatis.' },
  kalender: { title: 'Kalender Arus Kas', subtitle: 'Pantau transaksi, jadwal rutin, dan jatuh tempo dalam satu kalender.' },
  split_bill: { title: 'Split Bill', subtitle: 'Bagi tagihan ke teman dan catat otomatis sebagai piutang aktif.' },
  kesehatan: { title: 'Skor Kesehatan Keuangan', subtitle: 'Analisis otomatis rasio tabungan, dana darurat, dan beban kewajiban Anda.' },
  kalkulator: { title: 'Kalkulator Keuangan', subtitle: 'Simulasi cicilan/KPR, target nabung bulanan, dan perhitungan zakat.' },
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
      {activeQuickMenu === 'kalender' && <KalenderPanel />}
      {activeQuickMenu === 'split_bill' && <SplitBillPanel />}
      {activeQuickMenu === 'kesehatan' && <KesehatanPanel />}
      {activeQuickMenu === 'kalkulator' && <KalkulatorPanel />}
    </Modal>
  );
}

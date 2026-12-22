import { IOS27CheckCircle } from '../ui/IOS27Icon';

const GUIDE_ITEMS = [
  {
    title: '01. Cara Kerja Kalkulasi Aset Bersih',
    desc: 'Aset Bersih dihitung otomatis dari (Rekening + Piutang + Tabungan + Aset Fisik) dikurangi Kewajiban (kewajiban tetap dan sisa hutang aktif).',
  },
  {
    title: '02. Mengelola Rekening, Tabungan, Aset Fisik & Kewajiban',
    desc: 'Buka menu Keuangan untuk mengelola rekening bank, e-wallet, dan tabungan, serta buka menu Profil untuk mencatat Aset Fisik maupun Kewajiban seperti kartu kredit atau cicilan.',
  },
  {
    title: '03. Mencatat Transaksi & Histori',
    desc: 'Gunakan menu Tambah Transaksi untuk mencatat pemasukan atau pengeluaran. Aktifkan penyesuaian saldo otomatis agar saldo rekening langsung terbarui.',
  },
  {
    title: '04. Hutang Piutang & Anggaran',
    desc: 'Catat pinjaman dengan jatuh tempo di Hutang Piutang lalu tandai cicilan hingga lunas. Pantau batas belanja bulanan per kategori melalui Anggaran.',
  },
  {
    title: '05. Transaksi Otomatis & Ekspor Data',
    desc: 'Jadwalkan gaji, tagihan internet, atau langganan rutin di Transaksi Otomatis, lalu tekan Catat Sekarang saat jatuh tempo. Unduh cadangan CSV kapan saja di Profil atau Histori.',
  },
];

export function PanduanPanel() {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[#242426] border border-white/[0.08] p-4">
        <p className="text-xs text-[#A1A1A6] leading-relaxed">
          <span className="font-semibold text-[#F5F5F7]">Rumus Aset Bersih:</span>{' '}
          (Rekening + Piutang + Tabungan + Aset Fisik) − Kewajiban.
        </p>
      </div>

      <div className="divide-y divide-white/[0.06]">
        {GUIDE_ITEMS.map((item) => (
          <div key={item.title} className="py-4 first:pt-1 last:pb-1 flex items-start gap-3">
            <IOS27CheckCircle className="w-4 h-4 accent-text shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#F5F5F7]">{item.title}</h3>
              <p className="text-xs text-[#A1A1A6] leading-relaxed mt-1">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

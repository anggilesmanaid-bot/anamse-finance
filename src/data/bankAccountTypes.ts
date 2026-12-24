export const BANK_ACCOUNT_TYPES: Record<string, string[]> = {
  tunai: ['Dompet Utama', 'Kas Kecil', 'Uang Cadangan'],
  bca: [
    'Tahapan BCA',
    'Tahapan Xpresi',
    'Tahapan Gold',
    'Tahapan Berjangka',
    'TabunganKu',
    'BCA Dollar',
    'SimPel',
    'Deposito BCA',
  ],
  bri: [
    'BritAma',
    'BritAma Muda',
    'BritAma Bisnis',
    'BritAma X',
    'Simpedes',
    'Simpedes UMI',
    'BRI Junio',
    'TabunganKu',
    'Deposito BRI',
  ],
  mandiri: [
    'Tabungan Rupiah',
    'Tabungan NOW',
    'Tabungan Bisnis',
    'Tabungan TKI',
    'Tabungan Rencana',
    'TabunganKu',
    'Mandiri Valas',
    'Deposito Mandiri',
  ],
  bni: [
    'Taplus Muda',
    'Taplus',
    'Taplus Bisnis',
    'Taplus Anak',
    'Taplus Pegawai',
    'TabunganKu',
    'BNI Dollar',
    'Deposito BNI',
  ],
  bsi: [
    'BSI Easy Wadiah',
    'BSI Easy Mudharabah',
    'BSI Tabungan Junior',
    'BSI Tabungan Bisnis',
    'BSI Tabungan Haji',
    'BSI TabunganKu',
    'BSI Tabungan Valas',
    'BSI Deposito',
  ],
  cimb: [
    'OCTO Savers',
    'Tabungan Xtra',
    'Tabungan Usaha',
    'Tabungan Junior',
    'Tabungan Mapan',
    'TabunganKu',
    'Deposito CIMB',
  ],
  permata: [
    'Permata ME',
    'PermataTabungan Bebas',
    'PermataTabungan Optima',
    'PermataTabungan iB',
    'PermataTabunganKu',
    'Deposito Permata',
  ],
  btn: [
    'BTN Batara',
    'BTN Juara',
    'BTN Ready!',
    'BTN Payroll',
    'BTN TabunganKu',
    "BTN e'BATARAPOS",
    'Deposito BTN',
  ],
  danamon: [
    'Danamon Save',
    'Danamon Lebih',
    'Danamon Lebih Syariah',
    'Tabungan BISA',
    'TabunganKu',
    'Deposito Danamon',
  ],
  ocbc: ['Tanda 360 Plus', 'Nyala', 'Tanda Junior', 'TabunganKu', 'Deposito OCBC'],
  mega: [
    'Mega Dana',
    'Mega Maxi',
    'Mega Zaver',
    'Mega Rencana',
    'Mega Perdana',
    'TabunganKu',
    'Deposito Mega',
  ],
  maybank: [
    'Maybank Tabungan U',
    'Maybank Tabungan MAKSI',
    'Maybank Tabungan Pro',
    'Maybank MyArafah',
    'TabunganKu',
    'Deposito Maybank',
  ],
  panin: [
    'Tabungan Panin',
    'Panin Super Bonanza',
    'Tabungan Bisnis',
    'TabunganKu',
    'Deposito Panin',
  ],
  muamalat: [
    'Muamalat iB Hijrah',
    'Muamalat iB Hijrah Prima',
    'Muamalat iB Hijrah Rencana',
    'Muamalat iB Haji',
    'TabunganKu',
    'Deposito Muamalat',
  ],
  bcasyariah: [
    'Tahapan iB',
    'Tahapan Rencana iB',
    'Tahapan Mabrur iB',
    'TabunganKu iB',
    'Deposito iB',
  ],
  sinarmas: [
    'Simas Tanda',
    'Simas Gold',
    'Simas Diamond',
    'Simas Haji',
    'TabunganKu',
    'Deposito Sinarmas',
  ],
  bukopin: ['SiAga', 'SiAga Bisnis', 'KBstar Savings', 'TabunganKu', 'Deposito KB'],
  nobu: ['Nobu Savings', 'Nobu Junior', 'Nobu Payroll', 'TabunganKu', 'Deposito Nobu'],
  bjb: [
    'bjb Tandamata',
    'bjb Tandamata Bisnis',
    'bjb Tandamata MyFirst',
    'bjb Tandamata Berjangka',
    'TabunganKu',
    'Deposito bjb',
  ],
  jateng: ['Tabungan Bima', 'Tabungan Bima Platinum', 'TabunganKu', 'SimPel', 'Deposito'],
  jatim: ['Tabungan Siklus', 'Tabungan Siklus Prioritas', 'TabunganKu', 'SimPel', 'Deposito'],
  dbs: ['digibank Savings', 'digibank Maxi', 'DBS Treasures', 'Deposito digibank'],
  uob: ['TMRW Everyday', 'TMRW Savings', 'UOB One Account', 'UOB Stash', 'Deposito UOB'],
  hsbc: ['HSBC Advance', 'HSBC Premier', 'HSBC Savings', 'Deposito HSBC'],
  jago: [
    'Kantong Utama',
    'Kantong Bayar',
    'Kantong Nabung',
    'Kantong Terkunci',
    'Kantong Bersama',
    'Deposito Jago',
  ],
  seabank: ['Tabungan SeaBank', 'Deposito SeaBank'],
  blu: ['bluAccount', 'bluSaving', 'bluGether', 'bluDeposit'],
  jenius: [
    'Saldo Aktif',
    'Flexi Saver',
    'Dream Saver',
    'Maxi Saver',
    'Cash Cow',
    'Mata Uang Asing',
  ],
  bnc: ['Neo Tabungan', 'Neo NOW', 'Neo Wish', 'Neo Bisnis', 'Deposito WOW'],
  superbank: ['Tabungan Utama', 'Celengan', 'Saku by Superbank', 'Deposito Superbank'],
  allo: ['Allo Pay', 'Allo Pay+', 'Allo Grow', 'Deposito Allo'],
  krom: ['Tabungan Utama', 'Kantong Tabungan', 'Deposito Krom'],
  aladin: ['Ala Dompet', 'Ala Impian', 'Ala Deposito', 'Ala Gen'],
  linebank: ['Tabungan Utama', 'Tabungan Dream', 'Tabungan Deposito'],
  saqu: [
    'Saku Utama',
    'Saku Nabung',
    'Saku Transaksi',
    'Saku Booster',
    'Tabungmatic',
    'Deposito',
  ],
  bankraya: [
    'Saku Raya',
    'Saku Pintar',
    'Saku Jaga',
    'Saku Bujet',
    'Saku Bisnis',
    'Deposito Raya',
  ],
  gopay: ['GoPay Saldo', 'GoPay Tabungan by Jago', 'GoPay Coins'],
  dana: ['DANA Saldo', 'DANA Premium', 'DANA Bisnis'],
  ovo: ['OVO Cash', 'OVO Premier', 'OVO Points'],
  shopeepay: ['ShopeePay', 'ShopeePay Plus'],
  linkaja: ['LinkAja Regular', 'LinkAja Full Service', 'LinkAja Syariah'],
  astrapay: ['Saldo Utama', 'Akun Personal', 'Akun Bisnis'],
  doku: ['DOKU Wallet', 'DOKU Bisnis'],
  isaku: ['i.Saku Regular', 'i.Saku Full Service'],
  flip: ['Saldo Flip', 'Flip for Business'],
  grabpay: ['GrabPay Wallet', 'GrabRewards'],
  wise: ['Personal', 'Multi-Currency', 'Bisnis'],
  paypal: ['Personal', 'Bisnis'],
  bibit: ['Reksa Dana Pasar Uang', 'Obligasi / SBN', 'Saham', 'Bibit Plus'],
};

export const DEFAULT_ACCOUNT_TYPES = [
  'Tabungan Reguler',
  'Tabungan Bisnis',
  'Tabungan Pelajar',
  'TabunganKu',
  'Giro',
  'Deposito',
];

export function getAccountTypesForBank(bankKey?: string | null): string[] {
  if (!bankKey) return DEFAULT_ACCOUNT_TYPES;
  return BANK_ACCOUNT_TYPES[bankKey] || DEFAULT_ACCOUNT_TYPES;
}

const ACCOUNT_TYPE_PREFIX_RE = /^Jenis Rekening:\s*([^·]+?)(?:\s*·\s*|\s*$)/i;

export function parseAccountTypeFromNote(note?: string): {
  accountType: string;
  cleanNote: string;
} {
  const raw = (note || '').trim();
  if (!raw) return { accountType: '', cleanNote: '' };
  const match = raw.match(ACCOUNT_TYPE_PREFIX_RE);
  if (!match) return { accountType: '', cleanNote: raw };
  return {
    accountType: match[1].trim(),
    cleanNote: raw.slice(match[0].length).trim(),
  };
}

export function composeNoteWithAccountType(cleanNote: string, accountType: string): string {
  const trimmedType = accountType.trim();
  const trimmedNote = cleanNote.trim();
  if (!trimmedType) return trimmedNote;
  const prefix = `Jenis Rekening: ${trimmedType}`;
  return trimmedNote ? `${prefix} · ${trimmedNote}`.slice(0, 240) : prefix.slice(0, 240);
}

export const CREDIT_CARD_TYPES = [
  'Kartu Kredit Visa',
  'Kartu Kredit Mastercard',
  'Kartu Kredit JCB',
  'Kartu Kredit American Express',
  'Kartu Kredit UnionPay',
];

export function isCreditCardAccount(acc: {
  kind: string;
  note?: string;
  name?: string;
  institution?: string;
}): boolean {
  if (acc.kind !== 'kewajiban') return false;
  const { accountType } = parseAccountTypeFromNote(acc.note);
  return /kartu kredit|credit card/i.test(
    `${accountType} ${acc.name || ''} ${acc.institution || ''}`
  );
}

const ACCOUNT_TYPE_CARD_GRADIENTS: Record<string, string> = {
  // BNI (wondr / Taplus / Taplus Muda / Bisnis / Anak)
  'bni:taplus muda': 'linear-gradient(135deg, #0D3B44 0%, #006B74 44%, #F15A23 100%)',
  'bni:taplus': 'linear-gradient(135deg, #007A87 0%, #004C54 58%, #0E2326 100%)',
  'bni:taplus bisnis': 'linear-gradient(135deg, #1E293B 0%, #0F172A 56%, #B48A1E 100%)',
  'bni:taplus anak': 'linear-gradient(135deg, #00B4D8 0%, #0077B6 55%, #F15A23 100%)',
  'bni:taplus pegawai': 'linear-gradient(135deg, #006E73 0%, #004146 58%, #0C2023 100%)',
  'bni:bni dollar': 'linear-gradient(135deg, #165C43 0%, #0E382A 56%, #9E8238 100%)',
  'bni:tabunganku': 'linear-gradient(135deg, #008B94 0%, #005862 58%, #0C1B21 100%)',
  'bni:deposito bni': 'linear-gradient(135deg, #334155 0%, #1E293B 55%, #B45309 100%)',

  // BCA (Tahapan Blue, Gold, Xpresi, Berjangka, Dollar)
  'bca:tahapan bca': 'linear-gradient(135deg, #0066B3 0%, #004080 58%, #071A33 100%)',
  'bca:tahapan xpresi': 'linear-gradient(135deg, #EC4899 0%, #6366F1 48%, #06B6D4 100%)',
  'bca:tahapan gold': 'linear-gradient(135deg, #D9B44A 0%, #A6801C 52%, #3D2E0A 100%)',
  'bca:tahapan berjangka': 'linear-gradient(135deg, #0284C7 0%, #0369A1 56%, #0B253A 100%)',
  'bca:bca dollar': 'linear-gradient(135deg, #1E3A5F 0%, #0F233A 56%, #475569 100%)',
  'bca:tabunganku': 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 56%, #0F172A 100%)',
  'bca:simpel': 'linear-gradient(135deg, #38BDF8 0%, #0284C7 56%, #0C2E4E 100%)',

  // BRI (BritAma, BritAma Muda, Bisnis, X, Simpedes, Junio)
  'bri:britama': 'linear-gradient(135deg, #00529C 0%, #00356B 56%, #F37021 100%)',
  'bri:britama muda': 'linear-gradient(135deg, #0B1933 0%, #0E3E7C 54%, #00AEEF 100%)',
  'bri:britama bisnis': 'linear-gradient(135deg, #0C2340 0%, #1E3A5F 52%, #C49A28 100%)',
  'bri:britama x': 'linear-gradient(135deg, #1D4ED8 0%, #6D28D9 52%, #EC4899 100%)',
  'bri:simpedes': 'linear-gradient(135deg, #005AA7 0%, #053A6E 56%, #F59E0B 100%)',
  'bri:simpedes umi': 'linear-gradient(135deg, #0369A1 0%, #075985 56%, #0E7490 100%)',
  'bri:bri junio': 'linear-gradient(135deg, #2563EB 0%, #0284C7 56%, #F59E0B 100%)',

  // Mandiri (Visa Gold Nusantara, Platinum Silver, Rupiah, NOW, Bisnis)
  'mandiri:tabungan rupiah': 'linear-gradient(135deg, #003D79 0%, #092B54 55%, #C89B1E 100%)',
  'mandiri:tabungan now': 'linear-gradient(135deg, #003366 0%, #0A2540 58%, #EAB308 100%)',
  'mandiri:tabungan bisnis': 'linear-gradient(135deg, #1F2937 0%, #111827 52%, #A67C1E 100%)',
  'mandiri:tabungan rencana': 'linear-gradient(135deg, #004A8F 0%, #002C5C 56%, #EAB308 100%)',
  'mandiri:mandiri valas': 'linear-gradient(135deg, #0F3D3E 0%, #0B253A 56%, #B48A1E 100%)',

  // BSI (BYOND / Easy Wadiah, Mudharabah, Haji, Junior, Bisnis)
  'bsi:bsi easy wadiah': 'linear-gradient(135deg, #00A39D 0%, #006661 56%, #E88F24 100%)',
  'bsi:bsi easy mudharabah': 'linear-gradient(135deg, #00827E 0%, #004B47 56%, #C6921E 100%)',
  'bsi:bsi tabungan haji': 'linear-gradient(135deg, #047857 0%, #064E3B 56%, #D99B26 100%)',
  'bsi:bsi tabungan junior': 'linear-gradient(135deg, #14B8A6 0%, #0D9488 56%, #F59E0B 100%)',
  'bsi:bsi tabungan bisnis': 'linear-gradient(135deg, #0F2E2E 0%, #062121 56%, #C2912B 100%)',

  // CIMB Niaga (OCTO Savers, Xtra, Junior)
  'cimb:octo savers': 'linear-gradient(135deg, #DC2626 0%, #881337 56%, #181014 100%)',
  'cimb:tabungan xtra': 'linear-gradient(135deg, #991B1B 0%, #581C23 56%, #27272A 100%)',
  'cimb:tabungan junior': 'linear-gradient(135deg, #EF4444 0%, #BE123C 56%, #F97316 100%)',

  // Permata (PermataME, Bebas, Optima, iB)
  'permata:permata me': 'linear-gradient(135deg, #0EA5E9 0%, #0064FF 52%, #0F2A5E 100%)',
  'permata:permatatabungan bebas': 'linear-gradient(135deg, #0064FF 0%, #0041B3 58%, #091326 100%)',
  'permata:permatatabungan ib': 'linear-gradient(135deg, #047857 0%, #064E3B 58%, #0F766E 100%)',

  // BTN (Batara, Juara, Ready!, Payroll)
  'btn:btn batara': 'linear-gradient(135deg, #0060AF 0%, #003A73 58%, #DC2626 100%)',
  'btn:btn juara': 'linear-gradient(135deg, #0284C7 0%, #00529C 55%, #EF4444 100%)',
  'btn:btn ready!': 'linear-gradient(135deg, #1E3A8A 0%, #0F172A 56%, #E31E24 100%)',

  // Danamon (Danamon Crimson Red)
  'danamon:danamon save': 'linear-gradient(135deg, #B91C1C 0%, #7F1D1D 56%, #1C0D0D 100%)',
  'danamon:danamon lebih': 'linear-gradient(135deg, #DC2626 0%, #991B1B 56%, #271010 100%)',
  'danamon:danamon lebih syariah': 'linear-gradient(135deg, #047857 0%, #064E3B 56%, #991B1B 100%)',

  // OCBC (OCBC Red)
  'ocbc:tanda 360 plus': 'linear-gradient(135deg, #ED1C24 0%, #9E0E14 58%, #1C0B0C 100%)',
  'ocbc:nyala': 'linear-gradient(135deg, #ED1C24 0%, #B91C1C 52%, #111827 100%)',

  // Bank Jago (Physical Visa Card = Purple, Digital = Amber-Yellow)
  'jago:kantong utama': 'linear-gradient(135deg, #6D28D9 0%, #4C1D95 58%, #1E0E3B 100%)',
  'jago:kantong bayar': 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 55%, #9D174D 100%)',
  'jago:kantong nabung': 'linear-gradient(135deg, #5B21B6 0%, #0F766E 58%, #0C2E2B 100%)',
  'jago:kantong terkunci': 'linear-gradient(135deg, #4C1D95 0%, #2E1065 58%, #0F172A 100%)',
  'jago:kantong bersama': 'linear-gradient(135deg, #7C3AED 0%, #C026D3 52%, #F59E0B 100%)',

  // Jenius (m-Card = Vivid Orange, x-Card = Deep Teal/Green, Saver variants)
  'jenius:saldo aktif': 'linear-gradient(135deg, #FF6A00 0%, #E04F00 56%, #4A1C00 100%)',
  'jenius:flexi saver': 'linear-gradient(135deg, #047857 0%, #006D77 56%, #0B2528 100%)',
  'jenius:dream saver': 'linear-gradient(135deg, #0284C7 0%, #0369A1 56%, #0C2538 100%)',
  'jenius:maxi saver': 'linear-gradient(135deg, #1E293B 0%, #0F172A 56%, #D97706 100%)',
  'jenius:mata uang asing': 'linear-gradient(135deg, #0F3D3E 0%, #0A2540 56%, #00AEEF 100%)',

  // blu by BCA Digital (Recycled bright blu turquoise)
  'blu:bluaccount': 'linear-gradient(135deg, #00B4BE 0%, #008694 56%, #063038 100%)',
  'blu:blusaving': 'linear-gradient(135deg, #06B6D4 0%, #0284C7 56%, #0D3B46 100%)',
  'blu:blugether': 'linear-gradient(135deg, #00A8B5 0%, #2563EB 56%, #4F46E5 100%)',
  'blu:bludeposit': 'linear-gradient(135deg, #0E4D54 0%, #082F36 56%, #D99B26 100%)',

  // SeaBank (Bright SeaBank Orange)
  'seabank:tabungan seabank': 'linear-gradient(135deg, #FF6422 0%, #E0430C 56%, #3A1205 100%)',
  'seabank:deposito seabank': 'linear-gradient(135deg, #C2410C 0%, #7C2D12 56%, #1C0D08 100%)',

  // Superbank (Fresh Green & Deep Teal)
  'superbank:tabungan utama': 'linear-gradient(135deg, #16A34A 0%, #065F46 54%, #012A31 100%)',
  'superbank:celengan': 'linear-gradient(135deg, #22C55E 0%, #0F766E 56%, #012A31 100%)',
  'superbank:saku by superbank': 'linear-gradient(135deg, #15803D 0%, #064E3B 56%, #022C22 100%)',

  // BNC / neobank (Orange-Yellow dynamic)
  'bnc:neo tabungan': 'linear-gradient(135deg, #F5B800 0%, #D97706 54%, #261A05 100%)',
  'bnc:neo now': 'linear-gradient(135deg, #FACC15 0%, #EA580C 58%, #261406 100%)',
  'bnc:deposito wow': 'linear-gradient(135deg, #CA8A04 0%, #713F12 56%, #17120A 100%)',

  // Bank Aladin Syariah (Clean teal/navy modern)
  'aladin:ala dompet': 'linear-gradient(135deg, #0D9488 0%, #1B21CC 56%, #0B1033 100%)',
  'aladin:ala impian': 'linear-gradient(135deg, #14B8A6 0%, #0F766E 56%, #1E293B 100%)',

  // LINE Bank (Brown red-orange / Cony pink / Sally yellow / GPN blue)
  'linebank:tabungan utama': 'linear-gradient(135deg, #06C755 0%, #038237 56%, #0A2114 100%)',
  'linebank:tabungan dream': 'linear-gradient(135deg, #EC4899 0%, #BE185D 56%, #3B0721 100%)',
  'linebank:tabungan deposito': 'linear-gradient(135deg, #0284C7 0%, #0369A1 56%, #0C2538 100%)',
};

export function getAccountTypeCardBackground(
  bankKey?: string | null,
  accountType?: string | null,
): string | null {
  const normType = (accountType || '').toLowerCase().trim();
  if (!normType) return null;

  if (bankKey) {
    const exact = ACCOUNT_TYPE_CARD_GRADIENTS[`${bankKey}:${normType}`];
    if (exact) return exact;
  }

  // Tier-based authentic fallback for any bank product
  if (normType.includes('gold')) {
    return 'linear-gradient(135deg, #D4AF37 0%, #9E7C1E 50%, #3E300C 100%)';
  }
  if (
    normType.includes('platinum') ||
    normType.includes('prioritas') ||
    normType.includes('premier') ||
    normType.includes('treasures')
  ) {
    return 'linear-gradient(135deg, #3F3F46 0%, #18181B 55%, #71717A 100%)';
  }
  if (
    normType.includes('bisnis') ||
    normType.includes('business') ||
    normType.includes('diamond') ||
    normType.includes('private')
  ) {
    return 'linear-gradient(135deg, #1E293B 0%, #0F172A 55%, #9A7120 100%)';
  }
  if (
    normType.includes('syariah') ||
    normType.includes('wadiah') ||
    normType.includes('mudharabah') ||
    normType.includes('haji') ||
    normType.includes('mabrur') ||
    normType.includes(' ib')
  ) {
    return 'linear-gradient(135deg, #047857 0%, #064E3B 55%, #C89B1E 100%)';
  }
  if (normType.includes('deposito') || normType.includes('deposit')) {
    return 'linear-gradient(135deg, #334155 0%, #1E293B 55%, #B45309 100%)';
  }
  if (normType.includes('valas') || normType.includes('dollar') || normType.includes('multi-currency')) {
    return 'linear-gradient(135deg, #0F3D3E 0%, #0B253A 55%, #8B7336 100%)';
  }
  return null;
}

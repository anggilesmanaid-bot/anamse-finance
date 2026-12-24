import React from 'react';
import {
  IOS27Banknote,
  IOS27Building,
  IOS27CreditCard,
  IOS27Landmark,
  IOS27PiggyBank,
} from './IOS27Icon';
import type { AccountKind } from '../../types/finance';

export interface BankPreset {
  key: string;
  label: string;
  institution: string;
  shortMark: string;
  logoSrc?: string;
  iconSrc?: string;
  whiteIconSrc?: string;
  bg: string;
  text: string;
  accent?: string;
  keywords: string[];
  defaultColor: string;
}

export const BANK_PRESETS: BankPreset[] = [
  {
    key: 'tunai',
    label: 'Tunai',
    institution: 'Tunai',
    shortMark: 'Tunai',
    bg: '#30D158',
    text: '#FFFFFF',
    keywords: ['tunai', 'cash', 'dompet tunai', 'uang tunai'],
    defaultColor: '#30D158',
  },
  {
    key: 'bca',
    label: 'BCA',
    institution: 'Bank BCA',
    shortMark: 'BCA',
    logoSrc: '/assets/banks/svg/bca.svg',
    whiteIconSrc: '/assets/banks/svg-white/bca.svg',
    bg: '#0060AF',
    text: '#FFFFFF',
    accent: '#4DA3FF',
    keywords: ['bca', 'tahapan', 'mybca'],
    defaultColor: '#0A84FF',
  },
  {
    key: 'bri',
    label: 'BRI',
    institution: 'Bank BRI',
    shortMark: 'BRI',
    logoSrc: '/assets/banks/svg/bri.svg',
    whiteIconSrc: '/assets/banks/svg-white/bri.svg',
    bg: '#00529C',
    text: '#FFFFFF',
    accent: '#F37021',
    keywords: ['bri', 'brimo', 'britama'],
    defaultColor: '#0A66C2',
  },
  {
    key: 'mandiri',
    label: 'Mandiri',
    institution: 'Bank Mandiri',
    shortMark: 'mandiri',
    logoSrc: '/assets/banks/svg/mandiri.svg',
    whiteIconSrc: '/assets/banks/svg-white/mandiri.svg',
    bg: '#003A70',
    text: '#FFFFFF',
    accent: '#FFB81C',
    keywords: ['mandiri', 'livin'],
    defaultColor: '#0057A8',
  },
  {
    key: 'bni',
    label: 'BNI',
    institution: 'Bank BNI',
    shortMark: 'BNI',
    logoSrc: '/assets/banks/svg/bni.svg',
    whiteIconSrc: '/assets/banks/svg-white/bni.svg',
    bg: '#005E6A',
    text: '#FFFFFF',
    accent: '#F15A23',
    keywords: ['bni', 'wondr'],
    defaultColor: '#0A7E8C',
  },
  {
    key: 'bsi',
    label: 'BSI',
    institution: 'Bank BSI',
    shortMark: 'BSI',
    logoSrc: '/assets/banks/svg/bsi.svg',
    whiteIconSrc: '/assets/banks/svg-white/bsi.svg',
    bg: '#00A39D',
    text: '#FFFFFF',
    accent: '#F8AD3C',
    keywords: ['bsi', 'byond', 'syariah indonesia'],
    defaultColor: '#00A39D',
  },
  {
    key: 'cimb',
    label: 'CIMB Niaga',
    institution: 'CIMB Niaga',
    shortMark: 'CIMB',
    logoSrc: '/assets/banks/svg/cimb.svg',
    whiteIconSrc: '/assets/banks/svg-white/cimb.svg',
    bg: '#A6192E',
    text: '#FFFFFF',
    accent: '#FFFFFF',
    keywords: ['cimb', 'niaga', 'octo'],
    defaultColor: '#C8102E',
  },
  {
    key: 'permata',
    label: 'Permata Bank',
    institution: 'Permata Bank',
    shortMark: 'Permata',
    logoSrc: '/assets/banks/svg/permata.svg',
    whiteIconSrc: '/assets/banks/svg-white/permata.svg',
    bg: '#0064FF',
    text: '#FFFFFF',
    keywords: ['permata'],
    defaultColor: '#0064FF',
  },
  {
    key: 'btn',
    label: 'BTN',
    institution: 'Bank BTN',
    shortMark: 'BTN',
    logoSrc: '/assets/banks/svg/btn.svg',
    whiteIconSrc: '/assets/banks/svg-white/btn.svg',
    bg: '#0060AF',
    text: '#FFFFFF',
    accent: '#E31E24',
    keywords: ['btn', 'bale'],
    defaultColor: '#0060AF',
  },
  {
    key: 'danamon',
    label: 'Danamon',
    institution: 'Bank Danamon',
    shortMark: 'BDN',
    logoSrc: '/assets/banks/svg/danamon.svg',
    whiteIconSrc: '/assets/banks/svg-white/danamon.svg',
    bg: '#F58220',
    text: '#FFFFFF',
    keywords: ['danamon'],
    defaultColor: '#F58220',
  },
  {
    key: 'ocbc',
    label: 'OCBC',
    institution: 'OCBC',
    shortMark: 'OCBC',
    logoSrc: '/assets/banks/svg/ocbc.svg',
    whiteIconSrc: '/assets/banks/svg-white/ocbc.svg',
    bg: '#ED1C24',
    text: '#FFFFFF',
    keywords: ['ocbc', 'nyala', 'nisp'],
    defaultColor: '#E11D48',
  },
  {
    key: 'mega',
    label: 'Bank Mega',
    institution: 'Bank Mega',
    shortMark: 'Mega',
    logoSrc: '/assets/banks/svg/mega.svg',
    whiteIconSrc: '/assets/banks/svg-white/mega.svg',
    bg: '#F58220',
    text: '#FFFFFF',
    keywords: ['bank mega', 'mega', 'm-smile'],
    defaultColor: '#F58220',
  },
  {
    key: 'maybank',
    label: 'Maybank',
    institution: 'Maybank',
    shortMark: 'May',
    logoSrc: '/assets/banks/svg/maybank.svg',
    whiteIconSrc: '/assets/banks/svg-white/maybank.svg',
    bg: '#E8A800',
    text: '#FFFFFF',
    keywords: ['maybank', 'm2u'],
    defaultColor: '#E8A800',
  },
  {
    key: 'panin',
    label: 'Panin Bank',
    institution: 'Panin Bank',
    shortMark: 'Panin',
    logoSrc: '/assets/banks/svg/panin.svg',
    whiteIconSrc: '/assets/banks/svg-white/panin.svg',
    bg: '#0056A3',
    text: '#FFFFFF',
    keywords: ['panin'],
    defaultColor: '#0056A3',
  },
  {
    key: 'muamalat',
    label: 'Bank Muamalat',
    institution: 'Bank Muamalat',
    shortMark: 'BMI',
    logoSrc: '/assets/banks/svg/muamalat.svg',
    whiteIconSrc: '/assets/banks/svg-white/muamalat.svg',
    bg: '#662D91',
    text: '#FFFFFF',
    keywords: ['muamalat'],
    defaultColor: '#662D91',
  },
  {
    key: 'bcasyariah',
    label: 'BCA Syariah',
    institution: 'BCA Syariah',
    shortMark: 'BCAS',
    logoSrc: '/assets/banks/svg/bcasyariah.svg',
    whiteIconSrc: '/assets/banks/svg-white/bcasyariah.svg',
    bg: '#005FAA',
    text: '#FFFFFF',
    keywords: ['bca syariah', 'bcas'],
    defaultColor: '#005FAA',
  },
  {
    key: 'sinarmas',
    label: 'Bank Sinarmas',
    institution: 'Bank Sinarmas',
    shortMark: 'BSIM',
    logoSrc: '/assets/banks/svg/sinarmas.svg',
    whiteIconSrc: '/assets/banks/svg-white/sinarmas.svg',
    bg: '#ED1D24',
    text: '#FFFFFF',
    keywords: ['sinarmas', 'simobi'],
    defaultColor: '#ED1D24',
  },
  {
    key: 'bukopin',
    label: 'KB Bank',
    institution: 'KB Bank (Bukopin)',
    shortMark: 'KB',
    logoSrc: '/assets/banks/svg/bukopin.svg',
    whiteIconSrc: '/assets/banks/svg-white/bukopin.svg',
    bg: '#D99B00',
    text: '#FFFFFF',
    keywords: ['bukopin', 'kb bank', 'kbbank'],
    defaultColor: '#D99B00',
  },
  {
    key: 'nobu',
    label: 'Bank Nobu',
    institution: 'Bank Nobu',
    shortMark: 'Nobu',
    logoSrc: '/assets/banks/svg/nobu.svg',
    whiteIconSrc: '/assets/banks/svg-white/nobu.svg',
    bg: '#0054A6',
    text: '#FFFFFF',
    keywords: ['nobu'],
    defaultColor: '#0054A6',
  },
  {
    key: 'bjb',
    label: 'Bank bjb',
    institution: 'Bank bjb',
    shortMark: 'bjb',
    logoSrc: '/assets/banks/svg/bjb.svg',
    whiteIconSrc: '/assets/banks/svg-white/bjb.svg',
    bg: '#005A9C',
    text: '#FFFFFF',
    keywords: ['bjb', 'digicash'],
    defaultColor: '#005A9C',
  },
  {
    key: 'jateng',
    label: 'Bank Jateng',
    institution: 'Bank Jateng',
    shortMark: 'JTG',
    logoSrc: '/assets/banks/svg/jateng.svg',
    whiteIconSrc: '/assets/banks/svg-white/jateng.svg',
    bg: '#00509E',
    text: '#FFFFFF',
    keywords: ['jateng', 'bpd jateng'],
    defaultColor: '#00509E',
  },
  {
    key: 'jatim',
    label: 'Bank Jatim',
    institution: 'Bank Jatim',
    shortMark: 'JTM',
    logoSrc: '/assets/banks/svg/jatim.svg',
    whiteIconSrc: '/assets/banks/svg-white/jatim.svg',
    bg: '#C8102E',
    text: '#FFFFFF',
    keywords: ['jatim', 'bpd jatim'],
    defaultColor: '#C8102E',
  },
  {
    key: 'dbs',
    label: 'DBS / digibank',
    institution: 'Bank DBS',
    shortMark: 'DBS',
    logoSrc: '/assets/banks/svg/dbs.svg',
    whiteIconSrc: '/assets/banks/svg-white/dbs.svg',
    bg: '#E31837',
    text: '#FFFFFF',
    keywords: ['dbs', 'digibank'],
    defaultColor: '#E31837',
  },
  {
    key: 'uob',
    label: 'UOB',
    institution: 'Bank UOB',
    shortMark: 'UOB',
    logoSrc: '/assets/banks/svg/uob.svg',
    whiteIconSrc: '/assets/banks/svg-white/uob.svg',
    bg: '#003876',
    text: '#FFFFFF',
    keywords: ['uob', 'tmrw'],
    defaultColor: '#003876',
  },
  {
    key: 'hsbc',
    label: 'HSBC',
    institution: 'HSBC',
    shortMark: 'HSBC',
    logoSrc: '/assets/banks/svg/hsbc.svg',
    whiteIconSrc: '/assets/banks/svg-white/hsbc.svg',
    bg: '#DB0011',
    text: '#FFFFFF',
    keywords: ['hsbc'],
    defaultColor: '#DB0011',
  },
  // Digital Banks
  {
    key: 'jago',
    label: 'Jago',
    institution: 'Bank Jago',
    shortMark: 'Jago',
    logoSrc: '/assets/banks/svg/jago.svg',
    whiteIconSrc: '/assets/banks/svg-white/jago.svg',
    bg: '#FDAF27',
    text: '#1C1427',
    accent: '#7D3C98',
    keywords: ['jago', 'kantong'],
    defaultColor: '#FF9F0A',
  },
  {
    key: 'seabank',
    label: 'SeaBank',
    institution: 'SeaBank',
    shortMark: 'Sea',
    logoSrc: '/assets/banks/svg/seabank.svg',
    whiteIconSrc: '/assets/banks/svg-white/seabank.svg',
    bg: '#FF5722',
    text: '#FFFFFF',
    accent: '#FFD166',
    keywords: ['seabank', 'sea bank'],
    defaultColor: '#FF5722',
  },
  {
    key: 'blu',
    label: 'blu',
    institution: 'blu by BCA Digital',
    shortMark: 'blu',
    logoSrc: '/assets/banks/svg/blu.svg',
    whiteIconSrc: '/assets/banks/svg-white/blu.svg',
    bg: '#00A0A8',
    text: '#FFFFFF',
    keywords: ['blu', 'bca digital'],
    defaultColor: '#00A0A8',
  },
  {
    key: 'jenius',
    label: 'Jenius',
    institution: 'Jenius / SMBC',
    shortMark: 'Jenius',
    logoSrc: '/assets/banks/svg/jenius.svg',
    whiteIconSrc: '/assets/banks/svg-white/jenius.svg',
    bg: '#00AEEF',
    text: '#FFFFFF',
    keywords: ['jenius', 'btpn', 'smbc'],
    defaultColor: '#00AEEF',
  },
  {
    key: 'bnc',
    label: 'BNC (Neo)',
    institution: 'Bank Neo Commerce',
    shortMark: 'BNC',
    logoSrc: '/assets/banks/svg/bnc.svg',
    whiteIconSrc: '/assets/banks/svg-white/bnc.svg',
    bg: '#F5B800',
    text: '#111111',
    accent: '#111111',
    keywords: ['bnc', 'bank neo', 'neo commerce', 'neobank'],
    defaultColor: '#EAB308',
  },
  {
    key: 'superbank',
    label: 'Superbank',
    institution: 'Superbank',
    shortMark: 'SB',
    logoSrc: '/assets/banks/svg/superbank.svg',
    whiteIconSrc: '/assets/banks/svg-white/superbank.svg',
    bg: '#012A31',
    text: '#FFFFFF',
    keywords: ['superbank', 'super bank'],
    defaultColor: '#014D52',
  },
  {
    key: 'allo',
    label: 'Allo Bank',
    institution: 'Allo Bank',
    shortMark: 'Allo',
    logoSrc: '/assets/banks/svg/allo.svg',
    whiteIconSrc: '/assets/banks/svg-white/allo.svg',
    bg: '#E83C8A',
    text: '#FFFFFF',
    keywords: ['allo', 'allo bank'],
    defaultColor: '#E83C8A',
  },
  {
    key: 'krom',
    label: 'Krom Bank',
    institution: 'Krom Bank',
    shortMark: 'Krom',
    logoSrc: '/assets/banks/svg/krom.svg',
    whiteIconSrc: '/assets/banks/svg-white/krom.svg',
    bg: '#6936D3',
    text: '#FFFFFF',
    keywords: ['krom'],
    defaultColor: '#6936D3',
  },
  {
    key: 'aladin',
    label: 'Bank Aladin',
    institution: 'Bank Aladin Syariah',
    shortMark: 'Aladin',
    logoSrc: '/assets/banks/svg/aladin.svg',
    whiteIconSrc: '/assets/banks/svg-white/aladin.svg',
    bg: '#1B21CC',
    text: '#FFFFFF',
    keywords: ['aladin'],
    defaultColor: '#1B21CC',
  },
  {
    key: 'linebank',
    label: 'LINE Bank',
    institution: 'LINE Bank',
    shortMark: 'LINE',
    logoSrc: '/assets/banks/svg/linebank.svg',
    whiteIconSrc: '/assets/banks/svg-white/linebank.svg',
    bg: '#06C755',
    text: '#FFFFFF',
    keywords: ['line bank', 'linebank'],
    defaultColor: '#06C755',
  },
  {
    key: 'saqu',
    label: 'Bank Saqu',
    institution: 'Bank Saqu',
    shortMark: 'Saqu',
    logoSrc: '/assets/banks/svg/saqu.svg',
    whiteIconSrc: '/assets/banks/svg-white/saqu.svg',
    bg: '#16A34A',
    text: '#FFFFFF',
    keywords: ['saqu', 'bank saqu'],
    defaultColor: '#16A34A',
  },
  {
    key: 'bankraya',
    label: 'Bank Raya',
    institution: 'Bank Raya',
    shortMark: 'Raya',
    logoSrc: '/assets/banks/svg/bankraya.svg',
    whiteIconSrc: '/assets/banks/svg-white/bankraya.svg',
    bg: '#00529C',
    text: '#FFFFFF',
    keywords: ['bank raya', 'raya'],
    defaultColor: '#00529C',
  },
  // E-Wallets & Payments
  {
    key: 'gopay',
    label: 'GoPay',
    institution: 'GoPay',
    shortMark: 'GoPay',
    logoSrc: '/assets/banks/svg/gopay.svg',
    whiteIconSrc: '/assets/banks/svg-white/gopay.svg',
    bg: '#00AED6',
    text: '#FFFFFF',
    keywords: ['gopay', 'go-pay'],
    defaultColor: '#00AED6',
  },
  {
    key: 'dana',
    label: 'DANA',
    institution: 'DANA',
    shortMark: 'DANA',
    logoSrc: '/assets/banks/svg/dana.svg',
    whiteIconSrc: '/assets/banks/svg-white/dana.svg',
    bg: '#008CEB',
    text: '#FFFFFF',
    keywords: ['dana'],
    defaultColor: '#0A84FF',
  },
  {
    key: 'ovo',
    label: 'OVO',
    institution: 'OVO',
    shortMark: 'OVO',
    logoSrc: '/assets/banks/svg/ovo.svg',
    whiteIconSrc: '/assets/banks/svg-white/ovo.svg',
    bg: '#5726D7',
    text: '#FFFFFF',
    keywords: ['ovo'],
    defaultColor: '#5E5CE6',
  },
  {
    key: 'shopeepay',
    label: 'ShopeePay',
    institution: 'ShopeePay',
    shortMark: 'SPay',
    logoSrc: '/assets/banks/svg/shopeepay.svg',
    whiteIconSrc: '/assets/banks/svg-white/shopeepay.svg',
    bg: '#E8451E',
    text: '#FFFFFF',
    keywords: ['shopeepay', 'spay', 'shopee pay'],
    defaultColor: '#FF453A',
  },
  {
    key: 'linkaja',
    label: 'LinkAja',
    institution: 'LinkAja',
    shortMark: 'LinkAja',
    logoSrc: '/assets/banks/svg/linkaja.svg',
    whiteIconSrc: '/assets/banks/svg-white/linkaja.svg',
    bg: '#E82529',
    text: '#FFFFFF',
    keywords: ['linkaja', 'link aja'],
    defaultColor: '#E52421',
  },
  {
    key: 'astrapay',
    label: 'AstraPay',
    institution: 'AstraPay',
    shortMark: 'Astra',
    logoSrc: '/assets/banks/svg/astrapay.svg',
    whiteIconSrc: '/assets/banks/svg-white/astrapay.svg',
    bg: '#0066B3',
    text: '#FFFFFF',
    keywords: ['astrapay', 'astra pay'],
    defaultColor: '#0066B3',
  },
  {
    key: 'doku',
    label: 'DOKU',
    institution: 'DOKU',
    shortMark: 'DOKU',
    logoSrc: '/assets/banks/svg/doku.svg',
    whiteIconSrc: '/assets/banks/svg-white/doku.svg',
    bg: '#E1251B',
    text: '#FFFFFF',
    keywords: ['doku'],
    defaultColor: '#E1251B',
  },
  {
    key: 'isaku',
    label: 'i.Saku',
    institution: 'i.Saku',
    shortMark: 'iSaku',
    logoSrc: '/assets/banks/svg/isaku.svg',
    whiteIconSrc: '/assets/banks/svg-white/isaku.svg',
    bg: '#005DAA',
    text: '#FFFFFF',
    keywords: ['isaku', 'i.saku', 'i-saku'],
    defaultColor: '#005DAA',
  },
  {
    key: 'flip',
    label: 'Flip',
    institution: 'Flip',
    shortMark: 'Flip',
    logoSrc: '/assets/banks/svg/flip.svg',
    whiteIconSrc: '/assets/banks/svg-white/flip.svg',
    bg: '#FD6542',
    text: '#FFFFFF',
    keywords: ['flip'],
    defaultColor: '#FD6542',
  },
  {
    key: 'grabpay',
    label: 'GrabPay',
    institution: 'GrabPay',
    shortMark: 'Grab',
    logoSrc: '/assets/banks/svg/grabpay.svg',
    whiteIconSrc: '/assets/banks/svg-white/grabpay.svg',
    bg: '#00B14F',
    text: '#FFFFFF',
    keywords: ['grabpay', 'grab pay'],
    defaultColor: '#00B14F',
  },
  {
    key: 'wise',
    label: 'Wise',
    institution: 'Wise',
    shortMark: 'Wise',
    logoSrc: '/assets/banks/svg/wise.svg',
    whiteIconSrc: '/assets/banks/svg-white/wise.svg',
    bg: '#163300',
    text: '#FFFFFF',
    keywords: ['wise', 'transferwise'],
    defaultColor: '#4B8B00',
  },
  {
    key: 'paypal',
    label: 'PayPal',
    institution: 'PayPal',
    shortMark: 'PayPal',
    logoSrc: '/assets/banks/svg/paypal.svg',
    whiteIconSrc: '/assets/banks/svg-white/paypal.svg',
    bg: '#003087',
    text: '#FFFFFF',
    keywords: ['paypal', 'pay pal'],
    defaultColor: '#0070BA',
  },
  {
    key: 'bibit',
    label: 'Bibit',
    institution: 'Bibit RDPU',
    shortMark: 'Bibit',
    bg: '#00AB6B',
    text: '#FFFFFF',
    keywords: ['bibit', 'reksa', 'rdpu'],
    defaultColor: '#30D158',
  },
  {
    key: 'antam',
    label: 'Antam / Emas',
    institution: 'Logam Mulia',
    shortMark: 'Au',
    bg: '#D4A017',
    text: '#1C1400',
    accent: '#FFF3B0',
    keywords: ['antam', 'logam mulia', 'emas', 'gold'],
    defaultColor: '#FF9F0A',
  },
  // Credit Card Apps & Issuers
  {
    key: 'honest',
    label: 'Honest Card',
    institution: 'Honest',
    shortMark: 'honest',
    bg: '#6E006B',
    text: '#FFFFFF',
    accent: '#D946EF',
    keywords: ['honest', 'honest card', 'honestbank'],
    defaultColor: '#7C0A78',
  },
  {
    key: 'yup',
    label: 'Yup',
    institution: 'Yup',
    shortMark: 'Yup',
    bg: '#F43F3F',
    text: '#FFFFFF',
    accent: '#FF857A',
    keywords: ['yup', 'finture', 'yup card', 'yup visa'],
    defaultColor: '#F43F3F',
  },
  {
    key: 'skorcard',
    label: 'Skorcard',
    institution: 'Mayapada Skorcard',
    shortMark: 'Skor',
    bg: '#182022',
    text: '#FFFFFF',
    accent: '#34D399',
    keywords: ['skorcard', 'skor card', 'mayapada skorcard'],
    defaultColor: '#243033',
  },
  {
    key: 'nex',
    label: 'Nex Card',
    institution: 'Nex Card',
    shortMark: 'Nex',
    bg: '#6D6FD8',
    text: '#FFFFFF',
    accent: '#7DD3CE',
    keywords: ['nex', 'nex card', 'nexapp', 'nexaccount'],
    defaultColor: '#6D6FD8',
  },
  {
    key: 'paper',
    label: 'Paper.id',
    institution: 'Paper.id',
    shortMark: 'Paper',
    bg: '#2A93D5',
    text: '#FFFFFF',
    accent: '#A3E635',
    keywords: ['paper', 'paper.id', 'paper horizon'],
    defaultColor: '#2A93D5',
  },
  {
    key: 'tokopedia',
    label: 'Tokopedia Card',
    institution: 'Tokopedia Card',
    shortMark: 'Toko',
    bg: '#42B549',
    text: '#FFFFFF',
    accent: '#86EFAC',
    keywords: ['tokopedia', 'tokopedia card'],
    defaultColor: '#42B549',
  },
  {
    key: 'aeon',
    label: 'AEON Credit Card',
    institution: 'AEON Credit',
    shortMark: 'AEON',
    bg: '#A11B68',
    text: '#FFFFFF',
    accent: '#F472B6',
    keywords: ['aeon', 'aeon fast', 'aeon credit'],
    defaultColor: '#A11B68',
  },
  {
    key: 'bankmayapada',
    label: 'Bank Mayapada',
    institution: 'Bank Mayapada',
    shortMark: 'Mayapada',
    bg: '#1565B8',
    text: '#FFFFFF',
    accent: '#FACC15',
    keywords: ['mayapada', 'bank mayapada', 'mymayapada'],
    defaultColor: '#1565B8',
  },
  {
    key: 'mnc',
    label: 'MNC Bank',
    institution: 'MNC Bank',
    shortMark: 'MNC',
    bg: '#0E2444',
    text: '#FFFFFF',
    accent: '#D4A017',
    keywords: ['mnc', 'mnc bank', 'motionbank', 'motion bank'],
    defaultColor: '#1B3B6B',
  },
];

const CREDIT_CARD_APP_KEYS = [
  'honest',
  'yup',
  'skorcard',
  'nex',
  'paper',
  'tokopedia',
  'aeon',
];

const CREDIT_CARD_ONLY_KEY_SET = new Set(CREDIT_CARD_APP_KEYS);
const CREDIT_CARD_PRIORITY_KEY_SET = new Set([
  ...CREDIT_CARD_APP_KEYS,
  'bankmayapada',
  'mnc',
]);

export const BANK_DROPDOWN_PRESETS: BankPreset[] = BANK_PRESETS.filter(
  (p) => p.key !== 'antam' && !CREDIT_CARD_ONLY_KEY_SET.has(p.key)
);

const CREDIT_CARD_EXCLUDED_KEYS = new Set(['tunai', 'antam', 'bibit', 'flip', 'wise', 'paypal']);

export const CREDIT_CARD_ISSUER_PRESETS: BankPreset[] = [
  ...['honest', 'yup', 'skorcard', 'nex', 'paper', 'tokopedia', 'aeon', 'bankmayapada', 'mnc']
    .map((key) => BANK_PRESETS.find((p) => p.key === key))
    .filter((p): p is BankPreset => Boolean(p)),
  ...BANK_PRESETS.filter(
    (p) => !CREDIT_CARD_PRIORITY_KEY_SET.has(p.key) && !CREDIT_CARD_EXCLUDED_KEYS.has(p.key)
  ),
];

function matchesKeyword(haystack: string, kw: string): boolean {
  if (kw.length <= 3 && /^[a-z0-9]+$/.test(kw)) {
    const re = new RegExp(`\\b${kw}\\b`, 'i');
    return re.test(haystack);
  }
  return haystack.includes(kw);
}

export function matchBankPreset(institution?: string, name?: string): BankPreset | null {
  const nameText = (name || '').toLowerCase().trim();
  const instText = (institution || '').toLowerCase().trim();
  const combined = `${nameText} ${instText}`.trim();
  if (!combined) return null;

  // Prefer explicit match against account name first, then institution
  for (const preset of BANK_PRESETS) {
    if (nameText && preset.keywords.some((kw) => matchesKeyword(nameText, kw))) {
      return preset;
    }
  }
  for (const preset of BANK_PRESETS) {
    if (instText && preset.keywords.some((kw) => matchesKeyword(instText, kw))) {
      return preset;
    }
  }
  return null;
}

const BANK_CARD_GRADIENTS: Record<string, string> = {
  tunai: 'linear-gradient(135deg, #24A148 0%, #15692E 48%, #0C1810 100%)',
  bca: 'linear-gradient(135deg, #005FAA 0%, #003F75 48%, #0B1422 100%)',
  bri: 'linear-gradient(135deg, #00529C 0%, #00366B 48%, #101624 100%)',
  mandiri: 'linear-gradient(135deg, #003D79 0%, #0A2E5C 48%, #2E240B 100%)',
  bni: 'linear-gradient(135deg, #005E6A 0%, #00424B 48%, #2B170F 100%)',
  bnc: 'linear-gradient(135deg, #C98E00 0%, #6E4D04 48%, #151411 100%)',
  cimb: 'linear-gradient(135deg, #A6192E 0%, #6B0E1D 48%, #170B0E 100%)',
  bsi: 'linear-gradient(135deg, #009992 0%, #005E5A 48%, #0D1919 100%)',
  permata: 'linear-gradient(135deg, #0064FF 0%, #0043B3 48%, #091326 100%)',
  jago: 'linear-gradient(135deg, #6D28D9 0%, #4C1D95 56%, #1E0E3B 100%)',
  gopay: 'linear-gradient(135deg, #009EC4 0%, #006782 48%, #0B161C 100%)',
  dana: 'linear-gradient(135deg, #008CEB 0%, #085A9B 48%, #0B1522 100%)',
  ovo: 'linear-gradient(135deg, #5726D7 0%, #37188A 48%, #140E24 100%)',
  linkaja: 'linear-gradient(135deg, #E82529 0%, #8C1311 48%, #1A0B0B 100%)',
  shopeepay: 'linear-gradient(135deg, #E8451E 0%, #9E2C15 48%, #1C0E0B 100%)',
  seabank: 'linear-gradient(135deg, #FF6422 0%, #E0430C 52%, #3A1205 100%)',
  blu: 'linear-gradient(135deg, #00B4BE 0%, #008694 52%, #063038 100%)',
  jenius: 'linear-gradient(135deg, #FF6A00 0%, #E04F00 52%, #4A1C00 100%)',
  btn: 'linear-gradient(135deg, #0060AF 0%, #003A73 54%, #DC2626 100%)',
  ocbc: 'linear-gradient(135deg, #ED1C24 0%, #9E0E14 54%, #1C0B0C 100%)',
  danamon: 'linear-gradient(135deg, #B91C1C 0%, #7F1D1D 54%, #1C0D0D 100%)',
  bibit: 'linear-gradient(135deg, #009E62 0%, #00613B 48%, #0B1712 100%)',
  superbank: 'linear-gradient(135deg, #025C64 0%, #012A31 55%, #071316 100%)',
  allo: 'linear-gradient(135deg, #E83C8A 0%, #961B56 50%, #1C0B13 100%)',
  krom: 'linear-gradient(135deg, #7C3AED 0%, #4C1D95 50%, #130B22 100%)',
  aladin: 'linear-gradient(135deg, #2D34E6 0%, #161BA8 50%, #0A0D24 100%)',
  linebank: 'linear-gradient(135deg, #06C755 0%, #038237 50%, #091A10 100%)',
  saqu: 'linear-gradient(135deg, #16A34A 0%, #0F6330 50%, #0A1810 100%)',
  bankraya: 'linear-gradient(135deg, #0060B8 0%, #003A75 50%, #0B1422 100%)',
  mega: 'linear-gradient(135deg, #F58220 0%, #A64F08 50%, #1D1209 100%)',
  maybank: 'linear-gradient(135deg, #E8A800 0%, #8F6400 50%, #1A1408 100%)',
  panin: 'linear-gradient(135deg, #0066BE 0%, #003A70 50%, #0A1320 100%)',
  muamalat: 'linear-gradient(135deg, #7B3EB0 0%, #461D6E 50%, #140D1E 100%)',
  bcasyariah: 'linear-gradient(135deg, #0072C6 0%, #004178 50%, #0A1522 100%)',
  sinarmas: 'linear-gradient(135deg, #ED1D24 0%, #920E13 50%, #1A0A0B 100%)',
  bukopin: 'linear-gradient(135deg, #D99B00 0%, #805A00 50%, #191307 100%)',
  nobu: 'linear-gradient(135deg, #0060B8 0%, #00376E 50%, #0A1220 100%)',
  bjb: 'linear-gradient(135deg, #0074C2 0%, #004170 50%, #0A1420 100%)',
  jateng: 'linear-gradient(135deg, #005FB8 0%, #00366B 50%, #0A121F 100%)',
  jatim: 'linear-gradient(135deg, #D41C3A 0%, #7F0E21 50%, #1A0B0E 100%)',
  dbs: 'linear-gradient(135deg, #E31837 0%, #8A0C1F 50%, #1A0A0D 100%)',
  uob: 'linear-gradient(135deg, #004B9C 0%, #002756 50%, #09101E 100%)',
  hsbc: 'linear-gradient(135deg, #DB0011 0%, #80000A 50%, #1A0809 100%)',
  astrapay: 'linear-gradient(135deg, #0074CC 0%, #004075 50%, #0A1420 100%)',
  doku: 'linear-gradient(135deg, #E1251B 0%, #8C130C 50%, #1A0A09 100%)',
  isaku: 'linear-gradient(135deg, #006CC4 0%, #003D75 50%, #0A1422 100%)',
  flip: 'linear-gradient(135deg, #FD6542 0%, #A63318 50%, #1C0D0A 100%)',
  grabpay: 'linear-gradient(135deg, #00B14F 0%, #006B30 50%, #091A11 100%)',
  wise: 'linear-gradient(135deg, #3C7A00 0%, #1E4000 50%, #0B1607 100%)',
  paypal: 'linear-gradient(135deg, #0070BA 0%, #003087 50%, #091124 100%)',
  honest: 'linear-gradient(135deg, #7C0A78 0%, #4E054C 52%, #1C051C 100%)',
  yup: 'linear-gradient(135deg, #FF5555 0%, #C8232C 52%, #24080A 100%)',
  skorcard: 'linear-gradient(135deg, #2B3438 0%, #161C1E 54%, #0B0E10 100%)',
  nex: 'linear-gradient(135deg, #56B8B3 0%, #6D6FD8 52%, #282356 100%)',
  paper: 'linear-gradient(135deg, #2A93D5 0%, #145D94 52%, #0B1D2E 100%)',
  tokopedia: 'linear-gradient(135deg, #42B549 0%, #1D6E2A 52%, #0B1B0D 100%)',
  aeon: 'linear-gradient(135deg, #B91D73 0%, #731048 52%, #210716 100%)',
  bankmayapada: 'linear-gradient(135deg, #1E73BE 0%, #0F4378 52%, #0B1624 100%)',
  mnc: 'linear-gradient(135deg, #1B3B6B 0%, #0E203D 52%, #0A111C 100%)',
};

export function getBankCardBackground(
  institution?: string,
  name?: string,
  fallbackColor = '#0A84FF'
): string {
  const preset = matchBankPreset(institution, name);
  if (preset && BANK_CARD_GRADIENTS[preset.key]) {
    return BANK_CARD_GRADIENTS[preset.key];
  }
  return `linear-gradient(135deg, ${fallbackColor} 0%, ${fallbackColor}B8 42%, #141418 100%)`;
}

const FALLBACK_ICON: Record<AccountKind, React.ComponentType<{ className?: string }>> = {
  rekening: IOS27Landmark,
  tabungan: IOS27PiggyBank,
  aset_fisik: IOS27Building,
  kewajiban: IOS27CreditCard,
};

const FALLBACK_COLOR: Record<AccountKind, [string, string]> = {
  rekening: ['#5AC8FA', '#0088FF'],
  tabungan: ['#4CD964', '#198C3C'],
  aset_fisik: ['#FFD426', '#D48C00'],
  kewajiban: ['#FF5A52', '#C91D14'],
};

const ICON_FRAME_GRADIENTS: Record<string, [string, string]> = {
  tunai: ['#3BE06D', '#1B9E42'],
  bca: ['#1E88E5', '#004E9A'],
  bri: ['#157EE6', '#00468C'],
  mandiri: ['#1060B0', '#00336A'],
  bni: ['#FF7A3D', '#DF4810'],
  bnc: ['#F5BC0A', '#C98600'],
  cimb: ['#E61E32', '#8E0C1A'],
  bsi: ['#00C2BA', '#007F7A'],
  permata: ['#1D82FF', '#004ECC'],
  jago: ['#FFB020', '#D97706'],
  gopay: ['#00C7EE', '#008FB5'],
  dana: ['#24A4FF', '#006FD1'],
  ovo: ['#7348EE', '#421EA8'],
  linkaja: ['#FF3D36', '#C61816'],
  shopeepay: ['#FF673D', '#D13514'],
  seabank: ['#FF733C', '#DE4112'],
  blu: ['#00BEC8', '#007E86'],
  jenius: ['#24C4F8', '#0089C2'],
  btn: ['#1B82D8', '#004B90'],
  ocbc: ['#FF3A42', '#C20F16'],
  danamon: ['#FF9A3A', '#DA6208'],
  bibit: ['#00C97C', '#008752'],
  antam: ['#EBB92A', '#B58309'],
  superbank: ['#08666E', '#012A31'],
  allo: ['#F2559D', '#C9206D'],
  krom: ['#8B5CF6', '#5B21B6'],
  aladin: ['#3B42F6', '#161BA8'],
  linebank: ['#22D86C', '#049E44'],
  saqu: ['#2BC464', '#0F823A'],
  bankraya: ['#1B78D6', '#004387'],
  mega: ['#FFA03A', '#DA6608'],
  maybank: ['#FFC114', '#C98A00'],
  panin: ['#1E7ED6', '#004687'],
  muamalat: ['#8E4EC6', '#572285'],
  bcasyariah: ['#1F87DC', '#004E96'],
  sinarmas: ['#FF3C42', '#C21016'],
  bukopin: ['#EBB014', '#B57F00'],
  nobu: ['#1C78D4', '#00448A'],
  bjb: ['#1E82D6', '#004C8A'],
  jateng: ['#1C74CC', '#004285'],
  jatim: ['#E62846', '#9E0E26'],
  dbs: ['#F53350', '#B80E28'],
  uob: ['#195EB0', '#002B61'],
  hsbc: ['#F02634', '#AD000D'],
  astrapay: ['#1E84D6', '#004F8C'],
  doku: ['#F53E33', '#B8140B'],
  isaku: ['#1C82D6', '#00498A'],
  flip: ['#FF8262', '#DC4622'],
  grabpay: ['#16CF68', '#008C3E'],
  wise: ['#479400', '#214A00'],
  paypal: ['#1B82D8', '#003087'],
  honest: ['#8B1287', '#550652'],
  yup: ['#FF5E5E', '#D1262F'],
  skorcard: ['#2B3438', '#141A1C'],
  nex: ['#66C7C2', '#7068D6'],
  paper: ['#38A3E8', '#1C6DA8'],
  tokopedia: ['#4BC252', '#268C32'],
  aeon: ['#C92480', '#821351'],
  bankmayapada: ['#2680D4', '#0F4B88'],
  mnc: ['#264C86', '#0E2444'],
};

function IOS27IconFrame({
  from,
  to,
  size,
  title,
  children,
}: {
  from: string;
  to: string;
  size: 'menu' | 'list';
  title?: string;
  children: React.ReactNode;
}) {
  const isMenu = size === 'menu';
  return (
    <span
      className={`relative overflow-hidden inline-flex items-center justify-center shrink-0 text-white ${
        isMenu ? 'w-9 h-9' : 'w-11 h-11'
      }`}
      style={{
        borderRadius: '22.5%',
        background: `linear-gradient(180deg, ${from} 0%, ${to} 100%)`,
        boxShadow: isMenu
          ? '0 1px 2px rgba(0, 0, 0, 0.14)'
          : '0 2px 6px rgba(0, 0, 0, 0.16)',
      }}
      aria-label={title}
      title={title}
    >
      {children}
    </span>
  );
}

const MBANKING_APP_ICON_KEYS = new Set([
  'aladin',
  'allo',
  'astrapay',
  'bankraya',
  'bca',
  'bcasyariah',
  'bibit',
  'bjb',
  'blu',
  'bnc',
  'bni',
  'bri',
  'bsi',
  'btn',
  'bukopin',
  'cimb',
  'danamon',
  'dana',
  'dbs',
  'doku',
  'flip',
  'gopay',
  'grabpay',
  'hsbc',
  'isaku',
  'jago',
  'jateng',
  'jatim',
  'jenius',
  'krom',
  'linebank',
  'linkaja',
  'mandiri',
  'maybank',
  'mega',
  'muamalat',
  'nobu',
  'ocbc',
  'ovo',
  'panin',
  'paypal',
  'permata',
  'saqu',
  'seabank',
  'shopeepay',
  'sinarmas',
  'superbank',
  'uob',
  'wise',
  'honest',
  'yup',
  'skorcard',
  'nex',
  'paper',
  'tokopedia',
  'aeon',
  'bankmayapada',
  'mnc',
]);

export function BankLogo({
  institution,
  name,
  kind,
  variant = 'card',
}: {
  institution?: string;
  name?: string;
  kind: AccountKind;
  variant?: 'card' | 'list' | 'menu';
}) {
  const preset = matchBankPreset(institution, name);
  const isCard = variant === 'card';
  const isMenu = variant === 'menu';

  if (preset?.key === 'tunai') {
    const [from, to] = ICON_FRAME_GRADIENTS.tunai;
    if (isCard) {
      return (
        <span
          className="inline-flex items-center justify-center shrink-0 h-9 px-1"
          aria-label="Tunai"
          title="Tunai"
        >
          <IOS27Banknote className="w-7 h-7 text-white" />
        </span>
      );
    }
    return (
      <IOS27IconFrame from={from} to={to} size={isMenu ? 'menu' : 'list'} title="Tunai">
        <IOS27Banknote
          className={`relative z-10 text-white ${
            isMenu ? 'w-[19px] h-[19px]' : 'w-6 h-6'
          }`}
        />
      </IOS27IconFrame>
    );
  }

  if (!isCard && preset && MBANKING_APP_ICON_KEYS.has(preset.key)) {
    const appIconSrc = `/assets/mbanking/${preset.key}.png`;
    return (
      <span
        className={`relative overflow-hidden inline-flex items-center justify-center shrink-0 bg-white ring-1 ring-black/[0.06] dark:ring-white/[0.12] ${
          isMenu ? 'w-9 h-9' : 'w-11 h-11'
        }`}
        style={{
          borderRadius: '22.5%',
          boxShadow: isMenu
            ? '0 1px 2px rgba(0, 0, 0, 0.16)'
            : '0 2px 6px rgba(0, 0, 0, 0.2)',
        }}
        aria-label={preset.label}
        title={preset.label}
      >
        <img
          src={appIconSrc}
          alt={preset.label}
          className="w-full h-full object-cover select-none pointer-events-none"
          loading="lazy"
        />
      </span>
    );
  }

  if (isCard && preset && CREDIT_CARD_PRIORITY_KEY_SET.has(preset.key)) {
    const appIconSrc = `/assets/mbanking/${preset.key}.png`;
    return (
      <span
        className="relative overflow-hidden inline-flex items-center justify-center shrink-0 w-10 h-10 sm:w-11 sm:h-11 bg-white ring-1 ring-white/25 shadow-md"
        style={{ borderRadius: '22.5%' }}
        aria-label={preset.label}
        title={preset.label}
      >
        <img
          src={appIconSrc}
          alt={preset.label}
          className="w-full h-full object-cover select-none pointer-events-none"
          loading="lazy"
        />
      </span>
    );
  }

  if (preset?.logoSrc) {
    const isMandiri = preset.key === 'mandiri';
    const [from, to] = ICON_FRAME_GRADIENTS[preset.key] || [preset.bg, preset.bg];
    const hasWhiteAsset = Boolean(preset.whiteIconSrc);

    const cardWhiteKeys = new Set([
      'doku',
      'flip',
      'krom',
      'superbank',
      'hsbc',
      'sinarmas',
      'dbs',
      'cimb',
      'dana',
      'gopay',
      'shopeepay',
      'maybank',
      'astrapay',
      'linebank',
    ]);
    if (isCard) {
      const useRawWhite = cardWhiteKeys.has(preset.key) && preset.whiteIconSrc;
      return (
        <span
          className="inline-flex items-center justify-center shrink-0 h-9 max-w-[104px] sm:max-w-[132px]"
          title={preset.label}
        >
          <img
            src={useRawWhite ? preset.whiteIconSrc : preset.logoSrc}
            alt={preset.label}
            className={`w-auto object-contain select-none pointer-events-none h-6 sm:h-8 max-w-[96px] sm:max-w-[126px] drop-shadow-[0_1px_3px_rgba(0,0,0,0.42)] ${
              useRawWhite ? '' : 'brightness-0 invert'
            }`}
            loading="lazy"
          />
        </span>
      );
    }

    const whiteSrc = preset.whiteIconSrc || preset.iconSrc || preset.logoSrc;

    // Sizing tuned per exact trimmed aspect ratio so every white logo feels optically balanced inside the iOS 18 squircle
    const WIDE_WORDMARKS = new Set([
      'mandiri',
      'bni',
      'danamon',
      'ocbc',
      'bcasyariah',
      'jatim',
      'dbs',
      'uob',
      'hsbc',
      'muamalat',
      'sinarmas',
      'wise',
      'paypal',
      'nobu',
      'bankraya',
      'aladin',
      'bsi',
      'ovo',
    ]);
    const MEDIUM_WIDE = new Set(['btn', 'bjb', 'jateng', 'mega', 'panin', 'blu', 'bnc', 'bukopin', 'jenius', 'superbank', 'flip']);

    let imgClass = isMenu ? 'max-h-[22px] max-w-[22px]' : 'max-h-[27px] max-w-[27px]';
    if (isMandiri) {
      imgClass = isMenu ? 'max-h-[14px] max-w-[30px]' : 'max-h-[18px] max-w-[36px]';
    } else if (WIDE_WORDMARKS.has(preset.key)) {
      imgClass = isMenu ? 'max-h-[16px] max-w-[29px]' : 'max-h-[20px] max-w-[36px]';
    } else if (MEDIUM_WIDE.has(preset.key)) {
      imgClass = isMenu ? 'max-h-[19px] max-w-[27px]' : 'max-h-[24px] max-w-[33px]';
    } else if (preset.key === 'cimb') {
      imgClass = isMenu ? 'max-h-[19px] max-w-[23px]' : 'max-h-[24px] max-w-[28px]';
    } else if (preset.key === 'seabank' || preset.key === 'dana' || preset.key === 'gopay' || preset.key === 'maybank') {
      imgClass = isMenu ? 'max-h-[23px] max-w-[23px]' : 'max-h-[28px] max-w-[28px]';
    }

    return (
      <IOS27IconFrame from={from} to={to} size={isMenu ? 'menu' : 'list'} title={preset.label}>
        <img
          src={whiteSrc}
          alt={preset.label}
          className={`relative z-10 object-contain select-none pointer-events-none ${imgClass} ${
            hasWhiteAsset ? '' : 'brightness-0 invert'
          }`}
          loading="lazy"
        />
      </IOS27IconFrame>
    );
  }

  if (preset) {
    const [from, to] = ICON_FRAME_GRADIENTS[preset.key] || [preset.bg, preset.bg];
    if (isCard) {
      return (
        <span
          className="inline-flex items-center justify-center font-extrabold select-none shrink-0 leading-none h-9 px-0.5 text-[17px] tracking-tight"
          aria-label={preset.label}
          title={preset.label}
        >
          <span className="text-white">{preset.shortMark}</span>
        </span>
      );
    }

    const markLen = preset.shortMark.length;
    const textSize = isMenu
      ? markLen >= 5
        ? 'text-[8.5px] tracking-tight'
        : markLen === 4
          ? 'text-[9.5px] tracking-tight'
          : 'text-[10.5px] tracking-tight'
      : markLen >= 5
        ? 'text-[10px] tracking-tight'
        : 'text-[11.5px] tracking-tight';

    return (
      <IOS27IconFrame from={from} to={to} size={isMenu ? 'menu' : 'list'} title={preset.label}>
        <span
          className={`relative z-10 font-extrabold select-none leading-none text-white ${textSize}`}
        >
          {preset.shortMark}
        </span>
      </IOS27IconFrame>
    );
  }

  const Icon = FALLBACK_ICON[kind];
  const [fbFrom, fbTo] = FALLBACK_COLOR[kind];
  if (isCard) {
    return (
      <span className="h-9 flex items-center justify-center text-white shrink-0">
        <Icon className="w-6 h-6" />
      </span>
    );
  }

  return (
    <IOS27IconFrame from={fbFrom} to={fbTo} size={isMenu ? 'menu' : 'list'}>
      <Icon
        className={`relative z-10 text-white ${
          isMenu ? 'w-[18px] h-[18px]' : 'w-5 h-5'
        }`}
      />
    </IOS27IconFrame>
  );
}

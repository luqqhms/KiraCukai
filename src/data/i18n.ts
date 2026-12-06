import type { Language } from '../types/tax';

export interface TranslationDict {
  sandboxBanner: string;
  navDashboard: string;
  navSignIn: string;
  navFiling: string;
  navProfile: string;
  navIncome: string;
  navReview: string;
  navSubmit: string;
  navEA: string;
  navDocs: string;
  navAlerts: string;
  languageLabel: string;
  pageTitle: string;
  pageSubtitle: string;
  saveDraft: string;
  savedToast: string;
  stepProfile: string;
  stepIncome: string;
  stepReliefs: string;
  stepReview: string;
  stepSubmit: string;
  eaTitle: string;
  catFamily: string;
  catFamilyDesc: string;
  catRetirement: string;
  catLifestyle: string;
  estHeader: string;
  estTitle: string;
  estBadge: string;
  estRefund: string;
  estPayable: string;
  estBalanced: string;
  estRefundSub: string;
  estPayableSub: string;
  estBalancedSub: string;
  aggIncome: string;
  totReliefs: string;
  chargeableInc: string;
  scaleTax: string;
  rebateLabel: string;
  pcbPaid: string;
  whyNumber: string;
  explainBtn: string;
  continueBtn: string;
  aiSummaryTitle: string;
  aiGrounded: string;
  aiDisclaimer: string;
}

export const I18N: Record<Language, TranslationDict> = {
  en: {
    sandboxBanner:
      'SANDBOX — synthetic data only. Rule set YA2025-v1 active. Not connected to live LHDN MyTax.',
    navDashboard: 'Dashboard',
    navSignIn: 'Sign In & Account',
    navFiling: 'YA 2025 Filing',
    navProfile: 'Profile & Residency',
    navIncome: 'Income & PCB',
    navReview: 'Review Return',
    navSubmit: 'Submit Return',
    navEA: 'EA Pre-fill',
    navDocs: 'Documents',
    navAlerts: 'Notifications',
    languageLabel: 'Language',
    pageTitle: 'YA 2025 Individual Income Tax Return',
    pageSubtitle:
      'Filing deadline: 15/05/2026 (e-Filing) · Rule set YA2025-v1 · Relief caps and group limits are applied automatically.',
    saveDraft: 'Save Draft',
    savedToast: 'Draft saved locally',
    stepProfile: '1. Profile',
    stepIncome: '2. Income',
    stepReliefs: '3. Reliefs',
    stepReview: '4. Review',
    stepSubmit: '5. Submit',
    eaTitle: 'EA Pre-fill Accepted · Maju Teknologi Sdn Bhd (EMP-001)',
    catFamily: 'Personal & Family Reliefs',
    catFamilyDesc: 'Automatic individual relief plus spouse and qualifying children.',
    catRetirement: 'EPF, Life Insurance & Social Security',
    catLifestyle: 'Lifestyle, Parents Medical & SSPN',
    estHeader: 'Live Browser Preview',
    estTitle: 'Tax Computation',
    estBadge: 'ESTIMATE',
    estRefund: 'Estimated Refund',
    estPayable: 'Estimated Tax Payable',
    estBalanced: 'Settled in Full',
    estRefundSub: 'Credits (PCB) exceed net tax payable',
    estPayableSub: 'Net tax payable exceeds PCB credits',
    estBalancedSub: 'PCB matches net tax payable exactly',
    aggIncome: 'Aggregate Income',
    totReliefs: 'Total Reliefs Allowed',
    chargeableInc: 'Chargeable Income',
    scaleTax: 'Scale Tax (YA 2025)',
    rebateLabel: 'Individual Rebate (CI ≤ RM 35k)',
    pcbPaid: 'PCB Paid (EMP-001)',
    whyNumber: 'Why this number? (Band breakdown)',
    explainBtn: 'Explain my tax',
    continueBtn: 'Continue to Review',
    aiSummaryTitle: 'Gemini Plain-Language Summary',
    aiGrounded: 'Grounded',
    aiDisclaimer:
      "This is an estimate for information only and not tax advice. LHDN's assessment prevails.",
  },
  ms: {
    sandboxBanner:
      'KOTAK PASIR — data sintetik sahaja. Set peraturan YA2025-v1 aktif. Tidak bersambung ke MyTax LHDN.',
    navDashboard: 'Papan Pemuka',
    navSignIn: 'Log Masuk & Akaun',
    navFiling: 'Borang YA 2025',
    navProfile: 'Profil & Pemastautin',
    navIncome: 'Pendapatan & PCB',
    navReview: 'Semakan Borang',
    navSubmit: 'Hantar Borang',
    navEA: 'Pra-isi EA',
    navDocs: 'Dokumen',
    navAlerts: 'Notifikasi',
    languageLabel: 'Bahasa',
    pageTitle: 'Penyata Cukai Pendapatan Individu YA 2025',
    pageSubtitle:
      'Tarikh akhir: 15/05/2026 (e-Filing) · Set peraturan YA2025-v1 · Had pelepasan dan had kumpulan digunakan secara automatik.',
    saveDraft: 'Simpan Draf',
    savedToast: 'Draf disimpan secara tempatan',
    stepProfile: '1. Profil',
    stepIncome: '2. Pendapatan',
    stepReliefs: '3. Pelepasan',
    stepReview: '4. Semakan',
    stepSubmit: '5. Hantar',
    eaTitle: 'Pra-isi EA Diterima · Maju Teknologi Sdn Bhd (EMP-001)',
    catFamily: 'Pelepasan Individu & Keluarga',
    catFamilyDesc: 'Pelepasan individu automatik serta pasangan dan anak yang layak.',
    catRetirement: 'KWSP, Insurans Hayat & Keselamatan Sosial',
    catLifestyle: 'Gaya Hidup, Perubatan Ibu Bapa & SSPN',
    estHeader: 'Pratonton Langsung Pelayar',
    estTitle: 'Pengiraan Cukai',
    estBadge: 'ANGGARAN',
    estRefund: 'Anggaran Bayaran Balik',
    estPayable: 'Anggaran Cukai Perlu Dibayar',
    estBalanced: 'Selesai Sepenuhnya',
    estRefundSub: 'Kredit (PCB) melebihi cukai bersih perlu dibayar',
    estPayableSub: 'Cukai bersih melebihi kredit PCB',
    estBalancedSub: 'PCB sepadan tepat dengan cukai bersih',
    aggIncome: 'Pendapatan Agregat',
    totReliefs: 'Jumlah Pelepasan Dibenarkan',
    chargeableInc: 'Pendapatan Bercukai',
    scaleTax: 'Cukai Skala (YA 2025)',
    rebateLabel: 'Rebat Individu (PB ≤ RM 35k)',
    pcbPaid: 'PCB Dibayar (EMP-001)',
    whyNumber: 'Mengapa angka ini? (Pecahan jalur)',
    explainBtn: 'Terangkan cukai saya',
    continueBtn: 'Teruskan ke Semakan',
    aiSummaryTitle: 'Ringkasan Bahasa Mudah Gemini',
    aiGrounded: 'Berdasarkan Data',
    aiDisclaimer:
      'Ini adalah anggaran untuk maklumat sahaja dan bukan nasihat cukai. Taksiran LHDN adalah muktamad.',
  },
};

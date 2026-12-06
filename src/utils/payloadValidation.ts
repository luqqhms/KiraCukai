import type {
  DocumentReceipt,
  IncomeValues,
  NotificationItem,
  ReliefClaims,
  TaxpayerProfile,
} from '../types/tax';

// Synchronicity constants mirrored verbatim from firebase-blueprint.json & firestore.rules
export const BLUEPRINT_LIMITS = {
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  TIN_REGEX: /^[a-zA-Z0-9-]+$/,
  DATE_REGEX: /^\d{4}-\d{2}-\d{2}$/,
  ID_MAX: 128,
  NAME_MAX: 120,
  TIN_MAX: 32,
  NRIC_MAX: 20,
  EMAIL_MAX: 160,
  EMP_CODE_MAX: 32,
  SUBMISSION_STR_MAX: 64,
  DOC_TITLE_MAX: 160,
  DOC_CAT_LABEL_MAX: 64,
  DOC_VENDOR_MAX: 120,
  DOC_REF_MAX: 64,
  DOC_NOTES_MAX: 300,
  NOTIF_TITLE_MAX: 160,
  NOTIF_BODY_MAX: 500,
  NOTIF_TS_MAX: 40,
  MONEY_MAX: 100000000,
} as const;

const clampString = (val: string, fallback: string, min: number, max: number): string => {
  const trimmed = String(val ?? '').trim().slice(0, max);
  return trimmed.length >= min ? trimmed : fallback;
};

const clampMoney = (val: number): number => {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(BLUEPRINT_LIMITS.MONEY_MAX, Math.round(n * 100) / 100);
};

export const sanitizeId = (val: string, fallback: string): string => {
  const cleaned = String(val ?? '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, BLUEPRINT_LIMITS.ID_MAX);
  return cleaned.length > 0 && BLUEPRINT_LIMITS.ID_REGEX.test(cleaned) ? cleaned : fallback;
};

export function sanitizeProfilePayload(profile: TaxpayerProfile): TaxpayerProfile {
  const days = Math.max(0, Math.min(366, Math.floor(Number(profile.residencyDays) || 0)));
  const residencyStatus = days >= 182 ? 'Resident' : 'Non-Resident';
  const residencyRule = days >= 182 ? 'DAYS_182' : 'NON_RES_FLAT_30';
  const rawTin = clampString(profile.tin, 'IG9000000003', 3, BLUEPRINT_LIMITS.TIN_MAX);
  const safeTin = BLUEPRINT_LIMITS.TIN_REGEX.test(rawTin) ? rawTin : 'IG9000000003';

  return {
    fullName: clampString(profile.fullName, 'Taxpayer', 1, BLUEPRINT_LIMITS.NAME_MAX),
    roleLabel: 'TAXPAYER',
    tin: safeTin,
    nricMasked: clampString(profile.nricMasked, '******-**-0000', 4, BLUEPRINT_LIMITS.NRIC_MAX),
    residencyDays: days,
    residencyStatus,
    residencyRule,
    maritalStatus: profile.maritalStatus,
    email: clampString(profile.email, 'user@example.my', 3, BLUEPRINT_LIMITS.EMAIL_MAX),
    authorisedAgent: clampString(
      profile.authorisedAgent,
      'Grace Wong (Authorised)',
      1,
      BLUEPRINT_LIMITS.NAME_MAX
    ),
    employerName: clampString(
      profile.employerName,
      'Maju Teknologi Sdn Bhd',
      1,
      BLUEPRINT_LIMITS.NAME_MAX
    ),
    employerCode: sanitizeId(profile.employerCode, 'EMP-001').slice(0, BLUEPRINT_LIMITS.EMP_CODE_MAX),
  };
}

export function sanitizeIncomePayload(income: IncomeValues): IncomeValues {
  return {
    employmentRM: clampMoney(income.employmentRM),
    bonusAllowanceRM: clampMoney(income.bonusAllowanceRM),
    otherIncomeRM: clampMoney(income.otherIncomeRM),
    pcbPaidRM: clampMoney(income.pcbPaidRM),
    eaPrefillApplied: Boolean(income.eaPrefillApplied),
  };
}

export function sanitizeReliefsPayload(reliefs: ReliefClaims): ReliefClaims {
  return {
    spouseRM: clampMoney(reliefs.spouseRM),
    childCount: Math.max(0, Math.min(15, Math.floor(Number(reliefs.childCount) || 0))),
    epfRM: clampMoney(reliefs.epfRM),
    lifeInsRM: clampMoney(reliefs.lifeInsRM),
    eduMedInsRM: clampMoney(reliefs.eduMedInsRM),
    socsoEisRM: clampMoney(reliefs.socsoEisRM),
    lifestyleRM: clampMoney(reliefs.lifestyleRM),
    sportsRM: clampMoney(reliefs.sportsRM),
    parentMedicalRM: clampMoney(reliefs.parentMedicalRM),
    sspnRM: clampMoney(reliefs.sspnRM),
  };
}

export function sanitizeDocumentPayload(docItem: DocumentReceipt): DocumentReceipt {
  const safeDate = BLUEPRINT_LIMITS.DATE_REGEX.test(docItem.date) ? docItem.date : '2025-12-28';
  return {
    id: sanitizeId(docItem.id, `doc-${Date.now()}`),
    title: clampString(docItem.title, 'Supporting Receipt', 1, BLUEPRINT_LIMITS.DOC_TITLE_MAX),
    categoryCode: docItem.categoryCode,
    categoryLabel: clampString(
      docItem.categoryLabel,
      'Supporting Receipt',
      1,
      BLUEPRINT_LIMITS.DOC_CAT_LABEL_MAX
    ),
    vendor: clampString(docItem.vendor, 'Merchant', 1, BLUEPRINT_LIMITS.DOC_VENDOR_MAX),
    date: safeDate,
    amountRM: clampMoney(docItem.amountRM),
    status: docItem.status === 'Pending Review' ? 'Pending Review' : 'Verified',
    referenceNo: clampString(docItem.referenceNo, 'RCP-000000', 1, BLUEPRINT_LIMITS.DOC_REF_MAX),
    notes: clampString(docItem.notes, '', 0, BLUEPRINT_LIMITS.DOC_NOTES_MAX),
  };
}

export function sanitizeNotificationPayload(item: NotificationItem): NotificationItem {
  return {
    id: sanitizeId(item.id, `notif-${Date.now()}`),
    titleEn: clampString(item.titleEn, 'Notification', 1, BLUEPRINT_LIMITS.NOTIF_TITLE_MAX),
    titleMs: clampString(item.titleMs, 'Notifikasi', 1, BLUEPRINT_LIMITS.NOTIF_TITLE_MAX),
    bodyEn: clampString(item.bodyEn, 'Update', 1, BLUEPRINT_LIMITS.NOTIF_BODY_MAX),
    bodyMs: clampString(item.bodyMs, 'Kemas kini', 1, BLUEPRINT_LIMITS.NOTIF_BODY_MAX),
    timestamp: clampString(item.timestamp, '2026-03-01 00:00 MYT', 1, BLUEPRINT_LIMITS.NOTIF_TS_MAX),
    type: item.type,
    read: Boolean(item.read),
    targetRoute: item.targetRoute,
  };
}

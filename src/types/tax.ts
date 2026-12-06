export type Language = 'en' | 'ms';

export type SidebarRoute =
  | 'dashboard'
  | 'sign-in'
  | 'profile'
  | 'income'
  | 'filing'
  | 'review'
  | 'submit'
  | 'ea-prefill'
  | 'documents'
  | 'notifications';

export type FilingStep = 1 | 2 | 3 | 4 | 5;

export type FilingStatus = 'DRAFT ESTIMATE' | 'SUBMITTED (SANDBOX)';

export interface TaxpayerProfile {
  fullName: string;
  roleLabel: string;
  tin: string;
  nricMasked: string;
  residencyDays: number;
  residencyStatus: 'Resident' | 'Non-Resident';
  residencyRule: string;
  maritalStatus: 'Married (Spouse No Income)' | 'Married (Joint/Separate)' | 'Single';
  email: string;
  authorisedAgent: string;
  employerName: string;
  employerCode: string;
}

export interface IncomeValues {
  employmentRM: number;
  bonusAllowanceRM: number;
  otherIncomeRM: number;
  pcbPaidRM: number;
  eaPrefillApplied: boolean;
}

export interface ReliefClaims {
  spouseRM: number;
  childCount: number;
  epfRM: number;
  lifeInsRM: number;
  eduMedInsRM: number;
  socsoEisRM: number;
  lifestyleRM: number;
  sportsRM: number;
  parentMedicalRM: number;
  sspnRM: number;
}

export interface FilingSubmission {
  status: FilingStatus;
  submittedAt: string | null;
  acknowledgementId: string | null;
  declaredAccurate: boolean;
}

export interface TaxBandBreakdown {
  label: string;
  rateBp: number;
  sliceSen: number;
  taxSen: number;
}

export interface TaxComputationResult {
  incomeSen: number;
  employmentTotalSen: number;
  otherIncomeSen: number;
  pcbSen: number;
  selfAllowedSen: number;
  spouseClaimSen: number;
  spouseAllowedSen: number;
  childQty: number;
  childAllowedSen: number;
  epfClaimSen: number;
  epfAllowedSen: number;
  lifeClaimSen: number;
  lifeAllowedSen: number;
  epfLifeGroupUsedSen: number;
  eduMedClaimSen: number;
  eduMedAllowedSen: number;
  socsoClaimSen: number;
  socsoAllowedSen: number;
  lifestyleClaimSen: number;
  lifestyleAllowedSen: number;
  sportsClaimSen: number;
  sportsAllowedSen: number;
  parentClaimSen: number;
  parentAllowedSen: number;
  sspnClaimSen: number;
  sspnAllowedSen: number;
  familySubtotalSen: number;
  retirementSubtotalSen: number;
  lifestyleSubtotalSen: number;
  totalReliefsSen: number;
  chargeableIncomeSen: number;
  scaleTaxSen: number;
  rebateSen: number;
  netTaxSen: number;
  balanceSen: number;
  bands: TaxBandBreakdown[];
}

export interface DocumentReceipt {
  id: string;
  title: string;
  categoryCode: 'PARENT_MEDICAL' | 'LIFESTYLE' | 'LIFESTYLE_SPORTS' | 'SSPN' | 'EDU_MED_INS' | 'EA_FORM';
  categoryLabel: string;
  vendor: string;
  date: string;
  amountRM: number;
  status: 'Verified' | 'Pending Review';
  referenceNo: string;
  notes: string;
}

export interface NotificationItem {
  id: string;
  titleEn: string;
  titleMs: string;
  bodyEn: string;
  bodyMs: string;
  timestamp: string;
  type: 'info' | 'warning' | 'success';
  read: boolean;
  targetRoute: SidebarRoute;
}

export interface AppState {
  lang: Language;
  route: SidebarRoute;
  step: FilingStep;
  profile: TaxpayerProfile;
  income: IncomeValues;
  reliefs: ReliefClaims;
  submission: FilingSubmission;
  documents: DocumentReceipt[];
  notifications: NotificationItem[];
  lastSavedAt: string | null;
}

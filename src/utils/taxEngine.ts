import type {
  IncomeValues,
  Language,
  ReliefClaims,
  TaxBandBreakdown,
  TaxComputationResult,
  TaxpayerProfile,
} from '../types/tax';

export const BANDS_YA2025: Array<{ upTo: number | null; rateBp: number; label: string }> = [
  { upTo: 500000, rateBp: 0, label: '0 – 5,000' },
  { upTo: 2000000, rateBp: 100, label: '5,001 – 20,000' },
  { upTo: 3500000, rateBp: 300, label: '20,001 – 35,000' },
  { upTo: 5000000, rateBp: 600, label: '35,001 – 50,000' },
  { upTo: 7000000, rateBp: 1100, label: '50,001 – 70,000' },
  { upTo: 10000000, rateBp: 1900, label: '70,001 – 100,000' },
  { upTo: 40000000, rateBp: 2500, label: '100,001 – 400,000' },
  { upTo: 60000000, rateBp: 2600, label: '400,001 – 600,000' },
  { upTo: 200000000, rateBp: 2800, label: '600,001 – 2,000,000' },
  { upTo: null, rateBp: 3000, label: 'Above 2,000,000' },
];

export const RELIEF_CAPS_SEN = {
  SELF: 900000,
  SPOUSE: 400000,
  CHILD_U18_UNIT: 200000,
  EPF: 400000,
  LIFE_INS: 300000,
  EPF_LIFE_GROUP: 700000,
  EDU_MED_INS: 400000,
  SOCSO_EIS: 35000,
  LIFESTYLE: 250000,
  LIFESTYLE_SPORTS: 100000,
  PARENT_MEDICAL: 800000,
  SSPN: 800000,
} as const;

export const toSen = (rm: number): number => Math.max(0, Math.round((Number(rm) || 0) * 100));

export const fmtRM = (sen: number): string => {
  const neg = sen < 0;
  const abs = Math.abs(sen);
  const str = (abs / 100).toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${neg ? '−RM ' : 'RM '}${str}`;
};

export function computeTax(
  income: IncomeValues,
  reliefs: ReliefClaims,
  profile: TaxpayerProfile
): TaxComputationResult {
  const employmentTotalSen = toSen(income.employmentRM) + toSen(income.bonusAllowanceRM);
  const otherIncomeSen = toSen(income.otherIncomeRM);
  const incomeSen = employmentTotalSen + otherIncomeSen;
  const pcbSen = toSen(income.pcbPaidRM);

  const isResident = profile.residencyDays >= 182 && profile.residencyStatus === 'Resident';

  const selfAllowedSen = isResident ? RELIEF_CAPS_SEN.SELF : 0;
  const spouseClaimSen = toSen(reliefs.spouseRM);
  const spouseAllowedSen = isResident ? Math.min(spouseClaimSen, RELIEF_CAPS_SEN.SPOUSE) : 0;
  const childQty = Math.max(0, Math.min(15, Math.floor(Number(reliefs.childCount) || 0)));
  const childAllowedSen = isResident ? childQty * RELIEF_CAPS_SEN.CHILD_U18_UNIT : 0;

  const epfClaimSen = toSen(reliefs.epfRM);
  const epfAllowedSen = isResident ? Math.min(epfClaimSen, RELIEF_CAPS_SEN.EPF) : 0;

  const lifeClaimSen = toSen(reliefs.lifeInsRM);
  const lifeAllowedSen = isResident
    ? Math.min(
        lifeClaimSen,
        RELIEF_CAPS_SEN.LIFE_INS,
        Math.max(0, RELIEF_CAPS_SEN.EPF_LIFE_GROUP - epfAllowedSen)
      )
    : 0;
  const epfLifeGroupUsedSen = epfAllowedSen + lifeAllowedSen;

  const eduMedClaimSen = toSen(reliefs.eduMedInsRM);
  const eduMedAllowedSen = isResident ? Math.min(eduMedClaimSen, RELIEF_CAPS_SEN.EDU_MED_INS) : 0;

  const socsoClaimSen = toSen(reliefs.socsoEisRM);
  const socsoAllowedSen = isResident ? Math.min(socsoClaimSen, RELIEF_CAPS_SEN.SOCSO_EIS) : 0;

  const lifestyleClaimSen = toSen(reliefs.lifestyleRM);
  const lifestyleAllowedSen = isResident ? Math.min(lifestyleClaimSen, RELIEF_CAPS_SEN.LIFESTYLE) : 0;

  const sportsClaimSen = toSen(reliefs.sportsRM);
  const sportsAllowedSen = isResident ? Math.min(sportsClaimSen, RELIEF_CAPS_SEN.LIFESTYLE_SPORTS) : 0;

  const parentClaimSen = toSen(reliefs.parentMedicalRM);
  const parentAllowedSen = isResident ? Math.min(parentClaimSen, RELIEF_CAPS_SEN.PARENT_MEDICAL) : 0;

  const sspnClaimSen = toSen(reliefs.sspnRM);
  const sspnAllowedSen = isResident ? Math.min(sspnClaimSen, RELIEF_CAPS_SEN.SSPN) : 0;

  const familySubtotalSen = selfAllowedSen + spouseAllowedSen + childAllowedSen;
  const retirementSubtotalSen =
    epfAllowedSen + lifeAllowedSen + eduMedAllowedSen + socsoAllowedSen;
  const lifestyleSubtotalSen =
    lifestyleAllowedSen + sportsAllowedSen + parentAllowedSen + sspnAllowedSen;

  const totalReliefsSen = familySubtotalSen + retirementSubtotalSen + lifestyleSubtotalSen;
  const chargeableIncomeSen = Math.max(0, incomeSen - totalReliefsSen);

  const bands: TaxBandBreakdown[] = [];
  let scaleTaxSen = 0;

  if (isResident) {
    let lower = 0;
    for (const b of BANDS_YA2025) {
      const upper = b.upTo ?? Number.POSITIVE_INFINITY;
      const sliceSen = Math.max(0, Math.min(chargeableIncomeSen, upper) - lower);
      const taxSen = Math.floor((sliceSen * b.rateBp) / 10000 + 0.5);
      scaleTaxSen += taxSen;
      bands.push({
        label: b.label,
        rateBp: b.rateBp,
        sliceSen,
        taxSen,
      });
      if (chargeableIncomeSen <= upper) break;
      lower = upper;
    }
  } else {
    // Non-resident flat 30% rate
    scaleTaxSen = Math.floor((chargeableIncomeSen * 3000) / 10000 + 0.5);
    bands.push({
      label: 'Non-Resident Flat Rate',
      rateBp: 3000,
      sliceSen: chargeableIncomeSen,
      taxSen: scaleTaxSen,
    });
  }

  const rebateSen = isResident && chargeableIncomeSen <= 3500000 && scaleTaxSen > 0
    ? Math.min(scaleTaxSen, 40000)
    : 0;
  const netTaxSen = Math.max(0, scaleTaxSen - rebateSen);
  const balanceSen = netTaxSen - pcbSen;

  return {
    incomeSen,
    employmentTotalSen,
    otherIncomeSen,
    pcbSen,
    selfAllowedSen,
    spouseClaimSen,
    spouseAllowedSen,
    childQty,
    childAllowedSen,
    epfClaimSen,
    epfAllowedSen,
    lifeClaimSen,
    lifeAllowedSen,
    epfLifeGroupUsedSen,
    eduMedClaimSen,
    eduMedAllowedSen,
    socsoClaimSen,
    socsoAllowedSen,
    lifestyleClaimSen,
    lifestyleAllowedSen,
    sportsClaimSen,
    sportsAllowedSen,
    parentClaimSen,
    parentAllowedSen,
    sspnClaimSen,
    sspnAllowedSen,
    familySubtotalSen,
    retirementSubtotalSen,
    lifestyleSubtotalSen,
    totalReliefsSen,
    chargeableIncomeSen,
    scaleTaxSen,
    rebateSen,
    netTaxSen,
    balanceSen,
    bands,
  };
}

export function buildGroundedExplanation(comp: TaxComputationResult, lang: Language): string {
  const cappedItems: string[] = [];
  if (comp.epfClaimSen > comp.epfAllowedSen) {
    cappedItems.push(
      lang === 'ms'
        ? `KWSP dihadkan pada ${fmtRM(comp.epfAllowedSen)}`
        : `EPF was capped at ${fmtRM(comp.epfAllowedSen)}`
    );
  }
  if (comp.socsoClaimSen > comp.socsoAllowedSen) {
    cappedItems.push(
      lang === 'ms'
        ? `PERKESO/SIP dihadkan pada ${fmtRM(comp.socsoAllowedSen)}`
        : `SOCSO/EIS at ${fmtRM(comp.socsoAllowedSen)}`
    );
  }
  if (comp.spouseClaimSen > comp.spouseAllowedSen) {
    cappedItems.push(
      lang === 'ms'
        ? `pasangan dihadkan pada ${fmtRM(comp.spouseAllowedSen)}`
        : `spouse relief at ${fmtRM(comp.spouseAllowedSen)}`
    );
  }
  if (comp.lifeClaimSen > comp.lifeAllowedSen) {
    cappedItems.push(
      lang === 'ms'
        ? `insurans hayat dihadkan pada ${fmtRM(comp.lifeAllowedSen)}`
        : `life insurance at ${fmtRM(comp.lifeAllowedSen)}`
    );
  }
  if (comp.eduMedClaimSen > comp.eduMedAllowedSen) {
    cappedItems.push(
      lang === 'ms'
        ? `insurans pendidikan/perubatan pada ${fmtRM(comp.eduMedAllowedSen)}`
        : `education & medical insurance at ${fmtRM(comp.eduMedAllowedSen)}`
    );
  }
  if (comp.lifestyleClaimSen > comp.lifestyleAllowedSen) {
    cappedItems.push(
      lang === 'ms'
        ? `gaya hidup pada ${fmtRM(comp.lifestyleAllowedSen)}`
        : `lifestyle at ${fmtRM(comp.lifestyleAllowedSen)}`
    );
  }
  if (comp.sportsClaimSen > comp.sportsAllowedSen) {
    cappedItems.push(
      lang === 'ms'
        ? `sukan pada ${fmtRM(comp.sportsAllowedSen)}`
        : `sports equipment at ${fmtRM(comp.sportsAllowedSen)}`
    );
  }
  if (comp.parentClaimSen > comp.parentAllowedSen) {
    cappedItems.push(
      lang === 'ms'
        ? `perubatan ibu bapa pada ${fmtRM(comp.parentAllowedSen)}`
        : `parent medical at ${fmtRM(comp.parentAllowedSen)}`
    );
  }
  if (comp.sspnClaimSen > comp.sspnAllowedSen) {
    cappedItems.push(
      lang === 'ms'
        ? `SSPN pada ${fmtRM(comp.sspnAllowedSen)}`
        : `SSPN at ${fmtRM(comp.sspnAllowedSen)}`
    );
  }

  const isRefund = comp.balanceSen < 0;
  const absBalance = fmtRM(Math.abs(comp.balanceSen));

  if (lang === 'ms') {
    const lead = isRefund
      ? `Berdasarkan anggaran YA 2025 anda, anda mempunyai anggaran bayaran balik sebanyak ${absBalance}.`
      : comp.balanceSen === 0
        ? `Berdasarkan anggaran YA 2025 anda, baki cukai anda ialah RM 0.00 (seimbang sepenuhnya dengan PCB).`
        : `Berdasarkan anggaran YA 2025 anda, anda mempunyai anggaran cukai perlu dibayar sebanyak ${absBalance}.`;

    const middle = `Daripada jumlah pendapatan ${fmtRM(comp.incomeSen)}, pelepasan dibenarkan sebanyak ${fmtRM(comp.totalReliefsSen)} meninggalkan pendapatan bercukai ${fmtRM(comp.chargeableIncomeSen)}. Cukai skala ialah ${fmtRM(comp.netTaxSen)}, berbanding ${fmtRM(comp.pcbSen)} PCB yang telah dipotong.`;
    const capNote = cappedItems.length > 0 ? ` Nota: ${cappedItems.join(' dan ')}.` : '';
    return `${lead} ${middle}${capNote}`;
  }

  const lead = isRefund
    ? `Based on your YA 2025 estimate, you have an estimated refund of ${absBalance}.`
    : comp.balanceSen === 0
      ? `Based on your YA 2025 estimate, your net balance is RM 0.00 (fully settled by PCB).`
      : `Based on your YA 2025 estimate, you have an estimated tax payable of ${absBalance}.`;

  const middle = `From your ${fmtRM(comp.incomeSen)} aggregate income, ${fmtRM(comp.totalReliefsSen)} in allowed reliefs leaves ${fmtRM(comp.chargeableIncomeSen)} in chargeable income. Your net tax is ${fmtRM(comp.netTaxSen)}, compared against ${fmtRM(comp.pcbSen)} in PCB already deducted.`;
  const capNote = cappedItems.length > 0 ? ` Note: ${cappedItems.join(' and ')}.` : '';
  return `${lead} ${middle}${capNote}`;
}

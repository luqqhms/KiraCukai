import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { INITIAL_STATE } from '../data/initialData';
import { db } from '../firebase';
import type {
  DocumentReceipt,
  FilingStatus,
  FilingStep,
  IncomeValues,
  Language,
  NotificationItem,
  ReliefClaims,
  TaxpayerProfile,
} from '../types/tax';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrors';
import {
  BLUEPRINT_LIMITS,
  sanitizeDocumentPayload,
  sanitizeId,
  sanitizeIncomePayload,
  sanitizeNotificationPayload,
  sanitizeProfilePayload,
  sanitizeReliefsPayload,
} from '../utils/payloadValidation';

export interface LoadedUserWorkspace {
  lang: Language;
  activeFilingId: string;
  profile: TaxpayerProfile;
  step: FilingStep;
  income: IncomeValues;
  reliefs: ReliefClaims;
  status: FilingStatus;
  declaredAccurate: boolean;
  submittedAt: string | null;
  acknowledgementId: string | null;
  documents: DocumentReceipt[];
  notifications: NotificationItem[];
}

const DEFAULT_FILING_ID = 'ya2025';

export async function bootstrapAndLoadUserWorkspace(user: User): Promise<LoadedUserWorkspace> {
  const uid = sanitizeId(user.uid, user.uid);
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  let activeFilingId = DEFAULT_FILING_ID;
  let lang: Language = 'en';

  try {
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      // Step 1: Create root user doc first so hasParentUser(userId) passes for subcollections
      await setDoc(userRef, {
        ownerId: uid,
        lang: 'en',
        activeFilingId: DEFAULT_FILING_ID,
        seeded: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Step 2: Seed initial profile, filing, <= 4 documents, and 3 notifications in one batch (<= 10 docs)
      const batch = writeBatch(db);

      const seededProfile = sanitizeProfilePayload({
        ...INITIAL_STATE.profile,
        fullName: user.displayName?.trim() || INITIAL_STATE.profile.fullName,
        email: user.email?.trim() || INITIAL_STATE.profile.email,
      });

      batch.set(doc(db, 'users', uid, 'private', 'profile'), {
        ownerId: uid,
        ...seededProfile,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(doc(db, 'users', uid, 'filings', DEFAULT_FILING_ID), {
        ownerId: uid,
        taxYear: 2025,
        step: 3,
        income: sanitizeIncomePayload(INITIAL_STATE.income),
        reliefs: sanitizeReliefsPayload(INITIAL_STATE.reliefs),
        status: 'DRAFT ESTIMATE',
        declaredAccurate: false,
        submittedAt: '',
        acknowledgementId: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      for (const rawDoc of INITIAL_STATE.documents.slice(0, 4)) {
        const cleanDoc = sanitizeDocumentPayload(rawDoc);
        batch.set(doc(db, 'users', uid, 'documents', cleanDoc.id), {
          ownerId: uid,
          title: cleanDoc.title,
          categoryCode: cleanDoc.categoryCode,
          categoryLabel: cleanDoc.categoryLabel,
          vendor: cleanDoc.vendor,
          date: cleanDoc.date,
          amountRM: cleanDoc.amountRM,
          status: cleanDoc.status,
          referenceNo: cleanDoc.referenceNo,
          notes: cleanDoc.notes,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const rawNotif of INITIAL_STATE.notifications) {
        const cleanNotif = sanitizeNotificationPayload(rawNotif);
        batch.set(doc(db, 'users', uid, 'notifications', cleanNotif.id), {
          ownerId: uid,
          titleEn: cleanNotif.titleEn,
          titleMs: cleanNotif.titleMs,
          bodyEn: cleanNotif.bodyEn,
          bodyMs: cleanNotif.bodyMs,
          timestamp: cleanNotif.timestamp,
          type: cleanNotif.type,
          read: cleanNotif.read,
          targetRoute: cleanNotif.targetRoute,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
    } else {
      const userData = userSnap.data();
      lang = userData.lang === 'ms' ? 'ms' : 'en';
      activeFilingId = sanitizeId(String(userData.activeFilingId || DEFAULT_FILING_ID), DEFAULT_FILING_ID);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  // Load profile
  let profile = INITIAL_STATE.profile;
  const profilePath = `users/${uid}/private/profile`;
  try {
    const profSnap = await getDoc(doc(db, 'users', uid, 'private', 'profile'));
    if (profSnap.exists()) {
      const d = profSnap.data();
      profile = sanitizeProfilePayload({
        fullName: d.fullName,
        roleLabel: 'TAXPAYER',
        tin: d.tin,
        nricMasked: d.nricMasked,
        residencyDays: d.residencyDays,
        residencyStatus: d.residencyStatus,
        residencyRule: d.residencyRule,
        maritalStatus: d.maritalStatus,
        email: d.email,
        authorisedAgent: d.authorisedAgent,
        employerName: d.employerName,
        employerCode: d.employerCode,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  // Load active filing
  let step: FilingStep = 3;
  let income = INITIAL_STATE.income;
  let reliefs = INITIAL_STATE.reliefs;
  let status: FilingStatus = 'DRAFT ESTIMATE';
  let declaredAccurate = false;
  let submittedAt: string | null = null;
  let acknowledgementId: string | null = null;

  const filingPath = `users/${uid}/filings/${activeFilingId}`;
  try {
    const filingSnap = await getDoc(doc(db, 'users', uid, 'filings', activeFilingId));
    if (filingSnap.exists()) {
      const f = filingSnap.data();
      step = ([1, 2, 3, 4, 5].includes(f.step) ? f.step : 3) as FilingStep;
      income = sanitizeIncomePayload(f.income || INITIAL_STATE.income);
      reliefs = sanitizeReliefsPayload(f.reliefs || INITIAL_STATE.reliefs);
      status = f.status === 'SUBMITTED (SANDBOX)' ? 'SUBMITTED (SANDBOX)' : 'DRAFT ESTIMATE';
      declaredAccurate = Boolean(f.declaredAccurate);
      submittedAt = f.submittedAt ? String(f.submittedAt) : null;
      acknowledgementId = f.acknowledgementId ? String(f.acknowledgementId) : null;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, filingPath);
  }

  // Load documents (bounded query)
  const documents: DocumentReceipt[] = [];
  const docsPath = `users/${uid}/documents`;
  try {
    const docsQuery = query(
      collection(db, 'users', uid, 'documents'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const docsSnap = await getDocs(docsQuery);
    docsSnap.forEach((docSnap) => {
      const d = docSnap.data();
      documents.push(
        sanitizeDocumentPayload({
          id: docSnap.id,
          title: d.title,
          categoryCode: d.categoryCode,
          categoryLabel: d.categoryLabel,
          vendor: d.vendor,
          date: d.date,
          amountRM: d.amountRM,
          status: d.status,
          referenceNo: d.referenceNo,
          notes: d.notes || '',
        })
      );
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, docsPath);
  }

  // Load notifications (bounded query)
  const notifications: NotificationItem[] = [];
  const notifsPath = `users/${uid}/notifications`;
  try {
    const notifsQuery = query(
      collection(db, 'users', uid, 'notifications'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const notifsSnap = await getDocs(notifsQuery);
    notifsSnap.forEach((nSnap) => {
      const n = nSnap.data();
      notifications.push(
        sanitizeNotificationPayload({
          id: nSnap.id,
          titleEn: n.titleEn,
          titleMs: n.titleMs,
          bodyEn: n.bodyEn,
          bodyMs: n.bodyMs,
          timestamp: n.timestamp,
          type: n.type,
          read: Boolean(n.read),
          targetRoute: n.targetRoute,
        })
      );
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, notifsPath);
  }

  return {
    lang,
    activeFilingId,
    profile,
    step,
    income,
    reliefs,
    status,
    declaredAccurate,
    submittedAt,
    acknowledgementId,
    documents,
    notifications,
  };
}

export async function saveLanguagePref(uid: string, lang: Language): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      lang: lang === 'ms' ? 'ms' : 'en',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveProfileDoc(uid: string, profile: TaxpayerProfile): Promise<void> {
  const path = `users/${uid}/private/profile`;
  const clean = sanitizeProfilePayload(profile);
  try {
    await updateDoc(doc(db, 'users', uid, 'private', 'profile'), {
      fullName: clean.fullName,
      tin: clean.tin,
      nricMasked: clean.nricMasked,
      residencyDays: clean.residencyDays,
      residencyStatus: clean.residencyStatus,
      residencyRule: clean.residencyRule,
      maritalStatus: clean.maritalStatus,
      email: clean.email,
      authorisedAgent: clean.authorisedAgent,
      employerName: clean.employerName,
      employerCode: clean.employerCode,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveFilingDraftDoc(
  uid: string,
  filingId: string,
  payload: {
    step: FilingStep;
    income: IncomeValues;
    reliefs: ReliefClaims;
    declaredAccurate: boolean;
  }
): Promise<void> {
  const safeFilingId = sanitizeId(filingId, DEFAULT_FILING_ID);
  const path = `users/${uid}/filings/${safeFilingId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'filings', safeFilingId), {
      step: Math.max(1, Math.min(5, Math.floor(payload.step))),
      income: sanitizeIncomePayload(payload.income),
      reliefs: sanitizeReliefsPayload(payload.reliefs),
      declaredAccurate: Boolean(payload.declaredAccurate),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitFilingDoc(
  uid: string,
  filingId: string,
  payload: {
    step: FilingStep;
    income: IncomeValues;
    reliefs: ReliefClaims;
    submittedAt: string;
    acknowledgementId: string;
  }
): Promise<void> {
  const safeFilingId = sanitizeId(filingId, DEFAULT_FILING_ID);
  const path = `users/${uid}/filings/${safeFilingId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'filings', safeFilingId), {
      step: 5,
      income: sanitizeIncomePayload(payload.income),
      reliefs: sanitizeReliefsPayload(payload.reliefs),
      status: 'SUBMITTED (SANDBOX)',
      declaredAccurate: true,
      submittedAt: payload.submittedAt.slice(0, BLUEPRINT_LIMITS.SUBMISSION_STR_MAX),
      acknowledgementId: payload.acknowledgementId.slice(0, BLUEPRINT_LIMITS.SUBMISSION_STR_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createNewRevisionFiling(
  uid: string,
  income: IncomeValues,
  reliefs: ReliefClaims
): Promise<string> {
  const newId = sanitizeId(`ya2025_${Date.now()}`, DEFAULT_FILING_ID);
  const filingPath = `users/${uid}/filings/${newId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'filings', newId), {
      ownerId: uid,
      taxYear: 2025,
      step: 3,
      income: sanitizeIncomePayload(income),
      reliefs: sanitizeReliefsPayload(reliefs),
      status: 'DRAFT ESTIMATE',
      declaredAccurate: false,
      submittedAt: '',
      acknowledgementId: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'users', uid), {
      activeFilingId: newId,
      updatedAt: serverTimestamp(),
    });
    return newId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, filingPath);
  }
}

export async function createDocumentReceipt(
  uid: string,
  docItem: DocumentReceipt
): Promise<DocumentReceipt> {
  const clean = sanitizeDocumentPayload(docItem);
  const path = `users/${uid}/documents/${clean.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'documents', clean.id), {
      ownerId: uid,
      title: clean.title,
      categoryCode: clean.categoryCode,
      categoryLabel: clean.categoryLabel,
      vendor: clean.vendor,
      date: clean.date,
      amountRM: clean.amountRM,
      status: clean.status,
      referenceNo: clean.referenceNo,
      notes: clean.notes,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeDocumentReceipt(uid: string, docId: string): Promise<void> {
  const safeId = sanitizeId(docId, docId);
  const path = `users/${uid}/documents/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'documents', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function setNotificationReadState(
  uid: string,
  notifId: string,
  read: boolean
): Promise<void> {
  const safeId = sanitizeId(notifId, notifId);
  const path = `users/${uid}/notifications/${safeId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'notifications', safeId), {
      read: Boolean(read),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markAllNotificationsReadDoc(
  uid: string,
  notifIds: string[]
): Promise<void> {
  const path = `users/${uid}/notifications`;
  try {
    const batch = writeBatch(db);
    for (const id of notifIds) {
      const safeId = sanitizeId(id, id);
      batch.update(doc(db, 'users', uid, 'notifications', safeId), {
        read: true,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

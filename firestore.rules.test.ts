/**
 * Dirty Dozen Security Rule Verification Matrix for KiraCukai Firestore Rules.
 * Maps each adversarial payload to the exact Firestore rule invariant that denies it.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
  enforcedByRule: string;
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated PII read',
    operation: 'get',
    path: '/users/uid_alice/private/profile',
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isVerifiedUser() requires request.auth != null',
  },
  {
    id: 2,
    name: 'Cross-tenant PII read',
    operation: 'get',
    path: '/users/uid_alice/private/profile',
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isOwner(userId) checks request.auth.uid == userId',
  },
  {
    id: 3,
    name: 'Unverified email write',
    operation: 'create',
    path: '/users/uid_alice',
    payload: { ownerId: 'uid_alice', lang: 'en', activeFilingId: 'ya2025', seeded: false },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isVerifiedUser() requires request.auth.token.email_verified == true',
  },
  {
    id: 4,
    name: 'Identity spoofing on create',
    operation: 'create',
    path: '/users/uid_alice/filings/ya2025',
    payload: { ownerId: 'uid_bob', taxYear: 2025 },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidTaxFiling enforces data.ownerId == request.auth.uid',
  },
  {
    id: 5,
    name: 'Shadow / Ghost field injection',
    operation: 'create',
    path: '/users/uid_alice/documents/doc_1',
    payload: { ownerId: 'uid_alice', isAdmin: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidDocumentReceipt enforces data.keys().hasOnly([...])',
  },
  {
    id: 6,
    name: 'Path variable ID poisoning',
    operation: 'create',
    path: '/users/uid_alice/documents/bad..id!with$chars',
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidId(docId) enforces ^[a-zA-Z0-9_\\-]+$ and size <= 128',
  },
  {
    id: 7,
    name: 'Orphaned subcollection write',
    operation: 'create',
    path: '/users/uid_alice/filings/ya2025',
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'hasParentUser(userId) enforces exists(/databases/$(database)/documents/users/$(userId))',
  },
  {
    id: 8,
    name: 'Client timestamp forgery',
    operation: 'create',
    path: '/users/uid_alice',
    payload: { ownerId: 'uid_alice', createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().createdAt == request.time && incoming().updatedAt == request.time',
  },
  {
    id: 9,
    name: 'Immutable field mutation on update',
    operation: 'update',
    path: '/users/uid_alice/filings/ya2025',
    payload: { ownerId: 'uid_bob' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().ownerId == existing().ownerId && incoming().createdAt == existing().createdAt',
  },
  {
    id: 10,
    name: 'Terminal state bypass after submission',
    operation: 'update',
    path: '/users/uid_alice/filings/ya2025',
    payload: { status: 'DRAFT ESTIMATE' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: "existing().status != 'SUBMITTED (SANDBOX)'",
  },
  {
    id: 11,
    name: 'Value poisoning with negative numbers or wrong types',
    operation: 'update',
    path: '/users/uid_alice/filings/ya2025',
    payload: { reliefs: { epfRM: -500 } },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidReliefsMap enforces numeric >= 0 and <= 100000000',
  },
  {
    id: 12,
    name: 'Cross-tenant list scraping on documents',
    operation: 'list',
    path: '/users/uid_alice/documents',
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'allow list requires isOwner(userId) && resource.data.ownerId == request.auth.uid',
  },
];

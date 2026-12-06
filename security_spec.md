# KiraCukai Firestore Security Specification

## Phase 0: Data Invariants

1. **Zero-Trust Ownership**: Every collection and document under `/users/{userId}` belongs strictly to the authenticated, email-verified user whose `request.auth.uid == userId` and `data.ownerId == request.auth.uid`.
2. **PII Isolation**: Sensitive taxpayer PII (`tin`, `nricMasked`, `email`, `fullName`) is isolated in `/users/{userId}/private/profile` and is never readable by any other user or via collection list queries.
3. **Master Gate**: Subcollections (`private/profile`, `filings`, `documents`, `notifications`) require the parent `/users/{userId}` document to exist on creation (`exists(/databases/$(database)/documents/users/$(userId))`).
4. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` can never be changed after creation (`createdAt == request.time` on create; `updatedAt == request.time` on create and update).
5. **Terminal State Locking**: A `TaxFilingDoc` with `status == 'SUBMITTED (SANDBOX)'` is permanently locked against updates or deletions.
6. **Strict Schema & Bounds**: Every write validates exact key allowlists (`hasAll` + `hasOnly`), regex IDs (`^[a-zA-Z0-9_\\-]+$`), string length limits, and numeric bounds.

## The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Unauthenticated Read**: `GET /users/uid_alice/private/profile` with `auth: null`.
2. **Cross-Tenant PII Read**: `GET /users/uid_alice/private/profile` authenticated as `uid_bob`.
3. **Unverified Email Write**: `CREATE /users/uid_alice` with `auth.token.email_verified: false`.
4. **Identity Spoofing on Create**: `CREATE /users/uid_alice/filings/ya2025` with `ownerId: "uid_bob"` while authenticated as `uid_alice`.
5. **Shadow / Ghost Field Injection**: `CREATE /users/uid_alice/documents/doc1` including an extra field `isAdmin: true` or `verifiedByLhdn: true`.
6. **Path Variable ID Poisoning**: `CREATE /users/uid_alice/documents/bad..id!with$chars` or a 200-char document ID.
7. **Orphaned Subcollection Write**: `CREATE /users/uid_alice/filings/ya2025` when `/users/uid_alice` does not exist.
8. **Timestamp Forgery**: `CREATE /users/uid_alice` with a client-backdated `createdAt` not equal to `request.time`.
9. **Immutable Field Mutation**: `UPDATE /users/uid_alice/filings/ya2025` attempting to change `ownerId` or `createdAt`.
10. **Terminal State Bypass**: `UPDATE /users/uid_alice/filings/ya2025` when existing `status == 'SUBMITTED (SANDBOX)'`.
11. **Value Poisoning (Negative/Oversized Relief)**: `UPDATE /users/uid_alice/filings/ya2025` setting `reliefs.epfRM: -500` or `income.employmentRM: "120000"` (wrong type) or oversized string (> maxLength).
12. **Blanket List Query Scraping**: `LIST /users` or `LIST /users/uid_alice/documents` by `uid_bob`.

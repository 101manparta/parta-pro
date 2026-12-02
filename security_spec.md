# Phase 0: Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Default-Deny Baseline**: Any Firestore path outside the explicit portfolio collections (`portfolio_meta`, `portfolio_projects`, `portfolio_gallery`, `portfolio_press`, `portfolio_skills`, `portfolio_experiences`, `admins`, and `test/connection`) is denied for both read and write.
2. **Verified Admin Only Writes**: All mutations (`create`, `update`, `delete`) across every `portfolio_*` collection require an authenticated Google user with `request.auth.token.email_verified == true` AND either `request.auth.token.email == 'manparta0101@gmail.com'` or an existing `/admins/$(request.auth.uid)` record.
3. **Strict Path & Schema Validation**: All document IDs must match `^[a-zA-Z0-9_-]+$` (`<= 128` chars). Every write must enforce exact allowlisted keys (`hasAll` + `hasOnly`), bounded string lengths, array size caps, server timestamp equality (`request.time`), and `updatedBy == request.auth.uid`.
4. **Admin Collection Isolation**: Public visitors can read `portfolio_*` public portfolio items, but **cannot** read (`get` or `list`) or write `/admins/{userId}`. Only the owner (`manparta0101@gmail.com`) or the owning admin UID can access their admin record, and no non-admin can self-assign `role: "admin"`.
5. **URL Scheme Safety**: Public URL fields (`photoUrl`, `cvPdfUrl`, `pdfUrl`, `pressUrl`, `repoUrl`, `liveUrl`, `imageUrl`, `videoUrl`, `url`) must be empty or start with `/assets/`, `/uploads/`, `https://`, or `http://`, blocking `javascript:` / `data:` URIs.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Write**: Anonymous `setDoc` to `/portfolio_meta/profile`.
2. **Unverified Admin Email Spoof**: Signed-in user with `email: 'manparta0101@gmail.com'` but `email_verified: false` writing to `/portfolio_projects/test-proj`.
3. **Non-Admin Authenticated Write**: Signed-in user `random@gmail.com` (`email_verified: true`) attempting to update `/portfolio_meta/profile`.
4. **Self-Assigned Admin Escalation**: Signed-in non-admin user writing `{ uid: 'attacker', email: 'random@gmail.com', role: 'admin' }` to `/admins/attacker`.
5. **Admin List Scraping**: Unauthenticated or non-admin user running `getDocs(collection(db, 'admins'))`.
6. **Shadow / Ghost Field Injection**: Admin or user attempting to inject an undeclared field `{ ..., isSuperAdmin: true }` into `/portfolio_projects/predic-yic`.
7. **Timestamp Forgery**: Write with client-forged `updatedAt` instead of `request.time` (`serverTimestamp()`).
8. **Identity Spoofing on `updatedBy`**: Write setting `updatedBy: 'some-other-uid'` instead of `request.auth.uid`.
9. **Resource / ID Poisoning**: Document ID > 128 chars or containing invalid characters (`../evil`) on `/portfolio_projects/{projectId}`.
10. **Oversized Array / String Poisoning**: Submitting `stack` with > 20 entries or `summaryEn` > 1500 chars to cause resource exhaustion.
11. **XSS URL Scheme Injection**: Setting `liveUrl: 'javascript:alert(1)'` or `photoUrl: 'data:text/html,...'` on a portfolio document.
12. **Immutable Field Mutation on Admin Doc**: Modifying `createdAt` or `uid` on `/admins/{userId}` during update.

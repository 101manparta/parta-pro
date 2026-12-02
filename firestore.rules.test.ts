/**
 * Phase 0 Payload-First Security Rule Verification Matrix
 * Documents adversarial payloads ("Dirty Dozen") expected to fail with PERMISSION_DENIED
 * under firestore.rules.
 */

export const DIRTY_DOZEN_PAYLOADS = [
  {
    name: '1. Unauthenticated write to portfolio_meta/profile',
    auth: null,
    path: 'portfolio_meta/profile',
    method: 'update',
    payload: { domain: 'hacked.dev' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Unverified admin email spoof on portfolio_projects',
    auth: { uid: 'spoof-uid', email: 'manparta0101@gmail.com', email_verified: false },
    path: 'portfolio_projects/predic-yic',
    method: 'update',
    payload: { title: 'SPOOFED' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Verified non-admin user updating portfolio_meta/profile',
    auth: { uid: 'visitor-uid', email: 'visitor@example.com', email_verified: true },
    path: 'portfolio_meta/profile',
    method: 'update',
    payload: { name: 'ATTACKER' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Non-admin self-assigning admin role in /admins/{uid}',
    auth: { uid: 'visitor-uid', email: 'visitor@example.com', email_verified: true },
    path: 'admins/visitor-uid',
    method: 'create',
    payload: { uid: 'visitor-uid', email: 'visitor@example.com', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Unauthenticated/non-admin list query on /admins',
    auth: { uid: 'visitor-uid', email: 'visitor@example.com', email_verified: true },
    path: 'admins',
    method: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Shadow/ghost field injection on portfolio_projects',
    auth: { uid: 'admin-uid', email: 'manparta0101@gmail.com', email_verified: true },
    path: 'portfolio_projects/predic-yic',
    method: 'create',
    payload: { isSuperAdmin: true, title: 'Test' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Client-forged timestamp bypassing request.time',
    auth: { uid: 'admin-uid', email: 'manparta0101@gmail.com', email_verified: true },
    path: 'portfolio_gallery/item-1',
    method: 'create',
    payload: { updatedAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Identity spoofing on updatedBy',
    auth: { uid: 'admin-uid', email: 'manparta0101@gmail.com', email_verified: true },
    path: 'portfolio_press/press-1',
    method: 'create',
    payload: { updatedBy: 'other-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Path traversal / oversized document ID poisoning',
    auth: { uid: 'admin-uid', email: 'manparta0101@gmail.com', email_verified: true },
    path: `portfolio_projects/${'a'.repeat(140)}`,
    method: 'create',
    payload: { title: 'Long ID' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Oversized stack array (> 20 items) resource poisoning',
    auth: { uid: 'admin-uid', email: 'manparta0101@gmail.com', email_verified: true },
    path: 'portfolio_projects/stack-overflow',
    method: 'create',
    payload: { stack: Array.from({ length: 25 }, (_, i) => `item-${i}`) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Unsafe javascript: URI injection in liveUrl',
    auth: { uid: 'admin-uid', email: 'manparta0101@gmail.com', email_verified: true },
    path: 'portfolio_projects/xss-test',
    method: 'create',
    payload: { liveUrl: 'javascript:alert(1)' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Immutable uid/createdAt mutation on /admins/{userId}',
    auth: { uid: 'admin-uid', email: 'manparta0101@gmail.com', email_verified: true },
    path: 'admins/admin-uid',
    method: 'update',
    payload: { uid: 'another-uid' },
    expected: 'PERMISSION_DENIED',
  },
] as const;

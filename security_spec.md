# Firestore Security Specification

## 1. Data Invariants
1. Default-deny catch-all at root (`/{document=**}`) rejects all unmatched reads and writes.
2. Public visitors may only `get` `/siteSettings/main`, `get`/`list` published `/projects` (`published == true`), and `get`/`list` active `/services` (`active == true`).
3. All write operations (`create`, `update`, `delete`) across `siteSettings`, `projects`, and `services` strictly require a verified admin (`isAdmin()`).
4. Admin verification requires either a verified bootstrapped owner email (`merlinfiverr0@gmail.com` with `email_verified == true`) or an existing UID record in `/admins/{uid}` (with `email_verified == true`).
5. Every `create` and `update` passes a standalone `isValid[Entity]` blueprint checking required keys, allowed keys (`hasOnly`), field types, string `.size()` bounds, enums/regexes, URL scheme safety, and strict server timestamps (`request.time`).
6. `createdAt` is immutable on update (`incoming().createdAt == existing().createdAt`).
7. `allow list` rules evaluate `resource.data` directly without `get()` or `exists()` calls to avoid O(n) lookup cost explosions.

## 2. The "Dirty Dozen" Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated SiteSettings overwrite**: Anonymous client attempts `setDoc('/siteSettings/main', ...)`.
2. **Email spoofing without verification**: Signed-in user with `email == 'merlinfiverr0@gmail.com'` and `email_verified == false` attempts `create` on `/projects/p1`.
3. **Shadow/Ghost field injection**: Verified admin attempts `create` on `/projects/p2` with extra field `isFeaturedSuper: true`.
4. **Oversized string poisoning (Denial of Wallet)**: Verified admin attempts `create` on `/projects/p3` with `description` of 1,500 chars (> 600).
5. **Invalid document ID poisoning**: Verified admin attempts `create` on `/projects/bad$id!@#` failing `^[a-zA-Z0-9_\-]+$`.
6. **Invalid category enum**: Verified admin attempts `create` on `/projects/p4` with `category: 'Spacecraft'`.
7. **Invalid year format**: Verified admin attempts `create` on `/projects/p5` with `year: '2026-extra'`.
8. **XSS URL scheme injection**: Verified admin attempts `create` on `/projects/p6` with `imageUrl: 'javascript:alert(1)'`.
9. **Client-forged timestamp**: Verified admin attempts `create` on `/services/s1` with a past client timestamp instead of `request.time`.
10. **Immutable createdAt tampering**: Verified admin attempts `update` on `/projects/p1` changing `createdAt`.
11. **Unpublished draft scraping by public visitor**: Unauthenticated visitor attempts `get` on `/projects/draft1` where `published == false`.
12. **Privilege escalation on /admins**: Regular signed-in user attempts `create` on `/admins/{theirUid}` with `role: 'admin'`.

# RH GADGET POINT — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Admin-Only Mutations**: Only an authenticated, email-verified administrator (`rhgadgetpoint@gmail.com` or an explicit UID in `/admins/{uid}`) may create, update, or delete `products`, `categories`, `banners`, or `settings`.
2. **Public Catalog Read**: Visitors can read `products`, `categories`, `banners`, and `settings/store` without authentication so the storefront and WhatsApp checkout load immediately.
3. **Strict Schema & Bounds**: Every write must match exact required/allowed keys (`hasAll` + `hasOnly`), bounded string lengths, non-negative prices/stock counts, valid WhatsApp digits (`^[0-9]{10,15}$`), and server-enforced `updatedAt == request.time`.
4. **No Undefined Collections**: Catch-all `match /{document=**} { allow read, write: if false; }` denies all other reads and writes.

## 2. Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated `create` on `/products/prod-hack` -> Denied (`isAdmin()` fails).
2. Signed-in non-admin user `update` on `/products/prod-1` to set `price: 1` -> Denied (`isAdmin()` fails).
3. Unverified email spoofing (`email: "rhgadgetpoint@gmail.com"`, `email_verified: false`) -> Denied (`email_verified == true` enforced).
4. Shadow update adding ghost field `isVerified: true` to `/products/prod-1` -> Denied (`hasOnly` rejects extra keys).
5. Negative price (`price: -100`) on `/products/prod-1` -> Denied (`price >= 0` enforced).
6. Oversized `name` string (500 chars > 140 max) on `/products/prod-1` -> Denied (`size() <= 140`).
7. Path ID poisoning (`/products/../../../etc/passwd` or 300-char ID) -> Denied (`isValidId` rejects invalid chars/length).
8. Unbounded `specs` array (> 12 items) or non-string first item -> Denied (`specs.size() <= 12`).
9. Client-forged timestamp (`updatedAt: "2020-01-01"`) -> Denied (`updatedAt == request.time`).
10. Public visitor attempting to alter `/settings/store` `whatsappNumber` -> Denied (`isAdmin()` fails).
11. Invalid `whatsappNumber` containing script/non-digits (`"javascript:alert(1)"`) -> Denied (`matches('^[0-9]{10,15}$')`).
12. Self-registration write to `/admins/{uid}` -> Denied (`allow write: if false`).

# Security Specification — Arta Keuangan Pribadi

## 1. Data Invariants
1. Every document lives under `/users/{userId}` and carries an immutable `ownerId` strictly equal to `userId` and `request.auth.uid`.
2. All reads and writes require an authenticated user with `request.auth.token.email_verified == true`.
3. `email` and other PII inside `/users/{userId}` are never exposed to any other user.
4. Numeric balances (`balance`, `monthlyAllowance`, `paidAmount`) are non-negative numbers; transaction/budget/recurring/debt amounts are strictly positive (`> 0`).
5. `Debt.paidAmount <= Debt.amount`; once `status == 'lunas'`, terminal locking blocks further client edits.
6. Every string field enforces strict `.size()` bounds and regex patterns synchronized with `firebase-blueprint.json`.
7. `createdAt` and `updatedAt` are enforced server timestamps (`== request.time`); `createdAt` and `ownerId` are immutable on update.
8. Unknown/shadow fields are rejected on create via `hasAll`/`hasOnly` and on update via `diff().affectedKeys().hasOnly(...)`.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Cross-User Read**: User A reads `/users/userB/accounts/acc1`.
2. **Cross-User List**: User A lists `/users/userB/transactions`.
3. **Owner Spoofing**: User A creates `/users/userA/transactions/t1` with `ownerId: "userB"`.
4. **Shadow Field Injection**: User A creates account with extra field `isAdmin: true`.
5. **Unverified Email Spoof**: Request with `email_verified: false` attempts write on `/users/userA`.
6. **ID Poisoning**: Creating `/users/userA/accounts/bad$id!with*spaces` or ID > 128 chars.
7. **Negative Transaction Amount**: Creating transaction with `amount: -50000`.
8. **Type Poisoning on Update**: Updating `account.balance` to string `"1000000"`.
9. **Immutable Timestamp Forgery**: Creating transaction with forged `createdAt` != `request.time`.
10. **Immutable Owner Rewrite**: Updating `transaction.ownerId` to another UID.
11. **Terminal State Bypass**: Updating a `debt` document whose existing `status == 'lunas'`.
12. **Excessive String Exhaustion**: Creating feedback with `message` > 500 chars.

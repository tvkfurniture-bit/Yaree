# HIREME — Application Security & Privacy Policy

**Scope:** All frontend (`frontend/`), backend (`backend/`), storage (`Google Drive`), database (`Google Sheets`), and CI/CD (`.github/workflows/`) components.

---

## 1. Zero-Trust GAS Execution Model

Because a Google Apps Script Web App deployed to serve public users typically executes with the deploying owner's (`Me`) authority:
1. **Every request is untrusted:** Never accept a client-supplied `userId`, `role`, `commissionPct`, `pricePaise`, `spreadsheetId`, or `driveFileId` as authoritative.
2. **Server-Derived Identity:** `Security.gs` extracts `userId` and `roles` strictly by verifying `sessionToken` against HMAC signature + `Sessions` sheet state.
3. **Mandatory Ownership Checks:** Every mutation or private read verifies caller ownership (e.g., only `booking.customerId` or `booking.workerId` may read booking `Messages`; only `task.customerId` may accept a `Quotation`).

---

## 2. OTP Authentication & Session Controls (No `VITE_GOOGLE_CLIENT_ID`)

### 2.1 OTP Lifecycle (`Auth.gs`)
- **Generation:** 6-digit numeric code generated from cryptographic/UUID entropy on the GAS backend. Never transmitted back in API responses.
- **Storage:** Plaintext OTPs are **never** stored. Store only `otpSalt` (random 16-byte hex) and `otpHashSha256 = SHA-256(otpCode + ":" + otpSalt + ":" + HIREME_OTP_PEPPER)`.
- **Expiry & Lockout:** `expiresAt = now + 10 minutes`; `attemptsLeft = 5`; `consumed` marked `true` on first valid verification.
- **Rate Limits:** Minimum `60 seconds` cooldown between OTP sends to the same normalized identifier, plus per-hour cap to protect GAS `MailApp` daily quotas and prevent abuse.
- **Channel Rules:** Email OTP via GAS `MailApp.sendEmail` is enabled by default. Mobile SMS OTP must remain disabled unless an authorized gateway is configured in `ScriptProperties`.

### 2.2 Session Tokens (`Security.gs`)
- **Format:** `hm_v1.<base64UrlPayload>.<base64UrlHmacSha256>` signed with `HIREME_SESSION_HMAC_SECRET` from `ScriptProperties`.
- **Revocability:** Every session has a `sessionId` row in `Sessions` (`revoked = false`, `expiresAt = now + 7 days`). Logout or user suspension sets `revoked = true` immediately.
- **Constant-Time Verification:** Signature and OTP hash comparisons must use constant-time byte comparison to prevent timing side-channels.

---

## 3. Secrets & Repository Hygiene

1. **GitHub Repository:** Never commit `.clasprc.json`, `backend/.clasp.json`, `config/environment.js`, service account JSONs, `HIREME_SESSION_HMAC_SECRET`, `HIREME_OTP_PEPPER`, or payment secrets.
2. **Frontend Variables (`VITE_*`):** Only public identifiers (`VITE_GAS_EXEC_URL`, `VITE_AUTH_MODE`, `VITE_APP_MODE`) may appear in GitHub Repository Variables.
3. **Backend Secrets:** Stored exclusively in Google Apps Script `Project Settings → Script Properties`.

---

## 4. Database & Google Sheets Security

### 4.1 Spreadsheet Formula Injection Prevention
Because data is persisted in Google Sheets, any user-supplied string beginning with `=`, `+`, `-`, `@`, `\t`, or `\r` could be interpreted as a spreadsheet formula if written raw.
- **Rule:** `Utilities.gs` / `Database.gs` must sanitize all user-supplied text fields before insertion/update (stripping control characters and escaping/prefixing dangerous leading formula characters when storing in non-numeric text columns).

### 4.2 Concurrency & Idempotency
- Use `LockService.getScriptLock()` (`waitLock(10000)`) for OTP verification, slot booking, quotation acceptance, payment event processing, and ledger inserts.
- Enforce `IdempotencyKeys` on all financial and booking creation mutations.

---

## 5. Google Drive & Media Security

- **Folder Isolation:**
  - `PUBLIC/`: Profile avatars, approved portfolio media, service thumbnails, category images.
  - `PRIVATE/`: Identity documents, professional certificates, business registration docs, dispute evidence.
  - `TRANSACTIONS/`: Generated statements and invoice artifacts.
- **Rules:**
  - Files in `PRIVATE/` and `TRANSACTIONS/` must **never** be shared publicly (`ANYONE_WITH_LINK`).
  - Allowed MIME types (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`, `video/mp4`) and max byte size limits must be validated server-side before saving to Drive.
  - Public worker profiles (`/p/:slug`) may show **granular verification badges** (`Basic`, `Identity`, `Professional`, `Enhanced`, `Business`) without ever exposing underlying `PRIVATE/` document IDs or home addresses.

---

## 6. Financial & Payment Security (RBI Alignment)

1. **Authorized Provider Only:** HIREME does not build an unregulated internal wallet or hold customer funds directly outside an approved Payment Aggregator settlement flow.
2. **Zero Trust in Browser Callbacks:** A browser redirect saying "payment succeeded" only moves UI state to verification-pending; `Payments.gs` requires either a **verified HMAC-signed provider webhook** (`HIREME_WEBHOOK_SECRET`) or an authenticated server-to-server provider order status check before marking a booking `PAYMENT_CONFIRMED`.
3. **Append-Only Accounting:** Financial corrections occur via new offsetting `Ledger` or `Refunds` rows—never by editing past financial rows.

---

## 7. DPDP Rules 2025 & Worker Protection Controls

- **18+ Gate:** Users cannot activate `WORKER`, `CUSTOMER`, or `BUSINESS_CUSTOMER` actions without `ageConfirmed18Plus === true`.
- **Purpose-Specific Consent:** Store `dpdpConsentVersion` and `dpdpConsentAt`. Provide profile edit, consent withdrawal, and account deletion request (`api.v1.users.requestDeletion`) workflows (preserving legally required tax/ledger audit records while anonymizing personal profile identifiers upon completed deletion).
- **Pre-Booking Contact Redaction:** Booking chat (`Messages.gs`) strips raw phone numbers/emails prior to `BOOKING_CONFIRMED` to prevent off-platform circumvention and protect worker privacy.
- **Audit Trail:** All logins, role changes, credential approvals/rejections, category edits, commission changes, refunds, dispute resolutions, and suspensions are written to `AuditLogs`.

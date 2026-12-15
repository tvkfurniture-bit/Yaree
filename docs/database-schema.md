# HIREME — Database Schema & Governance Specification

**Storage Engine (Stage 1):** Google Sheets accessed exclusively via `backend/src/Database.gs`  
**Total Tabs:** 39 (15 Core + 12 Transaction/Trust + 10 Admin/Config + 2 OTP/Session Security Tabs)

---

## 1. Mandatory Database Rules

1. **Server-Generated Primary Keys:** Every tab has an immutable unique ID (e.g., `USR_...`, `BKG_...`, `LDG_...`) generated in `Utilities.gs` / `Database.gs`. Client-supplied IDs are never trusted.
2. **UTC ISO 8601 Timestamps:** All `createdAt`, `updatedAt`, `expiresAt`, and schedule timestamps are stored in UTC (`YYYY-MM-DDTHH:mm:ss.sssZ`). Display localization (`Asia/Kolkata`) occurs at presentation time.
3. **Zero Spreadsheet Formulas for Financial Logic:** Amounts are computed in GAS backend code using integer **paise** (`amountPaise = Math.round(inr * 100)`) to avoid floating-point rounding drift, then written as plain values.
4. **Immutable Financial & Booking History:** Never overwrite historical rows in `Payments`, `PaymentEvents`, `Ledger`, `Refunds`, `AuditLogs`, or accepted `BookingChanges`. Record state transitions via append-only events or versioned child rows.
5. **Locking:** Critical writes (`AvailabilitySlots` booking lock, `OtpChallenges` verification, `Bookings` creation, `Payments`, `Ledger`, `IdempotencyKeys`) must acquire `LockService.getScriptLock()`.
6. **Batch I/O & Caching:** Never invoke `getRange()` inside row loops. `Database.gs` reads/writes contiguous ranges in batches and caches read-heavy tables (`Categories`, `CategoryAttributes`, `Skills`, `CityZones`, `FeatureFlags`).
7. **Zero Direct Sheet Exposure:** Users never receive the spreadsheet URL or ID.

---

## 2. Group A — Core Business Records (15 Tabs)

### 2.1 `Users`
| Column | Type | Notes |
|---|---|---|
| `userId` (PK) | string | `USR_<uuid>` |
| `email` | string | Normalized lowercase unique email |
| `phone` | string | E.164 (`+91...`) or empty |
| `emailVerified` | boolean | Set `true` after Email OTP verification |
| `phoneVerified` | boolean | Set `true` only after SMS OTP verification |
| `fullName` | string | Legal/display base name |
| `ageConfirmed18Plus` | boolean | Mandatory `true` before earning/hiring |
| `dpdpConsentVersion` | string | Accepted privacy policy version |
| `dpdpConsentAt` | string | UTC ISO timestamp |
| `rolesJson` | string | JSON array e.g. `["WORKER","CUSTOMER"]` |
| `preferredLocale` | string | `en-IN` \| `hi-IN` \| `bn-IN` |
| `city` | string | Primary city |
| `status` | string | `PENDING_ONBOARDING` \| `ACTIVE` \| `SUSPENDED` \| `DELETED` |
| `createdAt` | string | UTC ISO |
| `updatedAt` | string | UTC ISO |

### 2.2 `Profiles`
`profileId` (PK), `userId` (FK → `Users`), `slug` (unique URL slug), `displayName`, `headline`, `bio`, `city`, `locality`, `serviceAreaRadiusKm` (number), `languagesJson` (string[]), `educationJson` (object[]), `experienceJson` (object[]), `socialLinksJson` (object), `avatarFileId` (Drive `PUBLIC/`), `verificationTier` (`NONE` \| `BASIC` \| `IDENTITY` \| `PROFESSIONAL` \| `ENHANCED` \| `BUSINESS`), `isPublic` (boolean), `profileCompletenessPct` (number), `ratingAvg` (number), `ratingCount` (number), `completedBookingsCount` (number), `createdAt`, `updatedAt`.

### 2.3 `Skills`
`skillId` (PK), `name`, `categoryId` (FK → `Categories`, nullable for global), `isGlobal` (boolean), `active` (boolean), `createdAt`.

### 2.4 `UserSkills`
`userSkillId` (PK), `userId` (FK → `Users`), `skillId` (FK → `Skills`), `level` (`BEGINNER` \| `INTERMEDIATE` \| `ADVANCED`), `verificationType` (`SELF_DECLARED` \| `PORTFOLIO_LINKED` \| `VERIFIED`), `endorsementCount` (number), `createdAt`.

### 2.5 `Categories`
`categoryId` (PK), `parentId` (FK → `Categories`, nullable), `name`, `slug`, `description`, `iconName`, `coverImageUrl`, `permittedModesJson` (`["REMOTE","PHYSICAL"]`), `riskClassification` (`LOW` \| `MEDIUM` \| `HIGH`), `minAge` (number, `>=18`), `mandatoryCredentialTypesJson` (string[]), `allowedCitiesJson` (string[] or `["ALL_INDIA"]`), `searchKeywords`, `sortOrder` (number), `active` (boolean), `createdAt`, `updatedAt`.

### 2.6 `CategoryAttributes`
`attributeId` (PK), `categoryId` (FK → `Categories`), `key`, `label`, `fieldType` (`TEXT` \| `NUMBER` \| `SELECT` \| `MULTI_SELECT` \| `BOOLEAN`), `optionsJson` (string[]), `required` (boolean), `sortOrder` (number), `active` (boolean).

### 2.7 `Services`
`serviceId` (PK), `workerId` (FK → `Users`), `categoryId` (FK → `Categories`), `title`, `description`, `deliverablesJson` (string[]), `pricingModel` (`FIXED` \| `HOURLY` \| `DAILY` \| `PER_TASK` \| `PER_UNIT` \| `CUSTOM_QUOTE` \| `PACKAGE`), `pricePaise` (number, `0` for custom quote), `pricingUnit`, `deliveryDays` (number), `serviceMode` (`REMOTE` \| `PHYSICAL` \| `BOTH`), `city`, `serviceRadiusKm` (number), `customAttributesJson` (object), `cancellationPolicy`, `revisionPolicy`, `termsText`, `active` (boolean), `moderationStatus` (`APPROVED` \| `PENDING` \| `REJECTED`), `createdAt`, `updatedAt`.

### 2.8 `ServiceMedia`
`mediaId` (PK), `serviceId` (FK → `Services`), `workerId` (FK → `Users`), `mediaType` (`IMAGE` \| `VIDEO`), `driveFileId`, `publicUrl`, `isCover` (boolean), `sortOrder` (number), `createdAt`.

### 2.9 `Availability`
`availabilityId` (PK), `workerId` (FK → `Users`), `globalAvailable` (boolean), `workModesJson` (`["REMOTE","PHYSICAL"]`), `serviceRadiusKm` (number), `minDurationMins` (number), `maxDurationMins` (number), `preferredCategoryIdsJson` (string[]), `pausedUntil` (UTC ISO or empty), `timezone` (`Asia/Kolkata`), `updatedAt`.

### 2.10 `AvailabilitySlots`
`slotId` (PK), `workerId` (FK → `Users`), `dateIso` (`YYYY-MM-DD`), `startTime` (`HH:mm`), `endTime` (`HH:mm`), `recurrenceRule` (`NONE` \| `DAILY` \| `WEEKLY` \| `CUSTOM`), `slotStatus` (`OPEN` \| `BOOKED` \| `BLOCKED`), `bookingId` (FK → `Bookings`, nullable), `updatedAt`.

### 2.11 `Tasks`
`taskId` (PK), `customerId` (FK → `Users`), `businessAccountId` (nullable), `categoryId` (FK → `Categories`), `title`, `description`, `requiredSkillIdsJson` (string[]), `workMode` (`REMOTE` \| `PHYSICAL`), `city`, `locality`, `taskType` (`IMMEDIATE` \| `SCHEDULED` \| `ONE_TIME` \| `RECURRING` \| `MULTI_WORKER`), `startDateIso`, `deadlineIso`, `estimatedDurationHours` (number), `budgetMinPaise` (number), `budgetMaxPaise` (number), `workerCount` (number), `requiredVerificationTier`, `attachmentsJson` (string[]), `applicationDeadlineIso`, `status` (`OPEN` \| `IN_REVIEW` \| `ASSIGNED` \| `COMPLETED` \| `CANCELLED` \| `REJECTED_POLICY`), `createdAt`, `updatedAt`.

### 2.12 `Applications`
`applicationId` (PK), `taskId` (FK → `Tasks`), `workerId` (FK → `Users`), `coverNote`, `portfolioMediaIdsJson` (string[]), `proposedStartIso`, `status` (`SUBMITTED` \| `SHORTLISTED` \| `ACCEPTED` \| `REJECTED` \| `WITHDRAWN`), `createdAt`, `updatedAt`.

### 2.13 `Quotations`
`quotationId` (PK), `applicationId` (FK → `Applications`), `taskId` (FK → `Tasks`), `workerId` (FK → `Users`), `amountPaise` (number), `deliveryDays` (number), `scopeSummary`, `validUntilIso`, `version` (number), `status` (`ACTIVE` \| `REVISED` \| `ACCEPTED` \| `REJECTED` \| `EXPIRED`), `createdAt`.

### 2.14 `Bookings`
`bookingId` (PK), `customerId` (FK → `Users`), `workerId` (FK → `Users`), `sourceType` (`SERVICE` \| `TASK` \| `BUSINESS_SHIFT`), `sourceId`, `quotationId` (nullable), `slotId` (nullable), `agreedAmountPaise` (number), `commissionPct` (number), `commissionPaise` (number), `workerNetPaise` (number), `scopeVersion` (number), `scopeSnapshotJson` (object), `workMode` (`REMOTE` \| `PHYSICAL`), `scheduledStartIso`, `scheduledEndIso`, `locationSummary`, `cancellationPolicySnapshot`, `meetingUrl`, `calendarEventId`, `physicalCheckInAt`, `physicalCheckOutAt`, `status` (`REQUEST_CREATED` \| `ACCEPTED` \| `PAYMENT_CONFIRMED` \| `BOOKING_CONFIRMED` \| `WORK_STARTED` \| `WORK_SUBMITTED` \| `CUSTOMER_CONFIRMED` \| `DISPUTE_WINDOW` \| `SETTLEMENT_ELIGIBLE` \| `CLOSED` \| `CANCELLED` \| `DISPUTED`), `completionEvidenceJson` (string[]), `createdAt`, `updatedAt`.

### 2.15 `BookingChanges`
`changeId` (PK), `bookingId` (FK → `Bookings`), `requestedByUserId` (FK → `Users`), `scopeVersion` (number), `proposedScopeJson` (object), `proposedAmountPaise` (number), `status` (`PENDING` \| `APPROVED` \| `REJECTED`), `respondedByUserId`, `createdAt`, `respondedAt`.

---

## 3. Group B — Transaction & Trust Records (12 Tabs)

| Tab | Key Columns |
|---|---|
| `Payments` | `paymentId` (PK), `bookingId` (FK), `customerId`, `provider`, `providerOrderId`, `providerPaymentId`, `amountPaise`, `status` (`CREATED`\|`PENDING`\|`AUTHORIZED`\|`CAPTURED`\|`SETTLEMENT_PENDING`\|`SETTLED`\|`FAILED`\|`CANCELLED`\|`PARTIALLY_REFUNDED`\|`REFUNDED`\|`DISPUTED`), `idempotencyKey`, `createdAt`, `updatedAt` |
| `PaymentEvents` | `eventId` (PK, append-only), `paymentId` (FK), `providerRef`, `eventType`, `signatureVerified` (boolean), `rawPayloadSummaryJson`, `receivedAt` |
| `Ledger` | `entryId` (PK, append-only), `transactionGroupId`, `bookingId`, `paymentId`, `accountCode` (`CUSTOMER_GMV`\|`PLATFORM_COMMISSION`\|`WORKER_PAYABLE`\|`REFUND_OUT`\|`TAX_HOLD`), `debitPaise`, `creditPaise`, `currency` (`INR`), `description`, `createdAt` |
| `Settlements` | `settlementId` (PK), `workerId` (FK), `bookingId` (FK), `grossPaise`, `commissionPaise`, `deductionsPaise`, `netPayablePaise`, `providerTransferRef`, `status` (`PENDING_ELIGIBILITY`\|`ELIGIBLE`\|`PROCESSING`\|`SETTLED`\|`HELD_DISPUTE`\|`FAILED`), `settledAt`, `createdAt` |
| `Refunds` | `refundId` (PK), `paymentId` (FK), `bookingId` (FK), `amountPaise`, `reason`, `providerRefundRef`, `status` (`REQUESTED`\|`APPROVED`\|`PROCESSING`\|`COMPLETED`\|`REJECTED`), `approvedByAdminId`, `createdAt`, `updatedAt` |
| `Reviews` | `reviewId` (PK), `bookingId` (FK, unique per reviewer direction), `reviewerId` (FK), `revieweeId` (FK), `reviewerRole` (`CUSTOMER`\|`WORKER`), `overallRating` (1–5), `qualityRating`, `punctualityRating`, `communicationRating`, `professionalismRating`, `comment`, `photoFileIdsJson`, `customerPortfolioAuthorized` (boolean), `moderationStatus` (`PUBLISHED`\|`HIDDEN`), `createdAt` |
| `Credentials` | `credentialId` (PK), `userId` (FK), `credentialType` (`EMAIL`\|`PHONE`\|`IDENTITY`\|`PROFESSIONAL`\|`BUSINESS`), `issuerName`, `privateDriveFileId` (`PRIVATE/`), `verificationStatus` (`PENDING`\|`APPROVED`\|`REJECTED`), `reviewedByAdminId`, `reviewNote`, `reviewedAt`, `createdAt` |
| `Disputes` | `disputeId` (PK), `bookingId` (FK), `openedByUserId` (FK), `reasonCode` (`CUSTOMER_CANCEL`\|`WORKER_CANCEL`\|`NO_SHOW`\|`INCOMPLETE_WORK`\|`QUALITY`\|`SCOPE`\|`PAYMENT`), `description`, `evidenceDriveFileIdsJson` (`PRIVATE/DISPUTE_EVIDENCE/`), `status` (`OPEN`\|`UNDER_REVIEW`\|`ESCALATED`\|`RESOLVED_REFUND`\|`RESOLVED_RELEASE`\|`CLOSED`), `assignedAdminId`, `resolutionSummary`, `createdAt`, `resolvedAt` |
| `Messages` | `messageId` (PK), `bookingId` (FK), `senderId` (FK), `bodyText`, `attachmentFileId`, `createdAt` |
| `Notifications` | `notificationId` (PK), `userId` (FK), `channel` (`EMAIL`\|`IN_APP`\|`SMS`), `eventType`, `subject`, `payloadJson`, `status` (`QUEUED`\|`SENT`\|`READ`\|`FAILED`), `retryCount`, `createdAt`, `sentAt` |
| `Reports` | `reportId` (PK), `reporterId` (FK), `targetType` (`USER`\|`SERVICE`\|`TASK`\|`REVIEW`), `targetId`, `reason`, `status` (`OPEN`\|`ACTIONED`\|`DISMISSED`), `reviewedByAdminId`, `createdAt`, `resolvedAt` |
| `AuditLogs` | `logId` (PK, append-only), `actorId`, `actorRole`, `action`, `targetType`, `targetId`, `metadataJson`, `createdAt` |

---

## 4. Group C — Administration, Configuration & OTP Security (12 Tabs)

| Tab | Key Columns |
|---|---|
| `CommissionRules` | `ruleId` (PK), `categoryId` (`ALL` or FK), `engineType` (`SERVICE`\|`TASK`\|`BUSINESS`), `commissionPct` (number), `effectiveFromIso`, `active` (boolean) |
| `CityZones` | `zoneId` (PK), `cityName`, `stateName`, `physicalEnabled` (boolean), `digitalEnabled` (boolean), `launchPhase` (`PILOT`\|`EXPANSION`\|`INACTIVE`), `updatedAt` |
| `BusinessAccounts` | `businessId` (PK), `ownerUserId` (FK), `orgName`, `gstinMasked`, `city`, `subscriptionPlan`, `verificationStatus`, `createdAt` |
| `BusinessMembers` | `memberId` (PK), `businessId` (FK), `userId` (FK), `orgRole` (`OWNER`\|`MANAGER`\|`COORDINATOR`), `status` (`ACTIVE`\|`REVOKED`), `addedAt` |
| `BusinessRequirements` | `requirementId` (PK), `businessId` (FK), `title`, `categoryId`, `headcount` (number), `shiftScheduleJson`, `city`, `budgetPerWorkerPaise`, `status`, `createdAt` |
| `FeatureFlags` | `flagKey` (PK), `enabled` (boolean), `valueJson`, `updatedByAdminId`, `updatedAt` |
| `AppSettings` | `settingKey` (PK), `valueJson`, `description`, `updatedByAdminId`, `updatedAt` |
| `BlockedCategories` | `ruleId` (PK), `keywordOrCode`, `reason`, `active` (boolean), `createdAt` |
| `SearchIndex` | `indexId` (PK), `entityType` (`WORKER`\|`SERVICE`\|`TASK`), `entityId`, `categoryId`, `city`, `workMode`, `keywordsLower`, `ratingAvg`, `pricePaise`, `updatedAt` |
| `IdempotencyKeys` | `idempotencyKey` (PK), `action`, `actorId`, `responseJson`, `createdAt`, `expiresAt` |
| `OtpChallenges` *(OTP Auth)* | `challengeId` (PK), `identifierNormalized`, `channel` (`EMAIL`\|`SMS`), `otpSalt`, `otpHashSha256`, `attemptsLeft` (number), `consumed` (boolean), `expiresAt`, `createdAt` |
| `Sessions` *(OTP Auth)* | `sessionId` (PK), `userId` (FK), `tokenHashSha256`, `rolesSnapshotJson`, `revoked` (boolean), `expiresAt`, `createdAt`, `lastSeenAt` |

---

## 5. Repository Abstraction Interface (`Database.gs`)

All domain `.gs` files interact strictly with `Database` methods:
- `Database.findById(tableName, pkColumn, id)`
- `Database.query(tableName, predicateFn, options)`
- `Database.insert(tableName, recordObj)` (batch-safe, lock-protected)
- `Database.updateById(tableName, pkColumn, id, patchObj)` (forbidden on append-only tabs)
- `Database.withLock(callback)` (`LockService.getScriptLock()`)
- `Database.getCached(cacheKey, loaderFn, ttlSeconds)`

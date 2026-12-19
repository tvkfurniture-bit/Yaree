import type {
  BookingRecord,
  CityZone,
  CommissionRule,
  DynamicCategory,
  FeatureFlagRecord,
  ServiceListing,
  SupportedLocale,
  TaskListing,
  TaskType,
  UserAccount,
  VerificationTier,
  WorkerProfile,
  WorkMode,
} from './domain';

export type ApiErrorCode =
  | 'ERR_VALIDATION'
  | 'ERR_UNAUTHORIZED'
  | 'ERR_FORBIDDEN'
  | 'ERR_AGE_RESTRICTED'
  | 'ERR_CONSENT_REQUIRED'
  | 'ERR_NOT_FOUND'
  | 'ERR_CONFLICT_DOUBLE_BOOKING'
  | 'ERR_INVALID_STATE_TRANSITION'
  | 'ERR_IDEMPOTENCY_CONFLICT'
  | 'ERR_RATE_LIMITED'
  | 'ERR_POLICY_BLOCKED'
  | 'ERR_PROVIDER_FAILED'
  | 'ERR_INTERNAL';

export interface ApiErrorDetail {
  code: ApiErrorCode;
  message: string;
  details?: Record<string, unknown> | null;
}

export interface ApiRequestEnvelope<TPayload = Record<string, unknown>> {
  action: string;
  requestId: string;
  idempotencyKey?: string;
  sessionToken?: string;
  locale: SupportedLocale;
  payload: TPayload;
}

export interface ApiResponseEnvelope<TData = unknown> {
  success: boolean;
  requestId: string;
  data: TData | null;
  error: ApiErrorDetail | null;
  meta: {
    apiVersion: 'v1';
    timestampUtc: string;
  };
}

export interface HealthStatusResponse {
  status: string;
  service: string;
  apiVersion: 'v1';
  authMode: 'email-otp' | 'email-and-sms-otp';
  timezone: string;
  activeCityZones: CityZone[];
  featureFlags: Record<string, boolean>;
  serverTimeUtc: string;
}

export interface RequestOtpPayload {
  identifier: string;
  channel: 'EMAIL' | 'SMS';
}

export interface RequestOtpResponse {
  challengeId: string;
  channel: 'EMAIL' | 'SMS';
  maskedTarget: string;
  expiresAtUtc: string;
  resendCooldownSeconds: number;
}

export interface VerifyOtpPayload {
  challengeId: string;
  identifier: string;
  otpCode: string;
}

export interface VerifyOtpResponse {
  sessionToken: string;
  expiresAtUtc: string;
  onboardingRequired: boolean;
  user: UserAccount;
}

export interface CompleteOnboardingPayload {
  fullName: string;
  city: string;
  intent: 'EARN' | 'HIRE' | 'BOTH' | 'BUSINESS';
  preferredLocale: SupportedLocale;
  ageConfirmed18Plus: boolean;
  dpdpConsentAccepted: boolean;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export interface ServiceSearchFilters {
  categoryId?: string;
  city?: string;
  serviceMode?: WorkMode;
  keyword?: string;
  maxPriceInr?: number;
  page?: number;
  limit?: number;
}

export interface WorkerSearchFilters {
  city?: string;
  workMode?: 'REMOTE' | 'PHYSICAL';
  keyword?: string;
  onlyAvailableNow?: boolean;
  page?: number;
  limit?: number;
}

export interface TaskSearchFilters {
  categoryId?: string;
  city?: string;
  workMode?: 'REMOTE' | 'PHYSICAL';
  taskType?: TaskType;
  keyword?: string;
  page?: number;
  limit?: number;
}

export interface CreateTaskPayload {
  title: string;
  description: string;
  categoryId: string;
  workMode: 'REMOTE' | 'PHYSICAL';
  city: string;
  locality?: string;
  taskType: TaskType;
  startDateIso: string;
  deadlineIso: string;
  estimatedDurationHours: number;
  budgetMinInr: number;
  budgetMaxInr: number;
  workerCount: number;
  requiredVerificationTier: VerificationTier;
  requiredSkillIds?: string[];
  attachmentNames?: string[];
}

export interface CreateServiceBookingPayload {
  serviceId: string;
  quantity: number;
  workMode: 'REMOTE' | 'PHYSICAL';
  slotId?: string;
  scheduledStartIso: string;
  locationSummary: string;
  notes?: string;
}

export interface AdminOverviewResponse {
  kpis: {
    registeredUsers: number;
    activeWorkers: number;
    publicProfiles: number;
    availableWorkersNow: number;
    activeServices: number;
    postedTasks: number;
    openTasks: number;
    totalBookings: number;
    completedBookings: number;
    gmvInr: number;
    grossCommissionRevenueInr: number;
    pendingSettlementCount: number;
    pendingCredentials: number;
    openDisputes: number;
    openReports: number;
    medianTimeToFirstEarningHours: number | null;
  };
  cityZones: CityZone[];
  commissionRules: CommissionRule[];
  featureFlags: FeatureFlagRecord[];
}

export interface PublicDirectoryBundle {
  categories: DynamicCategory[];
  workers: WorkerProfile[];
  services: ServiceListing[];
  tasks: TaskListing[];
  bookings: BookingRecord[];
}

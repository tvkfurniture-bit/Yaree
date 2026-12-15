export type AppMode = 'demo' | 'live';
export type SupportedLocale = 'en-IN' | 'hi-IN' | 'bn-IN';
export type WorkspaceGroup = 'PUBLIC' | 'WORKER' | 'CUSTOMER' | 'ADMIN';

export type UserRole =
  | 'REGISTERED_USER'
  | 'WORKER'
  | 'CUSTOMER'
  | 'BUSINESS_CUSTOMER'
  | 'CATEGORY_MANAGER'
  | 'VERIFICATION_MANAGER'
  | 'SUPPORT_AGENT'
  | 'FINANCE_MANAGER'
  | 'SUPER_ADMIN';

export type PublicRoute =
  | 'home'
  | 'explore-services'
  | 'find-professionals'
  | 'browse-tasks'
  | 'how-it-works'
  | 'become-worker'
  | 'business-solutions'
  | 'sign-in'
  | 'public-profile';

export type WorkerRoute =
  | 'worker-dashboard'
  | 'worker-profile'
  | 'worker-services'
  | 'worker-tasks'
  | 'worker-applications'
  | 'worker-bookings'
  | 'worker-availability'
  | 'worker-portfolio'
  | 'worker-earnings'
  | 'worker-reviews'
  | 'worker-settings';

export type CustomerRoute =
  | 'customer-dashboard'
  | 'customer-discover'
  | 'customer-tasks'
  | 'customer-bookings'
  | 'customer-payments'
  | 'customer-reviews'
  | 'customer-settings';

export type AdminRoute =
  | 'admin-overview'
  | 'admin-users'
  | 'admin-categories'
  | 'admin-services'
  | 'admin-tasks'
  | 'admin-bookings'
  | 'admin-transactions'
  | 'admin-settlements'
  | 'admin-verification'
  | 'admin-disputes'
  | 'admin-reports'
  | 'admin-configuration';

export type AppRoute = PublicRoute | WorkerRoute | CustomerRoute | AdminRoute;

export type VerificationTier =
  | 'NONE'
  | 'BASIC'
  | 'IDENTITY'
  | 'PROFESSIONAL'
  | 'ENHANCED'
  | 'BUSINESS';

export type WorkMode = 'REMOTE' | 'PHYSICAL' | 'BOTH';

export type PricingModel =
  | 'FIXED'
  | 'HOURLY'
  | 'DAILY'
  | 'PER_TASK'
  | 'PER_UNIT'
  | 'CUSTOM_QUOTE'
  | 'PACKAGE';

export type TaskType =
  | 'IMMEDIATE'
  | 'SCHEDULED'
  | 'ONE_TIME'
  | 'RECURRING'
  | 'MULTI_WORKER';

export type BookingStatus =
  | 'REQUEST_CREATED'
  | 'ACCEPTED'
  | 'PAYMENT_CONFIRMED'
  | 'BOOKING_CONFIRMED'
  | 'WORK_STARTED'
  | 'WORK_SUBMITTED'
  | 'CUSTOMER_CONFIRMED'
  | 'DISPUTE_WINDOW'
  | 'SETTLEMENT_ELIGIBLE'
  | 'CLOSED'
  | 'CANCELLED'
  | 'DISPUTED';

export interface UserAccount {
  userId: string;
  email: string;
  phone: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  fullName: string;
  ageConfirmed18Plus: boolean;
  dpdpConsentVersion: string;
  roles: UserRole[];
  preferredLocale: SupportedLocale;
  city: string;
  status: 'PENDING_ONBOARDING' | 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  createdAt: string;
  isDemonstrationData?: boolean;
}

export interface CategoryAttribute {
  attributeId: string;
  key: string;
  label: string;
  fieldType: 'TEXT' | 'NUMBER' | 'SELECT' | 'MULTI_SELECT' | 'BOOLEAN';
  options: string[];
  required: boolean;
  sortOrder: number;
}

export interface DynamicCategory {
  categoryId: string;
  parentId: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  coverImageUrl: string;
  permittedModes: ('REMOTE' | 'PHYSICAL')[];
  riskClassification: 'LOW' | 'MEDIUM' | 'HIGH';
  minAge: number;
  mandatoryCredentialTypes: string[];
  allowedCities: string[];
  searchKeywords: string;
  sortOrder: number;
  active: boolean;
  attributes: CategoryAttribute[];
}

export interface SkillItem {
  skillId: string;
  name: string;
  categoryId: string;
  isGlobal: boolean;
  level?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  verificationType?: 'SELF_DECLARED' | 'PORTFOLIO_LINKED' | 'VERIFIED';
  endorsementCount?: number;
}

export interface PortfolioItem {
  itemId: string;
  title: string;
  description: string;
  mediaType: 'IMAGE' | 'VIDEO';
  mediaUrl: string;
  linkedBookingId?: string;
  customerAuthorized: boolean;
  verifiedWork: boolean;
  createdAt: string;
}

export interface WorkerProfile {
  profileId: string;
  userId: string;
  slug: string;
  displayName: string;
  headline: string;
  bio: string;
  city: string;
  locality: string;
  serviceAreaRadiusKm: number;
  languages: string[];
  education: Array<{ degree: string; institution: string; year: string }>;
  experience: Array<{ role: string; organization: string; duration: string }>;
  socialLinks: Record<string, string>;
  avatarUrl: string;
  verificationTier: VerificationTier;
  verifiedChecks: string[];
  isPublic: boolean;
  profileCompletenessPct: number;
  ratingAvg: number;
  ratingCount: number;
  completedBookingsCount: number;
  globalAvailable: boolean;
  workModes: ('REMOTE' | 'PHYSICAL')[];
  skills: SkillItem[];
  portfolio: PortfolioItem[];
  isDemonstrationData?: boolean;
}

export interface AvailabilitySlot {
  slotId: string;
  dateIso: string;
  startTime: string;
  endTime: string;
  recurrenceRule: 'NONE' | 'DAILY' | 'WEEKLY' | 'CUSTOM';
  slotStatus: 'OPEN' | 'BOOKED' | 'BLOCKED';
  bookingId?: string;
}

export interface AvailabilitySettings {
  availabilityId: string;
  workerId: string;
  globalAvailable: boolean;
  isPaused: boolean;
  pausedUntil: string;
  workModes: ('REMOTE' | 'PHYSICAL')[];
  serviceRadiusKm: number;
  minDurationMins: number;
  maxDurationMins: number;
  preferredCategoryIds: string[];
  timezone: string;
}

export interface ServiceListing {
  serviceId: string;
  workerId: string;
  categoryId: string;
  title: string;
  description: string;
  deliverables: string[];
  pricingModel: PricingModel;
  priceInr: number;
  pricingUnit: string;
  deliveryDays: number;
  serviceMode: WorkMode;
  city: string;
  serviceRadiusKm: number;
  customAttributes: Record<string, string | string[] | boolean | number>;
  cancellationPolicy: string;
  revisionPolicy: string;
  termsText: string;
  active: boolean;
  moderationStatus: 'APPROVED' | 'PENDING' | 'REJECTED';
  coverImageUrl: string;
  workerSummary?: {
    userId: string;
    slug: string;
    displayName: string;
    headline: string;
    city: string;
    avatarUrl: string;
    verificationTier: VerificationTier;
    ratingAvg: number;
    ratingCount: number;
  };
  isDemonstrationData?: boolean;
}

export interface TaskListing {
  taskId: string;
  customerId: string;
  customerDisplayName: string;
  businessAccountId?: string;
  categoryId: string;
  title: string;
  description: string;
  requiredSkillIds: string[];
  workMode: 'REMOTE' | 'PHYSICAL';
  city: string;
  locality: string;
  taskType: TaskType;
  startDateIso: string;
  deadlineIso: string;
  estimatedDurationHours: number;
  budgetMinInr: number;
  budgetMaxInr: number;
  workerCount: number;
  requiredVerificationTier: VerificationTier;
  attachments: string[];
  applicationDeadlineIso: string;
  status: 'OPEN' | 'IN_REVIEW' | 'ASSIGNED' | 'COMPLETED' | 'CANCELLED' | 'REJECTED_POLICY';
  applicantCount: number;
  createdAt: string;
  isDemonstrationData?: boolean;
}

export interface TaskApplication {
  applicationId: string;
  taskId: string;
  taskTitle?: string;
  workerId: string;
  workerName?: string;
  coverNote: string;
  proposedStartIso: string;
  status: 'SUBMITTED' | 'SHORTLISTED' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';
  quotation?: {
    quotationId: string;
    amountInr: number;
    deliveryDays: number;
    scopeSummary: string;
    version: number;
    status: 'ACTIVE' | 'REVISED' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
  };
  createdAt: string;
  isDemonstrationData?: boolean;
}

export interface BookingRecord {
  bookingId: string;
  customerId: string;
  workerId: string;
  workerName?: string;
  customerName?: string;
  sourceType: 'SERVICE' | 'TASK' | 'BUSINESS_SHIFT';
  sourceId: string;
  title: string;
  agreedAmountInr: number;
  commissionPct: number;
  commissionInr: number;
  workerNetInr: number;
  scopeVersion: number;
  workMode: 'REMOTE' | 'PHYSICAL';
  scheduledStartIso: string;
  scheduledEndIso: string;
  locationSummary: string;
  meetingUrl: string;
  physicalCheckInAt?: string;
  physicalCheckOutAt?: string;
  status: BookingStatus;
  paymentState: 'UNPAID' | 'SIMULATED_DEMO' | 'CAPTURED' | 'REFUNDED';
  createdAt: string;
  isDemonstrationData?: boolean;
}

export interface ReviewRecord {
  reviewId: string;
  bookingId: string;
  reviewerId: string;
  reviewerName?: string;
  revieweeId: string;
  reviewerRole: 'CUSTOMER' | 'WORKER';
  overallRating: number;
  qualityRating: number;
  punctualityRating: number;
  communicationRating: number;
  professionalismRating: number;
  comment: string;
  customerPortfolioAuthorized: boolean;
  photoUrls: string[];
  createdAt: string;
  isDemonstrationData?: boolean;
}

export interface SettlementSummary {
  currency: 'INR';
  totalCompletedWorkValueInr: number;
  grossEarningsInr: number;
  platformCommissionInr: number;
  applicableDeductionsInr: number;
  refundAdjustmentsInr: number;
  pendingSettlementInr: number;
  pendingEligibilityInr: number;
  eligibleAwaitingPayoutInr: number;
  heldInDisputeInr: number;
  settledAmountInr: number;
}

export interface SettlementRecord {
  settlementId: string;
  bookingId: string;
  workerId: string;
  grossInr: number;
  commissionInr: number;
  netPayableInr: number;
  providerTransferRef: string;
  status: 'PENDING_ELIGIBILITY' | 'ELIGIBLE' | 'PROCESSING' | 'SETTLED' | 'HELD_DISPUTE' | 'FAILED';
  settledAt: string;
  createdAt: string;
  isDemonstrationData?: boolean;
}

export interface DisputeRecord {
  disputeId: string;
  bookingId: string;
  openedByUserId: string;
  reasonCode: string;
  description: string;
  status: 'OPEN' | 'UNDER_REVIEW' | 'ESCALATED' | 'RESOLVED_REFUND' | 'RESOLVED_RELEASE' | 'CLOSED';
  resolutionSummary: string;
  createdAt: string;
  isDemonstrationData?: boolean;
}

export interface BusinessAccount {
  businessId: string;
  orgName: string;
  gstinMasked: string;
  city: string;
  subscriptionPlan: string;
  verificationStatus: string;
  members: Array<{ memberId: string; name: string; email: string; orgRole: string; status: string }>;
  isDemonstrationData?: boolean;
}

export interface BusinessRequirement {
  requirementId: string;
  businessId: string;
  title: string;
  categoryId: string;
  headcount: number;
  shiftSummary: string;
  city: string;
  budgetPerWorkerInr: number;
  status: string;
  createdAt: string;
  isDemonstrationData?: boolean;
}

export interface CityZone {
  zoneId: string;
  cityName: string;
  stateName: string;
  physicalEnabled: boolean;
  digitalEnabled: boolean;
  launchPhase: 'PILOT' | 'EXPANSION' | 'INACTIVE';
}

export interface CommissionRule {
  ruleId: string;
  categoryId: string;
  engineType: 'SERVICE' | 'TASK' | 'BUSINESS';
  commissionPct: number;
  active: boolean;
}

export interface FeatureFlagRecord {
  flagKey: string;
  enabled: boolean;
}

export interface NotificationRecord {
  notificationId: string;
  eventType: string;
  subject: string;
  status: 'QUEUED' | 'SENT' | 'READ' | 'FAILED';
  createdAt: string;
}

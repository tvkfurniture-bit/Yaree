import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createDemoDataset } from '../api/demoAdapter';
import { callGasEndpoint, getPublicFrontendConfig } from '../api/gasClient';
import type {
  CompleteOnboardingPayload,
  CreateServiceBookingPayload,
  CreateTaskPayload,
  RequestOtpResponse,
  VerifyOtpResponse,
} from '../types/api';
import type {
  AppMode,
  AppRoute,
  AvailabilitySettings,
  AvailabilitySlot,
  BookingRecord,
  BookingStatus,
  BusinessAccount,
  BusinessRequirement,
  CityZone,
  CommissionRule,
  DisputeRecord,
  DynamicCategory,
  FeatureFlagRecord,
  NotificationRecord,
  ReviewRecord,
  ServiceListing,
  SettlementRecord,
  SettlementSummary,
  SkillItem,
  SupportedLocale,
  TaskApplication,
  TaskListing,
  UserAccount,
  WorkerProfile,
  WorkMode,
  WorkspaceGroup,
} from '../types/domain';
import { createClientId, previewCommissionBreakdown, slugifyText } from '../utils/formatters';
import { validateAvailabilitySlot, validateTaskPostInput } from '../utils/validators';

const STORAGE_KEYS = {
  locale: 'hireme_pref_locale',
  sessionToken: 'hireme_session_token',
  demoState: 'hireme_demo_state_v1',
};

export interface ToastNotice {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

export interface SearchFilterState {
  keyword: string;
  city: string;
  categoryId: string;
  workMode: '' | WorkMode;
}

interface AppContextValue {
  effectiveMode: AppMode;
  authMode: 'email-otp' | 'email-and-sms-otp';
  gasExecUrl: string;
  route: AppRoute;
  workspaceGroup: WorkspaceGroup;
  selectedProfileSlug: string;
  locale: SupportedLocale;
  currentUser: UserAccount | null;
  sessionToken: string;
  onboardingRequired: boolean;
  isLoading: boolean;
  toast: ToastNotice | null;
  searchFilters: SearchFilterState;
  selectedServiceForModal: ServiceListing | null;
  bookingTargetService: ServiceListing | null;
  isTaskPostModalOpen: boolean;

  // Domain Collections
  categories: DynamicCategory[];
  skills: SkillItem[];
  workers: WorkerProfile[];
  services: ServiceListing[];
  tasks: TaskListing[];
  applications: TaskApplication[];
  bookings: BookingRecord[];
  reviews: ReviewRecord[];
  availability: AvailabilitySettings;
  availabilitySlots: AvailabilitySlot[];
  settlementSummary: SettlementSummary;
  settlements: SettlementRecord[];
  disputes: DisputeRecord[];
  businessAccounts: BusinessAccount[];
  businessRequirements: BusinessRequirement[];
  cityZones: CityZone[];
  commissionRules: CommissionRule[];
  featureFlags: FeatureFlagRecord[];
  notifications: NotificationRecord[];

  // Actions
  navigate: (route: AppRoute, options?: { profileSlug?: string }) => void;
  setLocale: (locale: SupportedLocale) => void;
  setSearchFilters: (patch: Partial<SearchFilterState>) => void;
  openServiceModal: (service: ServiceListing | null) => void;
  openBookingModal: (service: ServiceListing | null) => void;
  setTaskPostModalOpen: (open: boolean) => void;
  showToast: (text: string, tone?: 'success' | 'error' | 'info') => void;
  clearToast: () => void;

  // Auth Actions
  requestOtp: (email: string) => Promise<RequestOtpResponse>;
  verifyOtp: (challengeId: string, email: string, otpCode: string) => Promise<VerifyOtpResponse>;
  completeOnboarding: (payload: CompleteOnboardingPayload) => Promise<void>;
  enterDemoWorkspace: (persona: 'WORKER' | 'CUSTOMER' | 'ADMIN') => void;
  signOut: () => Promise<void>;

  // Interactive Marketplace Actions
  toggleGlobalAvailability: (nextValue: boolean) => Promise<void>;
  updateAvailabilitySettings: (patch: Partial<AvailabilitySettings>) => Promise<void>;
  addAvailabilitySlot: (slot: Omit<AvailabilitySlot, 'slotId'>) => Promise<void>;
  updateWorkerProfile: (patch: Partial<WorkerProfile>) => Promise<void>;
  publishWorkerService: (serviceInput: Omit<ServiceListing, 'serviceId' | 'workerId' | 'active' | 'moderationStatus'>) => Promise<void>;
  createCustomerTask: (payload: CreateTaskPayload) => Promise<TaskListing>;
  submitTaskApplication: (taskId: string, coverNote: string, quoteAmountInr: number, deliveryDays: number) => Promise<void>;
  createServiceBooking: (payload: CreateServiceBookingPayload) => Promise<BookingRecord>;
  transitionBookingStatus: (bookingId: string, nextStatus: BookingStatus) => Promise<void>;
  submitBookingReview: (bookingId: string, overallRating: number, comment: string, authorizePortfolio: boolean) => Promise<void>;
  openDispute: (bookingId: string, reasonCode: string, description: string) => Promise<void>;
  adminUpsertCategory: (category: Omit<DynamicCategory, 'categoryId' | 'slug'> & { categoryId?: string }) => Promise<void>;
  adminToggleCityZone: (cityName: string, physicalEnabled: boolean) => Promise<void>;
  adminToggleFeatureFlag: (flagKey: string, enabled: boolean) => Promise<void>;
  adminUpdateCommissionPct: (engineType: 'SERVICE' | 'TASK' | 'BUSINESS', pct: number) => Promise<void>;
  resetDemoWorkspace: () => void;
}

const AppStoreContext = createContext<AppContextValue | null>(null);

function deriveWorkspaceGroup(route: AppRoute): WorkspaceGroup {
  if (route.startsWith('worker-')) return 'WORKER';
  if (route.startsWith('customer-')) return 'CUSTOMER';
  if (route.startsWith('admin-')) return 'ADMIN';
  return 'PUBLIC';
}

function parseInitialHash(): { route: AppRoute; profileSlug: string } {
  if (typeof window === 'undefined') return { route: 'home', profileSlug: '' };
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { route: 'home', profileSlug: '' };
  if (hash.startsWith('p/')) {
    return { route: 'public-profile', profileSlug: hash.slice(2) };
  }
  return { route: hash as AppRoute, profileSlug: '' };
}

export const AppStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const publicCfg = useMemo(() => getPublicFrontendConfig(), []);
  const initialHash = useMemo(() => parseInitialHash(), []);
  const initialDemo = useMemo(() => createDemoDataset(), []);

  const [route, setRoute] = useState<AppRoute>(initialHash.route || 'home');
  const [selectedProfileSlug, setSelectedProfileSlug] = useState<string>(initialHash.profileSlug);
  const [locale, setLocaleState] = useState<SupportedLocale>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEYS.locale) : null;
    return saved === 'hi-IN' || saved === 'bn-IN' ? saved : 'en-IN';
  });

  const [sessionToken, setSessionToken] = useState<string>(() =>
    typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEYS.sessionToken) || '' : ''
  );
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [onboardingRequired, setOnboardingRequired] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const [searchFilters, setSearchFiltersState] = useState<SearchFilterState>({
    keyword: '',
    city: '',
    categoryId: '',
    workMode: '',
  });
  const [selectedServiceForModal, setSelectedServiceForModal] = useState<ServiceListing | null>(null);
  const [bookingTargetService, setBookingTargetService] = useState<ServiceListing | null>(null);
  const [isTaskPostModalOpen, setTaskPostModalOpen] = useState<boolean>(false);

  // Domain State
  const [categories, setCategories] = useState<DynamicCategory[]>(initialDemo.categories);
  const [skills] = useState<SkillItem[]>(initialDemo.skills);
  const [workers, setWorkers] = useState<WorkerProfile[]>(initialDemo.workers);
  const [services, setServices] = useState<ServiceListing[]>(initialDemo.services);
  const [tasks, setTasks] = useState<TaskListing[]>(initialDemo.tasks);
  const [applications, setApplications] = useState<TaskApplication[]>(initialDemo.applications);
  const [bookings, setBookings] = useState<BookingRecord[]>(initialDemo.bookings);
  const [reviews, setReviews] = useState<ReviewRecord[]>(initialDemo.reviews);
  const [availability, setAvailability] = useState<AvailabilitySettings>(initialDemo.availability);
  const [availabilitySlots, setAvailabilitySlots] = useState<AvailabilitySlot[]>(initialDemo.availabilitySlots);
  const [settlementSummary] = useState<SettlementSummary>(initialDemo.settlementSummary);
  const [settlements] = useState<SettlementRecord[]>(initialDemo.settlements);
  const [disputes, setDisputes] = useState<DisputeRecord[]>(initialDemo.disputes);
  const [businessAccounts] = useState<BusinessAccount[]>(initialDemo.businessAccounts);
  const [businessRequirements] = useState<BusinessRequirement[]>(initialDemo.businessRequirements);
  const [cityZones, setCityZones] = useState<CityZone[]>(initialDemo.cityZones);
  const [commissionRules, setCommissionRules] = useState<CommissionRule[]>(initialDemo.commissionRules);
  const [featureFlags, setFeatureFlags] = useState<FeatureFlagRecord[]>(initialDemo.featureFlags);
  const [notifications] = useState<NotificationRecord[]>([
    {
      notificationId: 'DEMO_NTF_1',
      eventType: 'APPLICATION_SHORTLISTED',
      subject: 'Demo Notice: Your spreadsheet quotation was shortlisted by Nandini Textiles MSME.',
      status: 'SENT',
      createdAt: '2026-12-15T09:10:00.000Z',
    },
  ]);

  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseInitialHash();
      setRoute(parsed.route || 'home');
      if (parsed.profileSlug) setSelectedProfileSlug(parsed.profileSlug);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (publicCfg.effectiveMode === 'live') {
      void (async () => {
        try {
          const catData = await callGasEndpoint<{ categories: DynamicCategory[] }>(
            'api.v1.categories.list',
            {}
          );
          if (catData?.categories) setCategories(catData.categories);
          const srvData = await callGasEndpoint<{ items: ServiceListing[] }>('api.v1.services.listPublic', {});
          if (srvData?.items) setServices(srvData.items);
          const tskData = await callGasEndpoint<{ items: TaskListing[] }>('api.v1.tasks.listOpen', {});
          if (tskData?.items) setTasks(tskData.items);
          if (sessionToken) {
            const sess = await callGasEndpoint<{ user: UserAccount; onboardingRequired: boolean }>(
              'api.v1.auth.session',
              {},
              { sessionToken }
            );
            setCurrentUser(sess.user);
            setOnboardingRequired(sess.onboardingRequired);
          }
        } catch {
          // Errors surface when user triggers authenticated actions
        }
      })();
    }
  }, [publicCfg.effectiveMode, sessionToken]);

  const showToast = (text: string, tone: 'success' | 'error' | 'info' = 'info') => {
    setToast({ id: createClientId('TST'), text, tone });
  };

  const clearToast = () => setToast(null);

  const navigate = (nextRoute: AppRoute, options?: { profileSlug?: string }) => {
    setRoute(nextRoute);
    if (options?.profileSlug) {
      setSelectedProfileSlug(options.profileSlug);
      window.location.hash = `#/p/${options.profileSlug}`;
    } else {
      window.location.hash = nextRoute === 'home' ? '#/' : `#/${nextRoute}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setLocale = (nextLocale: SupportedLocale) => {
    setLocaleState(nextLocale);
    window.localStorage.setItem(STORAGE_KEYS.locale, nextLocale);
    showToast(`Display language set to ${nextLocale}`, 'info');
  };

  const setSearchFilters = (patch: Partial<SearchFilterState>) => {
    setSearchFiltersState((prev) => ({ ...prev, ...patch }));
  };

  const requestOtp = async (email: string): Promise<RequestOtpResponse> => {
    if (publicCfg.effectiveMode === 'live') {
      return callGasEndpoint<RequestOtpResponse>('api.v1.auth.requestOtp', {
        identifier: email,
        channel: 'EMAIL',
      });
    }
    return {
      challengeId: createClientId('DEMO_OTP'),
      channel: 'EMAIL',
      maskedTarget: email.replace(/(^.{2})[^@]+(@.*$)/, '$1***$2'),
      expiresAtUtc: new Date(Date.now() + 10 * 60000).toISOString(),
      resendCooldownSeconds: 60,
    };
  };

  const verifyOtp = async (
    challengeId: string,
    email: string,
    otpCode: string
  ): Promise<VerifyOtpResponse> => {
    if (publicCfg.effectiveMode === 'live') {
      const res = await callGasEndpoint<VerifyOtpResponse>('api.v1.auth.verifyOtp', {
        challengeId,
        identifier: email,
        otpCode,
      });
      setSessionToken(res.sessionToken);
      window.localStorage.setItem(STORAGE_KEYS.sessionToken, res.sessionToken);
      setCurrentUser(res.user);
      setOnboardingRequired(res.onboardingRequired);
      return res;
    }

    const demoUser = { ...initialDemo.demoUsers[0], email, isDemonstrationData: true };
    setCurrentUser(demoUser);
    setOnboardingRequired(false);
    showToast('Signed in to Demonstration Mode (no live OTP dispatched).', 'info');
    return {
      sessionToken: 'DEMO_SESSION',
      expiresAtUtc: new Date(Date.now() + 86400000).toISOString(),
      onboardingRequired: false,
      user: demoUser,
    };
  };

  const completeOnboarding = async (payload: CompleteOnboardingPayload): Promise<void> => {
    if (publicCfg.effectiveMode === 'live') {
      const res = await callGasEndpoint<{ user: UserAccount }>(
        'api.v1.auth.completeOnboarding',
        payload,
        { sessionToken, locale }
      );
      setCurrentUser(res.user);
      setOnboardingRequired(false);
      showToast('Onboarding complete. Welcome to HIREME!', 'success');
      return;
    }
    setOnboardingRequired(false);
    showToast('Demo onboarding completed.', 'success');
  };

  const enterDemoWorkspace = (persona: 'WORKER' | 'CUSTOMER' | 'ADMIN') => {
    if (persona === 'ADMIN') {
      setCurrentUser(initialDemo.demoUsers[1]);
      navigate('admin-overview');
      showToast('Viewing Demonstration Admin Console (sample data).', 'info');
      return;
    }
    setCurrentUser(initialDemo.demoUsers[0]);
    if (persona === 'WORKER') {
      navigate('worker-dashboard');
      showToast('Viewing Demonstration Worker Workspace (Priya Sengupta · Demo).', 'info');
    } else {
      navigate('customer-dashboard');
      showToast('Viewing Demonstration Customer Workspace (sample data).', 'info');
    }
  };

  const signOut = async (): Promise<void> => {
    if (publicCfg.effectiveMode === 'live' && sessionToken) {
      try {
        await callGasEndpoint('api.v1.auth.logout', {}, { sessionToken });
      } catch {
        // Clear local session regardless
      }
    }
    setSessionToken('');
    window.localStorage.removeItem(STORAGE_KEYS.sessionToken);
    setCurrentUser(null);
    setOnboardingRequired(false);
    navigate('home');
    showToast('Signed out.', 'info');
  };

  const toggleGlobalAvailability = async (nextValue: boolean): Promise<void> => {
    setAvailability((prev) => ({ ...prev, globalAvailable: nextValue }));
    setWorkers((prev) =>
      prev.map((w) =>
        w.userId === (currentUser?.userId || 'DEMO_USR_PRIYA') ? { ...w, globalAvailable: nextValue } : w
      )
    );
    if (publicCfg.effectiveMode === 'live' && sessionToken) {
      await callGasEndpoint('api.v1.availability.updateGlobal', { globalAvailable: nextValue }, { sessionToken });
    }
    showToast(`Availability switched ${nextValue ? 'ON' : 'OFF'}.`, 'success');
  };

  const updateAvailabilitySettings = async (patch: Partial<AvailabilitySettings>): Promise<void> => {
    setAvailability((prev) => ({ ...prev, ...patch }));
    if (publicCfg.effectiveMode === 'live' && sessionToken) {
      await callGasEndpoint('api.v1.availability.updateGlobal', patch, { sessionToken });
    }
    showToast('Availability preferences saved.', 'success');
  };

  const addAvailabilitySlot = async (slot: Omit<AvailabilitySlot, 'slotId'>): Promise<void> => {
    const check = validateAvailabilitySlot(slot, availabilitySlots);
    if (!check.valid) {
      const firstErr = Object.values(check.errors)[0];
      showToast(firstErr, 'error');
      throw new Error(firstErr);
    }
    const created: AvailabilitySlot = { ...slot, slotId: createClientId('SLT') };
    setAvailabilitySlots((prev) => [...prev, created]);
    if (publicCfg.effectiveMode === 'live' && sessionToken) {
      await callGasEndpoint('api.v1.availability.upsertSlots', { slots: [slot] }, { sessionToken });
    }
    showToast('Availability time slot added.', 'success');
  };

  const updateWorkerProfile = async (patch: Partial<WorkerProfile>): Promise<void> => {
    const targetId = currentUser?.userId || 'DEMO_USR_PRIYA';
    setWorkers((prev) => prev.map((w) => (w.userId === targetId ? { ...w, ...patch } : w)));
    if (publicCfg.effectiveMode === 'live' && sessionToken) {
      await callGasEndpoint('api.v1.profiles.upsertMine', patch, { sessionToken });
    }
    showToast('Worker profile updated.', 'success');
  };

  const publishWorkerService = async (
    serviceInput: Omit<ServiceListing, 'serviceId' | 'workerId' | 'active' | 'moderationStatus'>
  ): Promise<void> => {
    const workerId = currentUser?.userId || 'DEMO_USR_PRIYA';
    const workerProfile = workers.find((w) => w.userId === workerId) || workers[0];
    const created: ServiceListing = {
      ...serviceInput,
      serviceId: createClientId('SRV'),
      workerId,
      active: true,
      moderationStatus: 'APPROVED',
      coverImageUrl: serviceInput.coverImageUrl || './images/category-placeholder.svg',
      workerSummary: {
        userId: workerProfile.userId,
        slug: workerProfile.slug,
        displayName: workerProfile.displayName,
        headline: workerProfile.headline,
        city: workerProfile.city,
        avatarUrl: workerProfile.avatarUrl,
        verificationTier: workerProfile.verificationTier,
        ratingAvg: workerProfile.ratingAvg,
        ratingCount: workerProfile.ratingCount,
      },
      isDemonstrationData: publicCfg.effectiveMode === 'demo',
    };
    setServices((prev) => [created, ...prev]);
    if (publicCfg.effectiveMode === 'live' && sessionToken) {
      await callGasEndpoint('api.v1.services.upsertMine', serviceInput, { sessionToken });
    }
    showToast('Service listing published.', 'success');
  };

  const createCustomerTask = async (payload: CreateTaskPayload): Promise<TaskListing> => {
    const validation = validateTaskPostInput(payload);
    if (!validation.valid) {
      const msg = Object.values(validation.errors)[0];
      showToast(msg, 'error');
      throw new Error(msg);
    }

    if (publicCfg.effectiveMode === 'live' && sessionToken) {
      const res = await callGasEndpoint<{ task: TaskListing }>(
        'api.v1.tasks.create',
        payload,
        { sessionToken, idempotencyKey: createClientId('IDEM'), locale }
      );
      setTasks((prev) => [res.task, ...prev]);
      showToast('Task published to marketplace.', 'success');
      return res.task;
    }

    const created: TaskListing = {
      taskId: createClientId('DEMO_TSK'),
      customerId: currentUser?.userId || 'DEMO_CUST',
      customerDisplayName: currentUser?.fullName || 'Demo Customer',
      categoryId: payload.categoryId,
      title: payload.title,
      description: payload.description,
      requiredSkillIds: payload.requiredSkillIds || [],
      workMode: payload.workMode,
      city: payload.workMode === 'REMOTE' ? 'ALL_INDIA' : payload.city,
      locality: payload.locality || '',
      taskType: payload.taskType,
      startDateIso: payload.startDateIso,
      deadlineIso: payload.deadlineIso,
      estimatedDurationHours: payload.estimatedDurationHours,
      budgetMinInr: payload.budgetMinInr,
      budgetMaxInr: payload.budgetMaxInr,
      workerCount: payload.workerCount,
      requiredVerificationTier: payload.requiredVerificationTier,
      attachments: payload.attachmentNames || [],
      applicationDeadlineIso: payload.deadlineIso,
      status: 'OPEN',
      applicantCount: 0,
      createdAt: new Date().toISOString(),
      isDemonstrationData: true,
    };
    setTasks((prev) => [created, ...prev]);
    showToast('Demonstration task posted locally (not a live listing).', 'success');
    return created;
  };

  const submitTaskApplication = async (
    taskId: string,
    coverNote: string,
    quoteAmountInr: number,
    deliveryDays: number
  ): Promise<void> => {
    const task = tasks.find((t) => t.taskId === taskId);
    const created: TaskApplication = {
      applicationId: createClientId('APP'),
      taskId,
      taskTitle: task?.title || 'Task',
      workerId: currentUser?.userId || 'DEMO_USR_PRIYA',
      workerName: currentUser?.fullName || 'Priya Sengupta (Demo)',
      coverNote,
      proposedStartIso: new Date().toISOString(),
      status: 'SUBMITTED',
      quotation: {
        quotationId: createClientId('QOT'),
        amountInr: quoteAmountInr,
        deliveryDays,
        scopeSummary: coverNote,
        version: 1,
        status: 'ACTIVE',
      },
      createdAt: new Date().toISOString(),
      isDemonstrationData: publicCfg.effectiveMode === 'demo',
    };
    setApplications((prev) => [created, ...prev]);
    setTasks((prev) =>
      prev.map((t) => (t.taskId === taskId ? { ...t, applicantCount: t.applicantCount + 1 } : t))
    );
    if (publicCfg.effectiveMode === 'live' && sessionToken) {
      await callGasEndpoint(
        'api.v1.applications.submit',
        { taskId, coverNote, quoteAmountInr, deliveryDays },
        { sessionToken, idempotencyKey: createClientId('IDEM') }
      );
    }
    showToast('Application & quotation submitted.', 'success');
  };

  const createServiceBooking = async (payload: CreateServiceBookingPayload): Promise<BookingRecord> => {
    const service = services.find((s) => s.serviceId === payload.serviceId);
    if (!service) throw new Error('Service not found');

    if (publicCfg.effectiveMode === 'live' && sessionToken) {
      const res = await callGasEndpoint<{ booking: BookingRecord }>(
        'api.v1.bookings.createFromService',
        payload,
        { sessionToken, idempotencyKey: createClientId('IDEM') }
      );
      setBookings((prev) => [res.booking, ...prev]);
      showToast('Booking request created.', 'success');
      return res.booking;
    }

    const gross = service.priceInr * payload.quantity;
    const rule = commissionRules.find((r) => r.engineType === 'SERVICE') || { commissionPct: 10 };
    const money = previewCommissionBreakdown(gross, rule.commissionPct);

    const simulated: BookingRecord = {
      bookingId: createClientId('DEMO_BKG'),
      customerId: currentUser?.userId || 'DEMO_CUST',
      workerId: service.workerId,
      workerName: service.workerSummary?.displayName || 'Demo Worker',
      customerName: currentUser?.fullName || 'Demo Customer',
      sourceType: 'SERVICE',
      sourceId: service.serviceId,
      title: service.title,
      agreedAmountInr: money.grossInr,
      commissionPct: money.commissionPct,
      commissionInr: money.commissionInr,
      workerNetInr: money.workerNetInr,
      scopeVersion: 1,
      workMode: payload.workMode,
      scheduledStartIso: payload.scheduledStartIso,
      scheduledEndIso: payload.scheduledStartIso,
      locationSummary: payload.workMode === 'PHYSICAL' ? payload.locationSummary : 'Remote / Online',
      meetingUrl: '',
      status: 'REQUEST_CREATED',
      paymentState: 'SIMULATED_DEMO',
      createdAt: new Date().toISOString(),
      isDemonstrationData: true,
    };
    setBookings((prev) => [simulated, ...prev]);
    showToast('Simulated demo booking created (no real payment processed).', 'success');
    return simulated;
  };

  const transitionBookingStatus = async (bookingId: string, nextStatus: BookingStatus): Promise<void> => {
    setBookings((prev) =>
      prev.map((b) =>
        b.bookingId === bookingId
          ? {
              ...b,
              status: nextStatus === 'CUSTOMER_CONFIRMED' ? 'SETTLEMENT_ELIGIBLE' : nextStatus,
            }
          : b
      )
    );
    if (publicCfg.effectiveMode === 'live' && sessionToken) {
      await callGasEndpoint('api.v1.bookings.transitionState', { bookingId, nextStatus }, { sessionToken });
    }
    showToast(`Booking status updated to ${nextStatus}.`, 'success');
  };

  const submitBookingReview = async (
    bookingId: string,
    overallRating: number,
    comment: string,
    authorizePortfolio: boolean
  ): Promise<void> => {
    const booking = bookings.find((b) => b.bookingId === bookingId);
    if (!booking) return;
    const rev: ReviewRecord = {
      reviewId: createClientId('REV'),
      bookingId,
      reviewerId: currentUser?.userId || 'DEMO_CUST',
      reviewerName: currentUser?.fullName || 'Demo Reviewer',
      revieweeId: booking.workerId,
      reviewerRole: 'CUSTOMER',
      overallRating,
      qualityRating: overallRating,
      punctualityRating: overallRating,
      communicationRating: overallRating,
      professionalismRating: overallRating,
      comment,
      customerPortfolioAuthorized: authorizePortfolio,
      photoUrls: [],
      createdAt: new Date().toISOString(),
      isDemonstrationData: publicCfg.effectiveMode === 'demo',
    };
    setReviews((prev) => [rev, ...prev]);
    if (publicCfg.effectiveMode === 'live' && sessionToken) {
      await callGasEndpoint(
        'api.v1.reviews.submit',
        { bookingId, overallRating, comment, customerPortfolioAuthorized: authorizePortfolio },
        { sessionToken }
      );
    }
    showToast('Review submitted.', 'success');
  };

  const openDispute = async (bookingId: string, reasonCode: string, description: string): Promise<void> => {
    const created: DisputeRecord = {
      disputeId: createClientId('DSP'),
      bookingId,
      openedByUserId: currentUser?.userId || 'DEMO_USER',
      reasonCode,
      description,
      status: 'OPEN',
      resolutionSummary: '',
      createdAt: new Date().toISOString(),
      isDemonstrationData: publicCfg.effectiveMode === 'demo',
    };
    setDisputes((prev) => [created, ...prev]);
    setBookings((prev) => prev.map((b) => (b.bookingId === bookingId ? { ...b, status: 'DISPUTED' } : b)));
    if (publicCfg.effectiveMode === 'live' && sessionToken) {
      await callGasEndpoint('api.v1.disputes.open', { bookingId, reasonCode, description }, { sessionToken });
    }
    showToast('Dispute logged and settlement placed on hold.', 'info');
  };

  const adminUpsertCategory = async (
    category: Omit<DynamicCategory, 'categoryId' | 'slug'> & { categoryId?: string }
  ): Promise<void> => {
    const slug = slugifyText(category.name);
    if (category.categoryId) {
      setCategories((prev) =>
        prev.map((c) => (c.categoryId === category.categoryId ? { ...c, ...category, slug } : c))
      );
    } else {
      const created: DynamicCategory = {
        ...category,
        categoryId: createClientId('CAT'),
        slug,
      };
      setCategories((prev) => [...prev, created]);
    }
    if (publicCfg.effectiveMode === 'live' && sessionToken) {
      await callGasEndpoint('api.v1.categories.adminUpsert', category, { sessionToken });
    }
    showToast(`Dynamic category "${category.name}" saved.`, 'success');
  };

  const adminToggleCityZone = async (cityName: string, physicalEnabled: boolean): Promise<void> => {
    setCityZones((prev) =>
      prev.map((z) =>
        z.cityName === cityName
          ? { ...z, physicalEnabled, launchPhase: physicalEnabled ? 'PILOT' : 'EXPANSION' }
          : z
      )
    );
    if (publicCfg.effectiveMode === 'live' && sessionToken) {
      await callGasEndpoint('api.v1.admin.toggleCityZone', { cityName, physicalEnabled }, { sessionToken });
    }
    showToast(`${cityName} physical operations ${physicalEnabled ? 'activated' : 'paused'}.`, 'success');
  };

  const adminToggleFeatureFlag = async (flagKey: string, enabled: boolean): Promise<void> => {
    setFeatureFlags((prev) => prev.map((f) => (f.flagKey === flagKey ? { ...f, enabled } : f)));
    if (publicCfg.effectiveMode === 'live' && sessionToken) {
      await callGasEndpoint('api.v1.admin.updateFeatureFlag', { flagKey, enabled }, { sessionToken });
    }
    showToast(`Feature flag ${flagKey} set to ${String(enabled)}.`, 'success');
  };

  const adminUpdateCommissionPct = async (
    engineType: 'SERVICE' | 'TASK' | 'BUSINESS',
    pct: number
  ): Promise<void> => {
    setCommissionRules((prev) =>
      prev.map((r) => (r.engineType === engineType ? { ...r, commissionPct: pct } : r))
    );
    if (publicCfg.effectiveMode === 'live' && sessionToken) {
      await callGasEndpoint('api.v1.admin.updateCommissionRule', { engineType, commissionPct: pct }, { sessionToken });
    }
    showToast(`${engineType} commission rule updated to ${pct}%.`, 'success');
  };

  const resetDemoWorkspace = () => {
    const fresh = createDemoDataset();
    setCategories(fresh.categories);
    setWorkers(fresh.workers);
    setServices(fresh.services);
    setTasks(fresh.tasks);
    setApplications(fresh.applications);
    setBookings(fresh.bookings);
    setReviews(fresh.reviews);
    setAvailability(fresh.availability);
    setAvailabilitySlots(fresh.availabilitySlots);
    setDisputes(fresh.disputes);
    setCityZones(fresh.cityZones);
    setCommissionRules(fresh.commissionRules);
    setFeatureFlags(fresh.featureFlags);
    showToast('Demonstration dataset reset to defaults.', 'info');
  };

  // Suppress unused setter warnings cleanly while keeping live loading ready
  void setIsLoading;

  const value: AppContextValue = {
    effectiveMode: publicCfg.effectiveMode,
    authMode: publicCfg.authMode,
    gasExecUrl: publicCfg.gasExecUrl,
    route,
    workspaceGroup: deriveWorkspaceGroup(route),
    selectedProfileSlug,
    locale,
    currentUser,
    sessionToken,
    onboardingRequired,
    isLoading,
    toast,
    searchFilters,
    selectedServiceForModal,
    bookingTargetService,
    isTaskPostModalOpen,
    categories,
    skills,
    workers,
    services,
    tasks,
    applications,
    bookings,
    reviews,
    availability,
    availabilitySlots,
    settlementSummary,
    settlements,
    disputes,
    businessAccounts,
    businessRequirements,
    cityZones,
    commissionRules,
    featureFlags,
    notifications,
    navigate,
    setLocale,
    setSearchFilters,
    openServiceModal: setSelectedServiceForModal,
    openBookingModal: setBookingTargetService,
    setTaskPostModalOpen,
    showToast,
    clearToast,
    requestOtp,
    verifyOtp,
    completeOnboarding,
    enterDemoWorkspace,
    signOut,
    toggleGlobalAvailability,
    updateAvailabilitySettings,
    addAvailabilitySlot,
    updateWorkerProfile,
    publishWorkerService,
    createCustomerTask,
    submitTaskApplication,
    createServiceBooking,
    transitionBookingStatus,
    submitBookingReview,
    openDispute,
    adminUpsertCategory,
    adminToggleCityZone,
    adminToggleFeatureFlag,
    adminUpdateCommissionPct,
    resetDemoWorkspace,
  };

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
};

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppStoreProvider');
  }
  return ctx;
}

import { useAppStore } from '../stores/appStore';
import type { UserRole } from '../types/domain';

const ADMIN_ROLES: UserRole[] = [
  'SUPER_ADMIN',
  'CATEGORY_MANAGER',
  'VERIFICATION_MANAGER',
  'SUPPORT_AGENT',
  'FINANCE_MANAGER',
];

export function useAuth() {
  const {
    effectiveMode,
    authMode,
    currentUser,
    sessionToken,
    onboardingRequired,
    requestOtp,
    verifyOtp,
    completeOnboarding,
    enterDemoWorkspace,
    signOut,
  } = useAppStore();

  const roles = currentUser?.roles || [];
  const hasRole = (role: UserRole): boolean =>
    roles.includes('SUPER_ADMIN') || roles.includes(role);

  return {
    isAuthenticated: Boolean(currentUser),
    hasLiveSession: Boolean(sessionToken) && effectiveMode === 'live',
    currentUser,
    onboardingRequired,
    authMode,
    effectiveMode,
    hasRole,
    isWorker: hasRole('WORKER'),
    isCustomer: hasRole('CUSTOMER') || hasRole('BUSINESS_CUSTOMER'),
    isBusinessCustomer: hasRole('BUSINESS_CUSTOMER'),
    isAdmin: ADMIN_ROLES.some((r) => roles.includes(r)),
    requestOtp,
    verifyOtp,
    completeOnboarding,
    enterDemoWorkspace,
    signOut,
  };
}

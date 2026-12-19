import React, { useEffect } from 'react';
import { ToastHost } from '../components/DemoNoticeBanner';
import { BookingModal } from '../features/BookingModal';
import { ServiceDetailModal } from '../features/ServiceDetailModal';
import { TaskPostModal } from '../features/TaskPostModal';
import { useAuth } from '../hooks/useAuth';
import { PublicLayout } from '../layouts/PublicLayout';
import { WorkspaceLayout } from '../layouts/WorkspaceLayout';
import { AdminPages } from '../pages/admin/AdminPages';
import { BookingsPage } from '../pages/booking/BookingsPage';
import { BusinessSolutionsPage } from '../pages/business/BusinessPages';
import {
  CustomerDashboardPage,
  CustomerDiscoverWorkersPage,
  CustomerMyTasksPage,
  CustomerPaymentsPage,
  CustomerReviewsPage,
  CustomerSettingsPage,
} from '../pages/customer/CustomerWorkspacePages';
import { BrowseTasksPage } from '../pages/discover/BrowseTasksPage';
import { ExploreServicesPage } from '../pages/discover/ExploreServicesPage';
import { FindProfessionalsPage } from '../pages/discover/FindProfessionalsPage';
import {
  BecomeWorkerPage,
  HowItWorksPage,
  SignInPage,
} from '../pages/discover/InfoAndAuthPages';
import { PublicProfilePage } from '../pages/discover/PublicProfilePage';
import { EarningsPage } from '../pages/earnings/EarningsPage';
import { HomePage } from '../pages/home/HomePage';
import { WorkerDashboardPage } from '../pages/worker/WorkerDashboardPage';
import {
  WorkerApplicationsPage,
  WorkerAvailabilityPage,
  WorkerAvailableTasksPage,
  WorkerPortfolioPage,
  WorkerProfileEditPage,
  WorkerReviewsPage,
  WorkerServicesPage,
  WorkerSettingsPage,
} from '../pages/worker/WorkerWorkspacePages';
import { AppStoreProvider, useAppStore } from '../stores/appStore';
import type { AdminRoute } from '../types/domain';

const AppContent: React.FC = () => {
  const { route, workspaceGroup, effectiveMode } = useAppStore();
  const { isAuthenticated, onboardingRequired } = useAuth();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [route]);

  const renderPublicView = () => {
    switch (route) {
      case 'explore-services':
        return <ExploreServicesPage />;
      case 'find-professionals':
        return <FindProfessionalsPage />;
      case 'browse-tasks':
        return <BrowseTasksPage />;
      case 'how-it-works':
        return <HowItWorksPage />;
      case 'become-worker':
        return <BecomeWorkerPage />;
      case 'business-solutions':
        return <BusinessSolutionsPage />;
      case 'sign-in':
        return <SignInPage />;
      case 'public-profile':
        return <PublicProfilePage />;
      case 'home':
      default:
        return <HomePage />;
    }
  };

  const renderWorkspaceView = () => {
    if (effectiveMode === 'live' && (!isAuthenticated || onboardingRequired)) {
      return <SignInPage />;
    }

    switch (route) {
      // Worker (11)
      case 'worker-dashboard':
        return <WorkerDashboardPage />;
      case 'worker-profile':
        return <WorkerProfileEditPage />;
      case 'worker-services':
        return <WorkerServicesPage />;
      case 'worker-tasks':
        return <WorkerAvailableTasksPage />;
      case 'worker-applications':
        return <WorkerApplicationsPage />;
      case 'worker-bookings':
        return <BookingsPage roleView="WORKER" />;
      case 'worker-availability':
        return <WorkerAvailabilityPage />;
      case 'worker-portfolio':
        return <WorkerPortfolioPage />;
      case 'worker-earnings':
        return <EarningsPage />;
      case 'worker-reviews':
        return <WorkerReviewsPage />;
      case 'worker-settings':
        return <WorkerSettingsPage />;

      // Customer (7)
      case 'customer-dashboard':
        return <CustomerDashboardPage />;
      case 'customer-discover':
        return <CustomerDiscoverWorkersPage />;
      case 'customer-tasks':
        return <CustomerMyTasksPage />;
      case 'customer-bookings':
        return <BookingsPage roleView="CUSTOMER" />;
      case 'customer-payments':
        return <CustomerPaymentsPage />;
      case 'customer-reviews':
        return <CustomerReviewsPage />;
      case 'customer-settings':
        return <CustomerSettingsPage />;

      // Admin (12)
      case 'admin-overview':
      case 'admin-users':
      case 'admin-categories':
      case 'admin-services':
      case 'admin-tasks':
      case 'admin-bookings':
      case 'admin-transactions':
      case 'admin-settlements':
      case 'admin-verification':
      case 'admin-disputes':
      case 'admin-reports':
      case 'admin-configuration':
        return <AdminPages route={route as AdminRoute} />;

      default:
        return <HomePage />;
    }
  };

  return (
    <>
      {workspaceGroup === 'PUBLIC' ? (
        <PublicLayout>{renderPublicView()}</PublicLayout>
      ) : (
        <WorkspaceLayout>{renderWorkspaceView()}</WorkspaceLayout>
      )}
      <ServiceDetailModal />
      <BookingModal />
      <TaskPostModal />
      <ToastHost />
    </>
  );
};

export const App: React.FC = () => (
  <AppStoreProvider>
    <AppContent />
  </AppStoreProvider>
);

export default App;

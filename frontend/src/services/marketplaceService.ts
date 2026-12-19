import type {
  ServiceSearchFilters,
  TaskSearchFilters,
  WorkerSearchFilters,
} from '../types/api';
import type {
  AvailabilitySettings,
  DynamicCategory,
  ServiceListing,
  SupportedLocale,
  TaskListing,
  WorkerProfile,
} from '../types/domain';

export function getParentCategories(categories: DynamicCategory[]): DynamicCategory[] {
  return categories
    .filter((c) => c.active && !c.parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getChildCategories(
  categories: DynamicCategory[],
  parentId?: string
): DynamicCategory[] {
  return categories
    .filter((c) => c.active && (parentId ? c.parentId === parentId : Boolean(c.parentId)))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getCategoryName(categories: DynamicCategory[], categoryId: string): string {
  return categories.find((c) => c.categoryId === categoryId)?.name || 'General';
}

function getCategoryScopeIds(categories: DynamicCategory[], categoryId: string): Set<string> {
  const ids = new Set<string>([categoryId]);
  categories.forEach((c) => {
    if (c.parentId === categoryId) {
      ids.add(c.categoryId);
    }
  });
  return ids;
}

export function filterServices(
  services: ServiceListing[],
  categories: DynamicCategory[],
  filters: ServiceSearchFilters
): ServiceListing[] {
  const keyword = String(filters.keyword || '').trim().toLowerCase();
  const city = String(filters.city || '').trim().toLowerCase();
  const scopeIds = filters.categoryId ? getCategoryScopeIds(categories, filters.categoryId) : null;

  return services.filter((s) => {
    if (!s.active || s.moderationStatus !== 'APPROVED') return false;
    if (scopeIds && !scopeIds.has(s.categoryId)) return false;
    if (filters.serviceMode && s.serviceMode !== 'BOTH' && s.serviceMode !== filters.serviceMode) {
      return false;
    }
    if (city && s.serviceMode !== 'REMOTE' && !s.city.toLowerCase().includes(city)) {
      if (!s.workerSummary?.city.toLowerCase().includes(city)) return false;
    }
    if (filters.maxPriceInr && filters.maxPriceInr > 0 && s.priceInr > filters.maxPriceInr) {
      return false;
    }
    if (keyword) {
      const hay = [
        s.title,
        s.description,
        s.city,
        s.workerSummary?.displayName || '',
        s.workerSummary?.headline || '',
        getCategoryName(categories, s.categoryId),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(keyword)) return false;
    }
    return true;
  });
}

export function filterWorkers(
  workers: WorkerProfile[],
  filters: WorkerSearchFilters
): WorkerProfile[] {
  const keyword = String(filters.keyword || '').trim().toLowerCase();
  const city = String(filters.city || '').trim().toLowerCase();

  return workers.filter((w) => {
    if (!w.isPublic) return false;
    if (filters.onlyAvailableNow && !w.globalAvailable) return false;
    if (filters.workMode && !w.workModes.includes(filters.workMode)) return false;
    if (city && !w.city.toLowerCase().includes(city) && !w.locality.toLowerCase().includes(city)) {
      return false;
    }
    if (keyword) {
      const skillText = w.skills.map((s) => s.name).join(' ');
      const hay = [w.displayName, w.headline, w.bio, w.city, w.locality, skillText]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(keyword)) return false;
    }
    return true;
  });
}

export function filterTasks(
  tasks: TaskListing[],
  categories: DynamicCategory[],
  filters: TaskSearchFilters
): TaskListing[] {
  const keyword = String(filters.keyword || '').trim().toLowerCase();
  const city = String(filters.city || '').trim().toLowerCase();
  const scopeIds = filters.categoryId ? getCategoryScopeIds(categories, filters.categoryId) : null;

  return tasks.filter((t) => {
    if (t.status !== 'OPEN') return false;
    if (scopeIds && !scopeIds.has(t.categoryId)) return false;
    if (filters.workMode && t.workMode !== filters.workMode) return false;
    if (filters.taskType && t.taskType !== filters.taskType) return false;
    if (city && t.workMode === 'PHYSICAL' && !t.city.toLowerCase().includes(city)) {
      return false;
    }
    if (keyword) {
      const hay = [t.title, t.description, t.city, t.locality, getCategoryName(categories, t.categoryId)]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(keyword)) return false;
    }
    return true;
  });
}

export function matchTasksForWorker(
  tasks: TaskListing[],
  workerProfile: WorkerProfile | undefined,
  availability: AvailabilitySettings
): TaskListing[] {
  const workerCity = (workerProfile?.city || '').toLowerCase();
  const workerSkillIds = new Set((workerProfile?.skills || []).map((s) => s.skillId));

  return tasks
    .filter((t) => {
      if (t.status !== 'OPEN') return false;
      if (!availability.workModes.includes(t.workMode)) return false;
      if (t.workMode === 'PHYSICAL' && workerCity && t.city.toLowerCase() !== workerCity) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      const aScore = a.requiredSkillIds.filter((id) => workerSkillIds.has(id)).length;
      const bScore = b.requiredSkillIds.filter((id) => workerSkillIds.has(id)).length;
      return bScore - aScore;
    });
}

export interface LocalizedUiStrings {
  heroHeadline: string;
  heroSubheading: string;
  ctaFindWork: string;
  ctaHirePros: string;
  searchPlaceholder: string;
  locationPlaceholder: string;
  searchButton: string;
}

const LOCALE_STRINGS: Record<SupportedLocale, LocalizedUiStrings> = {
  'en-IN': {
    heroHeadline: 'Turn Your Time Into Opportunity.',
    heroSubheading:
      'Discover work, showcase your skills and connect with people who need your services.',
    ctaFindWork: 'Find Work',
    ctaHirePros: 'Hire Professionals',
    searchPlaceholder: 'Service or skill (e.g. Excel, Plumbing, Design)',
    locationPlaceholder: 'City or Remote (e.g. Kolkata, All India)',
    searchButton: 'Search',
  },
  'hi-IN': {
    heroHeadline: 'अपने समय को अवसर में बदलें।',
    heroSubheading:
      'काम खोजें, अपने कौशल दिखाएं और उन लोगों से जुड़ें जिन्हें आपकी सेवाओं की आवश्यकता है।',
    ctaFindWork: 'काम खोजें',
    ctaHirePros: 'प्रोफेशनल चुनें',
    searchPlaceholder: 'सेवा या कौशल (जैसे Excel, प्लंबिंग, डिज़ाइन)',
    locationPlaceholder: 'शहर या रिमोट (जैसे कोलकाता, ऑल इंडिया)',
    searchButton: 'खोजें',
  },
  'bn-IN': {
    heroHeadline: 'আপনার সময়কে সুযোগে পরিণত করুন।',
    heroSubheading:
      'কাজ খুঁজুন, আপনার দক্ষতা তুলে ধরুন এবং যাদের আপনার সেবা প্রয়োজন তাদের সাথে যুক্ত হন।',
    ctaFindWork: 'কাজ খুঁজুন',
    ctaHirePros: 'দক্ষ কর্মী খুঁজুন',
    searchPlaceholder: 'সেবা বা দক্ষতা (যেমন Excel, প্লাম্বিং, ডিজাইন)',
    locationPlaceholder: 'শহর বা রিমোট (যেমন কলকাতা, সারা ভারত)',
    searchButton: 'খুঁজুন',
  },
};

export function getLocalizedStrings(locale: SupportedLocale): LocalizedUiStrings {
  return LOCALE_STRINGS[locale] || LOCALE_STRINGS['en-IN'];
}

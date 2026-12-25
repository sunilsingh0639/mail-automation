export interface JobPreference {
  id: number;
  jobTitles: string[];
  locations: string[];
  keywords: string[];
  excludeKeywords: string[];
  jobTypes: string[];
  minExperienceYears: number;
  maxExperienceYears: number;
  autoApplyEnabled: boolean;
  dailyApplicationLimit: number;
}

export interface HiringPost {
  id: number;
  title: string;
  companyName: string;
  location?: string;
  jobType?: string;
  description?: string;
  contactEmail?: string;
  sourceUrl?: string;
  source: string;
  status: string;
  createdDate: string;
}

export interface DiscoveredJob {
  id: number;
  hiringPostId?: number;
  title: string;
  companyName: string;
  location?: string;
  jobType?: string;
  description?: string;
  contactEmail?: string;
  sourceUrl?: string;
  matchScore: number;
  matchReasons: string[];
  status: string;
  createdDate: string;
}

export interface JobApplication {
  id: number;
  discoveredJobId: number;
  recipientEmail: string;
  companyName: string;
  jobTitle: string;
  subject: string;
  status: string;
  messageId?: string;
  errorMessage?: string;
  triggerType: string;
  createdDate: string;
  sentDate?: string;
}

export interface AutomationSettings {
  isEnabled: boolean;
  setupCompleted: boolean;
  scheduleCron: string;
  maxDailyApplications: number;
  requireApprovalBeforeSend: boolean;
  notificationEmail?: string;
}

export interface AutomationLog {
  id: number;
  event: string;
  level: string;
  message: string;
  details?: string;
  jobTitle?: string;
  companyName?: string;
  hangfireJobId?: string;
  createdDate: string;
}

export interface AutomationDashboard {
  isEnabled: boolean;
  setupCompleted: boolean;
  totalHiringPosts: number;
  totalDiscoveredJobs: number;
  pendingApprovals: number;
  totalApplications: number;
  sentApplications: number;
  failedApplications: number;
  todayApplications: number;
  recentHiringPosts: HiringPost[];
  recentDiscoveredJobs: DiscoveredJob[];
  recentApplications: JobApplication[];
}

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminAutomationUserSummary {
  userId: number;
  userEmail: string;
  userFullName: string;
  automationEnabled: boolean;
  totalHiringPosts: number;
  totalDiscoveredJobs: number;
  totalApplications: number;
  sentApplications: number;
  lastActivityDate?: string;
}

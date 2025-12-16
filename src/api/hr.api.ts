import api from "../api/axiosInstance";

export type ExperienceLevel = "0-1" | "1-3" | "3-5" | "5-8" | "8+";
export type JobType =
  | "full_time"
  | "part_time"
  | "freelance"
  | "temporary"
  | "internship"
  | "apprenticeship";
export type WorkMode = "onsite" | "remote" | "hybrid" | "work from home" | "field work";
export type ApplyType = "internal" | "external";
export type JobStatus = "draft" | "published" | "closed" | "archived";

export type HrJob = {
  _id: string;
  title: string;
  description: string;
  location: string;
  jobType: JobType;
  workMode: WorkMode;
  experienceLevel?: ExperienceLevel;
  skills?: string[];
  responsibilities?: string[];
  requirements?: string[];
  minSalary?: number;
  maxSalary?: number;
  salaryCurrency?: string;
  applyType: ApplyType;
  applyUrl?: string | null;
  companyName?: string | null;
  companyId?: string | null;
  isFeatured?: boolean;
  status?: JobStatus;
  expiryDate?: string | null;
  totalViews?: number;
  totalApplications?: number;
  createdAt?: string;
};

export type UpsertJobDto = {
  title: string;
  description: string;
  location: string;
  jobType: JobType;
  workMode: WorkMode;
  experienceLevel?: ExperienceLevel;
  skills?: string[];
  responsibilities?: string[];
  requirements?: string[];
  minSalary?: number;
  maxSalary?: number;
  salaryCurrency?: string;
  applyType: ApplyType;
  applyUrl?: string | null;
  companyName?: string | null;
  status?: JobStatus;
  expiryDate?: string | null;
  companyId?: string | null;
  isFeatured?: boolean;
};

export type MyJobsStats = {
  total: number;
  published: number;
  draft: number;
  closed: number;
  archived: number;
  views: number;
  apps: number;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type FetchMyHrJobsParams = {
  page: number;
  limit: number;
  q?: string;

  // existing backend filters
  status?: "active" | "expired";
  isFeatured?: "true" | "false";

  // ✅ NEW: tabs filter (requires backend support)
  jobStatus?: JobStatus; // published/draft/closed/archived
};

export type FetchMyHrJobsResponse = {
  success: boolean;
  jobs: HrJob[];
  stats: MyJobsStats;
  pagination: Pagination;
};

// helper: avoid sending empty params
function buildMyJobsParams(params: FetchMyHrJobsParams) {
  return {
    page: params.page,
    limit: params.limit,
    ...(params.q ? { q: params.q } : {}),
    ...(params.status ? { status: params.status } : {}),
    ...(params.isFeatured ? { isFeatured: params.isFeatured } : {}),
    ...(params.jobStatus ? { jobStatus: params.jobStatus } : {}),
  };
}

// ✅ returns jobs + pagination + stats (unwrapped from RESULT)
export async function fetchMyHrJobs(params: FetchMyHrJobsParams): Promise<FetchMyHrJobsResponse> {
  const res = await api.get("/jobs/my", { params: buildMyJobsParams(params) });
  return res.data.RESULT as FetchMyHrJobsResponse;
}

// keep your existing APIs:
export async function fetchJobById(id: string): Promise<HrJob> {
  const res = await api.get(`/jobs/${id}`);
  return (res.data?.RESULT?.job ?? res.data?.RESULT ?? res.data) as HrJob;
}

export async function createJob(payload: UpsertJobDto) {
  const res = await api.post("/jobs/create-jobs", payload);
  return res.data;
}

export async function updateJob(id: string, payload: UpsertJobDto) {
  const res = await api.patch(`/jobs/${id}`, payload);
  return res.data;
}

export async function closeJob(id: string) {
  const res = await api.patch(`/jobs/${id}/close`);
  return res.data;
}

export async function archiveJob(id: string) {
  const res = await api.delete(`/jobs/${id}`);
  return res.data;
}

export async function createBulkJobs(payload: UpsertJobDto[]) {
  const res = await api.post("/jobs/create-bulkjobs", payload);
  return res.data;
}

// increments job view count
export async function incrementJobView(id: string) {
    const res = await api.post(`/jobs/${id}/view`, null);
    return res.data;
  }
  
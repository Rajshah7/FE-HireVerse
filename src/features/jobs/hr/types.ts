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
  responsibilities?: string[];
  requirements?: string[];
  skills?: string[];

  experienceLevel?: ExperienceLevel;
  jobType: JobType;
  location: string;
  workMode: WorkMode;

  minSalary?: number;
  maxSalary?: number;
  salaryCurrency?: string;

  applyType: ApplyType;
  applyUrl?: string | null;

  companyName?: string | null;

  // ✅ add these (present in schema + create API)
  companyId?: string | { _id: string; name?: string; logo?: string } | null;
  isFeatured?: boolean;

  status?: JobStatus;
  expiryDate?: string | null;

  totalViews?: number;
  totalApplications?: number;
  createdAt?: string;
};

export type UpsertJobFormValues = {
  title: string;
  description: string;

  responsibilities: { value: string }[];
  requirements: { value: string }[];
  skills: { value: string }[];

  experienceLevel?: ExperienceLevel;
  jobType: JobType;
  location: string;
  workMode: WorkMode;

  minSalary?: number;
  maxSalary?: number;
  salaryCurrency?: string;

  applyType: ApplyType;
  applyUrl?: string | null;

  companyName?: string | null;

  // ✅ add these (create API body)
  companyId?: string | null;
  isFeatured?: boolean;

  expiryDate?: string | null;

  // Optional: keep only if your backend supports it in create/update
  status?: JobStatus;
};

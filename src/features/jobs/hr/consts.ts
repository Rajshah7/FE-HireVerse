import type { ExperienceLevel, JobType, WorkMode } from "./types";

export const JOB_TYPES: JobType[] = [
  "full_time",
  "part_time",
  "freelance",
  "temporary",
  "internship",
  "apprenticeship",
];

export const WORK_MODES: WorkMode[] = ["onsite", "remote", "hybrid", "work from home", "field work"];

export const EXPERIENCE_LEVELS: ExperienceLevel[] = ["0-1", "1-3", "3-5", "5-8", "8+"];

export const SALARY_CURRENCIES = ["inr", "usd", "eur"] as const;

export function labelizeEnum(v: string) {
  return v.replaceAll("_", " ");
}

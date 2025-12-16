import type { HrJob } from "./hr.api";     // adjust path
import type { Job } from "../types/job.types";  // adjust path

export function mapHrJobToJob(j: HrJob): Job {
  return {
    // ids/strings you already have
    _id: j._id,
    title: j.title,
    description: j.description,
    location: j.location,
    jobType: j.jobType,
    workMode: j.workMode,
    experienceLevel: j.experienceLevel,
    skills: j.skills ?? [],
    responsibilities: j.responsibilities ?? [],
    requirements: j.requirements ?? [],
    minSalary: j.minSalary,
    maxSalary: j.maxSalary,
    salaryCurrency: j.salaryCurrency,
    applyType: j.applyType,
    applyUrl: j.applyUrl ?? null,
    companyName: j.companyName ?? null,
    companyId: j.companyId ?? null,
    isFeatured: j.isFeatured ?? false,
    createdAt: j.createdAt,

    // ✅ required by your FE Job type (fill defaults)
    isActive: true,
    isApproved: true,
    updatedAt: j.createdAt, // or null if your type allows it
  } as Job;
}

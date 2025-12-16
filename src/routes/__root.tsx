"use client";

import {
  createRootRoute,
  Outlet,
  useMatchRoute,
  useNavigate,
  useSearch,
} from "@tanstack/react-router";
import { useEffect } from "react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import JobDetailsPanel from "../features/home/components/jobCardFeatured/JobDetailsPanel/JobDetailsPanel";
import { useJobDetailsPanel } from "../features/home/components/jobCardFeatured/JobDetailsPanel/useJobDetailsPanel";

import { fetchJobById } from "../api/hr.api";
import type { HrJob } from "../api/hr.api";
import type { Job } from "../types/job.types";

function hrJobToJob(hrJob: HrJob): Job {
  return {
    ...(hrJob as any),
    isActive: true,
    isApproved: true,
    updatedAt: hrJob.createdAt ?? new Date().toISOString(),
  } as Job;
}

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  const matchRoute = useMatchRoute();
  const isAuthRoute = matchRoute({ to: "/auth", fuzzy: true });

  const navigate = useNavigate();

  // ✅ IMPORTANT: strict:false so this works on ANY page (no active match required)
  const looseSearch = useSearch({ strict: false });
  const jobId = (looseSearch as any).jobId as string | undefined;

  const { job, isOpen, openPanel, closePanel } = useJobDetailsPanel();

  // ✅ Open panel when jobId exists in URL (refresh/share works)
  useEffect(() => {
    if (!jobId) return;

    fetchJobById(jobId)
      .then((hrJob) => openPanel(hrJobToJob(hrJob)))
      .catch(() => {
        // invalid id => remove from URL (works on any route)
        navigate({
          to: ".",
          search: (prev) => ({ ...(prev as any), jobId: undefined }),
          replace: true,
        });
      });
  }, [jobId, openPanel, navigate]);

  // ✅ Close panel AND clear jobId from URL (solves "same job not opening again")
  const handleClose = () => {
    closePanel();
    navigate({
      to: ".",
      search: (prev) => ({ ...(prev as any), jobId: undefined }),
      replace: true,
    });
  };

  return (
    <>
      {!isAuthRoute && <Navbar />}

      <Outlet />

      <JobDetailsPanel job={job} open={isOpen} onClose={handleClose} />

      {!isAuthRoute && <Footer />}
    </>
  );
}

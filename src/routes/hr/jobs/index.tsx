// src/routes/hr/jobs.tsx
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useAuthStore } from "../../../context/authStore";
import HrManageJobsPage from "../../../features/jobs/pages/HrManageJobsPage";

export const Route = createFileRoute("/hr/jobs/")({
  beforeLoad: ({ location }) => {
    const user = useAuthStore.getState().user;

    if (!user) {
      throw redirect({ to: "/auth/login", search: { redirect: location.href } });
    }

    const type = (user.userType || "").toLowerCase();
    const isHR = type === "hr" || type === "admin";
    if (!isHR) throw redirect({ to: "/" });
  },
  component: HrManageJobsPage,
});

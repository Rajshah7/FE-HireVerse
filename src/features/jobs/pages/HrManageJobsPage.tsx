import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Briefcase, Search, Sparkles, Eye, Users, Plus, Upload } from "lucide-react";
import { useHrManageJobs } from "../hr/useHrMangeJobs";
import JobUpsertDrawer from "../hr/JobUpsertDrawer";
import type { HrJob } from "../hr/types";
import BulkJobsUploadDialog from "../hr/BulkJobsDialog";

import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Badge } from "../../../components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "../../../components/ui/tabs";
import { Skeleton } from "../../../components/ui/skeleton";

function LocalSkeletonStyles() {
  return (
    <style>
      {`
        @keyframes localSkeletonShimmer {
          100% { transform: translateX(100%); }
        }
        .local-skeleton {
          position: relative;
          overflow: hidden;
          background: rgba(180,180,180,0.35) !important;
        }
        .local-skeleton::after {
          content: "";
          position: absolute;
          inset: 0;
          transform: translateX(-100%);
          animation: localSkeletonShimmer 2s infinite;
          background: linear-gradient(
            90deg,
            rgba(180,180,180,0),
            rgba(255,255,255,0.45),
            rgba(180,180,180,0)
          );
        }
      `}
    </style>
  );
}

function statusBadge(status?: string) {
  const s = status ?? "published";
  if (s === "draft") return "bg-slate-100 text-slate-700";
  if (s === "closed") return "bg-red-50 text-red-700";
  if (s === "archived") return "bg-zinc-100 text-zinc-700";
  return "bg-emerald-50 text-emerald-700";
}

function getPageItems(page: number, totalPages: number) {
  const tp = Math.max(1, totalPages || 1);
  const current = Math.min(Math.max(1, page), tp);

  const set = new Set<number>();
  set.add(1);
  set.add(tp);
  for (let p = current - 1; p <= current + 1; p++) {
    if (p >= 1 && p <= tp) set.add(p);
  }

  const pages = Array.from(set).sort((a, b) => a - b);
  const out: Array<number | "…"> = [];
  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    const prev = pages[i - 1];
    if (i > 0 && p - prev > 1) out.push("…");
    out.push(p);
  }
  return out;
}

/* --------- Skeleton Blocks (custom shimmer) --------- */
function HeaderSkeleton() {
  return (
    <div className="relative overflow-hidden rounded-3xl border bg-white p-6 shadow-sm mb-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3 items-start">
          <Skeleton className="local-skeleton h-11 w-11 rounded-2xl" />
          <div className="space-y-2">
            <Skeleton className="local-skeleton h-8 w-56" />
            <Skeleton className="local-skeleton h-4 w-80" />
          </div>
        </div>
        <div className="flex gap-2">
          <Skeleton className="local-skeleton h-10 w-32 rounded-2xl" />
          <Skeleton className="local-skeleton h-10 w-32 rounded-2xl" />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="rounded-2xl border bg-white/70 backdrop-blur p-4">
            <Skeleton className="local-skeleton h-3 w-16 mb-3" />
            <Skeleton className="local-skeleton h-7 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

function FiltersSkeleton() {
  return (
    <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between mb-4">
      <Skeleton className="local-skeleton h-10 w-full md:max-w-md rounded-2xl" />
      <div className="flex gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="local-skeleton h-10 w-24 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

function JobCardSkeleton() {
  return (
    <div className="group rounded-3xl border bg-white shadow-sm overflow-hidden">
      <Skeleton className="local-skeleton h-1 w-full rounded-none" />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <Skeleton className="local-skeleton h-5 w-56" />
            <Skeleton className="local-skeleton h-4 w-64" />
          </div>
          <Skeleton className="local-skeleton h-6 w-24 rounded-full" />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Skeleton className="local-skeleton h-9 w-20 rounded-2xl" />
          <Skeleton className="local-skeleton h-9 w-20 rounded-2xl" />
          <Skeleton className="local-skeleton h-9 w-24 rounded-2xl" />
        </div>

        <Skeleton className="local-skeleton mt-4 h-3 w-56" />
      </div>
    </div>
  );
}

function JobsGridSkeleton() {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <JobCardSkeleton key={i} />
      ))}
    </div>
  );
}

function PaginationSkeleton() {
  return (
    <div className="mt-8">
      <Skeleton className="local-skeleton h-4 w-56 mx-auto mb-3" />
      <div className="flex items-center justify-center gap-2">
        <Skeleton className="local-skeleton h-10 w-20 rounded-2xl" />
        <Skeleton className="local-skeleton h-10 w-10 rounded-2xl" />
        <Skeleton className="local-skeleton h-10 w-10 rounded-2xl" />
        <Skeleton className="local-skeleton h-10 w-10 rounded-2xl" />
        <Skeleton className="local-skeleton h-10 w-20 rounded-2xl" />
      </div>
    </div>
  );
}

/* ---------------- Page ---------------- */
export default function HrManageJobsPage() {
  const {
    jobsQuery,
    jobs,
    stats,
    pagination,

    tab,
    setTab,

    searchText,
    setSearchText,

    page,
    setPage,
    canPrev,
    canNext,
    prevPage,
    nextPage,

    drawerOpen,
    setDrawerOpen,
    editingId,
    setEditingId,
    editingJobQuery,
    openCreate,
    openEdit,
    createMut,
    updateMut,
    closeMut,
    deleteMut,
    bulkCreateMut,
  } = useHrManageJobs();

  const [bulkOpen, setBulkOpen] = useState(false);

  const editingJob = editingJobQuery.data ?? null;
  const submitting = createMut.isPending || updateMut.isPending;
  const busy = closeMut.isPending || deleteMut.isPending || bulkCreateMut.isPending;

  const onSubmitPayload = (payload: any) => {
    if (!editingId) createMut.mutate(payload);
    else updateMut.mutate({ id: editingId, payload });
  };

  const pageItems = useMemo(() => getPageItems(page, pagination.totalPages), [page, pagination.totalPages]);

  // ✅ initial load skeleton
  if (jobsQuery.isLoading) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-gradient-to-b from-slate-50 via-white to-white">
        <LocalSkeletonStyles />
        <div className="max-w-6xl mx-auto p-6">
          <HeaderSkeleton />
          <FiltersSkeleton />
          <JobsGridSkeleton />
          <PaginationSkeleton />
        </div>
      </div>
    );
  }

  if (jobsQuery.isError) return <div className="p-6">Failed to load jobs.</div>;

  // ✅ grayscale “disabled” effect while refetching (page/tab/search)
  const dim = jobsQuery.isFetching;

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gradient-to-b from-slate-50 via-white to-white">
      <LocalSkeletonStyles />
      <div className="max-w-6xl mx-auto p-6">
        <div className="relative overflow-hidden rounded-3xl border bg-white p-6 shadow-sm mb-6">
          <div
            className="absolute inset-0 opacity-70 pointer-events-none"
            style={{
              background:
                "radial-gradient(900px circle at 15% 10%, rgba(99,102,241,.18), transparent 45%), radial-gradient(900px circle at 85% 20%, rgba(16,185,129,.14), transparent 45%)",
            }}
          />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex gap-3 items-start">
              <div className="h-11 w-11 rounded-2xl bg-slate-900 text-white flex items-center justify-center">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Manage Jobs</h1>
                <p className="text-sm text-muted-foreground">
                  Create, edit, close, archive and track performance — fast.
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="rounded-2xl" onClick={() => setBulkOpen(true)} disabled={busy}>
                <Upload className="h-4 w-4 mr-2" /> Bulk Upload
              </Button>

              <Button
                onClick={() => {
                  setEditingId(null);
                  openCreate();
                }}
                className="rounded-2xl"
                disabled={busy}
              >
                <Plus className="h-4 w-4 mr-2" /> Create Job
              </Button>
            </div>
          </div>

          <div className="relative grid grid-cols-2 md:grid-cols-5 gap-3 mt-6">
            <StatCard label="Total" value={stats.total} icon={<Sparkles className="h-4 w-4" />} />
            <StatCard label="Published" value={stats.published} />
            <StatCard label="Closed" value={stats.closed} />
            <StatCard label="Views" value={stats.views} icon={<Eye className="h-4 w-4" />} />
            <StatCard label="Applications" value={stats.apps} icon={<Users className="h-4 w-4" />} />
          </div>
        </div>

        {/* ✅ gray-out while fetching */}
        <div className={dim ? "transition filter grayscale opacity-60 pointer-events-none" : "transition"} /* [web:897] */>
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between mb-4">
            <div className="relative w-full md:max-w-md">
              <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                className="pl-9 rounded-2xl"
                placeholder="Search title, location, skills…"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>

            <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
              <TabsList className="rounded-2xl">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="published">Published</TabsTrigger>
                <TabsTrigger value="draft">Draft</TabsTrigger>
                <TabsTrigger value="closed">Closed</TabsTrigger>
                <TabsTrigger value="archived">Archived</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {jobs.map((job: any) => (
              <JobCard
                key={job._id}
                job={job}
                onEdit={() => openEdit(job._id)}
                onClose={() => closeMut.mutate(job._id)}
                onArchive={() => deleteMut.mutate(job._id)}
                busy={busy}
              />
            ))}
          </div>

          {pagination.totalPages > 1 ? (
            <div className="mt-8">
              <div className="text-sm text-muted-foreground text-center mb-3">
                Page {pagination.page} of {pagination.totalPages} • Total {pagination.total}
                {jobsQuery.isFetching ? " • Fetching..." : ""}
              </div>

              <div className="flex items-center justify-center gap-2">
                <Button variant="outline" className="rounded-2xl" onClick={prevPage} disabled={!canPrev || jobsQuery.isFetching}>
                  Prev
                </Button>

                {pageItems.map((it, idx) =>
                  it === "…" ? (
                    <span key={`e-${idx}`} className="px-2 text-muted-foreground">
                      …
                    </span>
                  ) : (
                    <Button
                      key={it}
                      variant={it === page ? "default" : "outline"}
                      className="rounded-2xl min-w-10"
                      onClick={() => setPage(it)}
                      disabled={jobsQuery.isFetching}
                    >
                      {it}
                    </Button>
                  )
                )}

                <Button variant="outline" className="rounded-2xl" onClick={nextPage} disabled={!canNext || jobsQuery.isFetching}>
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </div>

        <BulkJobsUploadDialog
          open={bulkOpen}
          onOpenChange={setBulkOpen}
          uploading={bulkCreateMut.isPending}
          onUpload={(jobsArr) => {
            bulkCreateMut.mutate(jobsArr, {
              onSuccess: () => setBulkOpen(false),
              onError: (err: any) => alert(err?.message ?? "Bulk upload failed"),
            });
          }}
        />

        <JobUpsertDrawer
          open={drawerOpen}
          onOpenChange={(v) => {
            setDrawerOpen(v);
            if (!v) setEditingId(null);
          }}
          mode={editingId ? "edit" : "create"}
          job={editingJob}
          onSubmitPayload={onSubmitPayload}
          submitting={submitting}
        />
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-white/70 backdrop-blur p-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{label}</span>
        {icon}
      </div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}

function JobCard({
  job,
  onEdit,
  onClose,
  onArchive,
  busy,
}: {
  job: HrJob;
  onEdit: () => void;
  onClose: () => void;
  onArchive: () => void;
  busy: boolean;
}) {
  const status = (job.status ?? "published") as any;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="group rounded-3xl border bg-white shadow-sm hover:shadow-md transition overflow-hidden"
    >
      <div className="h-1 w-full" style={{ background: "linear-gradient(90deg, rgba(99,102,241,1), rgba(16,185,129,1))" }} />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-lg font-semibold capitalize">{job.title}</div>
            <div className="text-sm text-muted-foreground capitalize">
              {job.location} • {job.jobType?.replaceAll("_", " ")} • {job.workMode}
            </div>
          </div>

          <Badge className={`rounded-full ${statusBadge(job.status)}`}>
            {(job.status ?? "published").toUpperCase()}
          </Badge>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" className="rounded-2xl" onClick={onEdit}>
            Edit
          </Button>

          <Button
            variant="outline"
            className="rounded-2xl"
            onClick={onClose}
            disabled={busy || status === "closed" || status === "archived"}
          >
            Close
          </Button>

          <Button
            variant="destructive"
            className="rounded-2xl"
            onClick={onArchive}
            disabled={busy || status === "archived"}
          >
            Archive
          </Button>
        </div>

        <div className="mt-3 text-xs text-muted-foreground">
          Views: {job.totalViews ?? 0} • Applications: {job.totalApplications ?? 0}
        </div>
      </div>
    </motion.div>
  );
}

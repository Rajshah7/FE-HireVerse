import { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createJob,
  fetchJobById,
  fetchMyHrJobs,
  updateJob,
  closeJob,
  archiveJob,
  createBulkJobs,
  type UpsertJobDto,
  type JobStatus,
} from "../../../api/hr.api";

type TabStatus = "all" | JobStatus;

export function useHrManageJobs() {
  const qc = useQueryClient();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // ✅ server-side tab
  const [tab, setTab] = useState<TabStatus>("all");

  // ✅ search with debounce
  const [searchText, setSearchText] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(searchText.trim()), 400);
    return () => clearTimeout(t);
  }, [searchText]); // [web:805]

  // ✅ pagination always enabled
  const [page, setPage] = useState(1);
  const limit = 10;

  // reset page on filters
  useEffect(() => {
    setPage(1);
  }, [debouncedQ, tab]);

  const jobsQuery = useQuery({
    queryKey: ["hr", "jobs", { page, limit, q: debouncedQ, tab }],
    queryFn: () =>
      fetchMyHrJobs({
        page,
        limit,
        q: debouncedQ || undefined,
        // backend must support jobStatus for tabs
        jobStatus: tab === "all" ? undefined : tab,
      } as any),
    placeholderData: keepPreviousData, // smooth page switch [web:705]
    staleTime: 20_000,
    retry: 1,
  });

  const jobs = useMemo(() => jobsQuery.data?.jobs ?? [], [jobsQuery.data]);
  const stats = useMemo(
    () =>
      jobsQuery.data?.stats ?? {
        total: 0,
        published: 0,
        draft: 0,
        closed: 0,
        archived: 0,
        views: 0,
        apps: 0,
      },
    [jobsQuery.data]
  );

  const pagination = useMemo(
    () => jobsQuery.data?.pagination ?? { page, limit, total: 0, totalPages: 1 },
    [jobsQuery.data, page, limit]
  );

  const canPrev = page > 1;
  const canNext = page < (pagination.totalPages || 1);

  const prevPage = () => setPage((p) => Math.max(1, p - 1));
  const nextPage = () => setPage((p) => (canNext ? p + 1 : p));

  // mutations (same as before)
  const createMut = useMutation({
    mutationFn: (payload: any) => createJob(payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["hr", "jobs"] });
      setDrawerOpen(false);
    },
  });

  const updateMut = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => updateJob(id, payload),
    onSuccess: async (_, vars) => {
      await qc.invalidateQueries({ queryKey: ["hr", "jobs"] });
      await qc.invalidateQueries({ queryKey: ["hr", "job", vars.id] });
      setDrawerOpen(false);
      setEditingId(null);
    },
  });

  const closeMut = useMutation({
    mutationFn: (id: string) => closeJob(id),
    onSuccess: async () => qc.invalidateQueries({ queryKey: ["hr", "jobs"] }),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => archiveJob(id),
    onSuccess: async () => qc.invalidateQueries({ queryKey: ["hr", "jobs"] }),
  });

  const bulkCreateMut = useMutation({
    mutationFn: (payload: UpsertJobDto[]) => createBulkJobs(payload),
    onSuccess: async () => qc.invalidateQueries({ queryKey: ["hr", "jobs"] }),
  });

  const openCreate = () => {
    setEditingId(null);
    setDrawerOpen(true);
  };

  const openEdit = async (id: string) => {
    setEditingId(id);
    setDrawerOpen(true);
    await qc.fetchQuery({
      queryKey: ["hr", "job", id],
      queryFn: () => fetchJobById(id),
      staleTime: 5 * 60 * 1000,
    });
  };

  const editingJobQuery = useQuery({
    queryKey: ["hr", "job", editingId],
    queryFn: () => fetchJobById(editingId as string),
    enabled: !!editingId,
    staleTime: 5 * 60 * 1000,
  });

  return {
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
  };
}

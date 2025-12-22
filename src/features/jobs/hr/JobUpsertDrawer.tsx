import { useEffect } from "react";
import {
  useForm,
  useFieldArray,
  type Control,
  type UseFormRegister,
} from "react-hook-form";
import type { HrJob, UpsertJobFormValues } from "./types";
import { EXPERIENCE_LEVELS, JOB_TYPES, WORK_MODES, labelizeEnum } from "./consts";

import { Button } from "../../../components/ui/button";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "../../../components/ui/drawer";
import { Input } from "../../../components/ui/input";
import { Textarea } from "../../../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select";
import { Switch } from "../../../components/ui/switch";
import { Label } from "../../../components/ui/label";
import { Calendar } from "../../../components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../../../components/ui/popover";

import { CalendarIcon } from "lucide-react";
import { format, startOfDay } from "date-fns";
import { cn } from "../../../lib/utils";

function toFieldArray(arr?: string[]) {
  return (arr ?? []).map((v) => ({ value: v }));
}

function fromFieldArray(arr?: { value: string }[]) {
  return (arr ?? []).map((x) => x.value).filter(Boolean);
}

function isoToDate(iso: string | null | undefined): Date | undefined {
  if (!iso) return undefined;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

function dateToIso(d: Date | undefined): string | null {
  if (!d) return null;
  // normalize to local midnight to avoid TZ off‑by‑one
  const local = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return local.toISOString();
}

export default function JobUpsertDrawer({
  open,
  onOpenChange,
  mode,
  job,
  onSubmitPayload,
  submitting,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  mode: "create" | "edit";
  job?: HrJob | null;
  onSubmitPayload: (payload: any) => void;
  submitting: boolean;
}) {
  const form = useForm<UpsertJobFormValues>({
    defaultValues: {
      title: "",
      description: "",
      responsibilities: [{ value: "" }],
      requirements: [{ value: "" }],
      skills: [{ value: "" }],

      experienceLevel: "1-3",
      jobType: "full_time",
      location: "",
      workMode: "onsite",

      applyType: "internal",
      applyUrl: null,

      companyName: null,
      companyId: null,
      isFeatured: false,

      expiryDate: null, // ISO string or null
      salaryCurrency: "inr",
      minSalary: undefined,
      maxSalary: undefined,
    },
    mode: "onChange",
  });

  const { register, control, handleSubmit, watch, setValue, reset, formState } = form;

  const applyType = watch("applyType");
  const minSalary = watch("minSalary");
  const maxSalary = watch("maxSalary");
  const isFeatured = watch("isFeatured");
  const expiryDateIso = watch("expiryDate");
  const expiryDate = isoToDate(expiryDateIso);

  useEffect(() => {
    if (mode === "edit" && job) {
      reset({
        title: job.title ?? "",
        description: job.description ?? "",
        responsibilities: toFieldArray(job.responsibilities),
        requirements: toFieldArray(job.requirements),
        skills: toFieldArray(job.skills),

        experienceLevel: job.experienceLevel ?? "1-3",
        jobType: job.jobType ?? "full_time",
        location: job.location ?? "",
        workMode: job.workMode ?? "onsite",

        applyType: job.applyType ?? "internal",
        applyUrl: job.applyUrl ?? null,

        companyName: job.companyName ?? null,
        companyId: (job.companyId as any)?._id ?? (job.companyId as any) ?? null,
        isFeatured: !!job.isFeatured,

        expiryDate: job.expiryDate ?? null,
        minSalary: job.minSalary,
        maxSalary: job.maxSalary,
        salaryCurrency: job.salaryCurrency ?? "inr",
      });
    }

    if (mode === "create") {
      reset({
        title: "",
        description: "",
        responsibilities: [{ value: "" }],
        requirements: [{ value: "" }],
        skills: [{ value: "" }],

        experienceLevel: "1-3",
        jobType: "full_time",
        location: "",
        workMode: "onsite",

        applyType: "internal",
        applyUrl: null,

        companyName: null,
        companyId: null,
        isFeatured: false,

        expiryDate: null,
        salaryCurrency: "inr",
        minSalary: undefined,
        maxSalary: undefined,
      });
    }
  }, [mode, job, reset]);

  const submit = handleSubmit((values) => {
    if (values.title.trim().length < 3) return alert("Title must be at least 3 characters.");
    if (values.description.trim().length < 20) return alert("Description must be at least 20 characters.");
    if (values.location.trim().length < 2) return alert("Location is required.");

    if (values.applyType === "external" && !values.applyUrl) {
      return alert("Apply URL is required for external jobs.");
    }

    if (values.minSalary != null && values.maxSalary != null && values.maxSalary < values.minSalary) {
      return alert("Max salary must be >= min salary.");
    }

    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      location: values.location.trim(),

      applyType: values.applyType,
      applyUrl: values.applyType === "external" ? values.applyUrl : null,

      companyId: values.companyId || null,
      companyName: values.companyName || null,

      skills: fromFieldArray(values.skills),
      responsibilities: fromFieldArray(values.responsibilities),
      requirements: fromFieldArray(values.requirements),

      experienceLevel: values.experienceLevel,
      jobType: values.jobType,
      workMode: values.workMode,

      minSalary: values.minSalary,
      maxSalary: values.maxSalary,
      salaryCurrency: values.salaryCurrency,

      expiryDate: values.expiryDate || null,
      isFeatured: !!values.isFeatured,
    };

    onSubmitPayload(payload);
  });

  const today = startOfDay(new Date());

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="h-[92vh]">
        <div className="mx-auto w-full max-w-3xl p-6 overflow-auto">
          <DrawerHeader className="px-0">
            <DrawerTitle className="text-2xl">
              {mode === "create" ? "Create Job" : "Edit Job"}
            </DrawerTitle>
            <p className="text-sm text-muted-foreground">
              This form includes every field your createJob API accepts.
            </p>
          </DrawerHeader>

          <div className="rounded-2xl border bg-gradient-to-br from-indigo-500/10 via-transparent to-emerald-500/10 p-4 mb-6">
            <div className="text-sm text-muted-foreground">
              Salary check: {minSalary ?? "—"} to {maxSalary ?? "—"}
            </div>
            <div className="text-sm text-muted-foreground">
              Featured: {isFeatured ? "Yes" : "No"}
            </div>
          </div>

          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-3">
              <Input placeholder="Title" {...register("title")} />
              <Textarea
                placeholder="Description"
                className="min-h-[140px]"
                {...register("description")}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <Input placeholder="Location" {...register("location")} />
              <Input placeholder="Company name (optional)" {...register("companyName")} />
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <Input placeholder="Company ID (optional)" {...register("companyId")} />

              <div className="rounded-2xl border p-3 flex items-center justify-between">
                <Label className="text-sm">Featured job</Label>
                <Switch
                  checked={!!watch("isFeatured")}
                  onCheckedChange={(v) => setValue("isFeatured", v)}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-3">
              <Select
                value={watch("jobType")}
                onValueChange={(v) => setValue("jobType", v as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Job type" />
                </SelectTrigger>
                <SelectContent>
                  {JOB_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {labelizeEnum(t)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={watch("workMode")}
                onValueChange={(v) => setValue("workMode", v as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Work mode" />
                </SelectTrigger>
                <SelectContent>
                  {WORK_MODES.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={watch("experienceLevel")}
                onValueChange={(v) => setValue("experienceLevel", v as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Experience" />
                </SelectTrigger>
                <SelectContent>
                  {EXPERIENCE_LEVELS.map((x) => (
                    <SelectItem key={x} value={x}>
                      {x}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid md:grid-cols-3 gap-3">
              <Input
                type="number"
                placeholder="Min salary"
                {...register("minSalary", { valueAsNumber: true })}
              />
              <Input
                type="number"
                placeholder="Max salary"
                {...register("maxSalary", { valueAsNumber: true })}
              />

              <Select
                value={watch("salaryCurrency") ?? "inr"}
                onValueChange={(v) => setValue("salaryCurrency", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="inr">INR</SelectItem>
                  <SelectItem value="usd">USD</SelectItem>
                  <SelectItem value="eur">EUR</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <Select
                value={applyType}
                onValueChange={(v) => setValue("applyType", v as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Apply type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="internal">internal</SelectItem>
                  <SelectItem value="external">external</SelectItem>
                </SelectContent>
              </Select>

              <Input
                placeholder="Apply URL (required for external)"
                disabled={applyType !== "external"}
                {...register("applyUrl")}
              />
            </div>

            {/* Updated expiry date picker */}
            <div className="grid md:grid-cols-2 gap-3">
              <div className="rounded-2xl border p-3">
                <Label className="text-sm">Expiry date (optional)</Label>

                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className={cn(
                        "mt-2 w-full justify-start text-left font-normal",
                        !expiryDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {expiryDate ? format(expiryDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>

                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={expiryDate ?? undefined}
                      disabled={(date) => startOfDay(date) < today}
                      onSelect={(d) => {
                        if (!d) return;
                        const picked = startOfDay(d);
                        if (picked < today) return;
                        setValue("expiryDate", dateToIso(picked), { shouldDirty: true });
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>

                <div className="mt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-8 px-2"
                    onClick={() => setValue("expiryDate", null, { shouldDirty: true })}
                  >
                    Clear date
                  </Button>
                </div>
              </div>
            </div>

            <ArrayEditor title="Skills" name="skills" control={control} register={register} />
            <ArrayEditor
              title="Responsibilities"
              name="responsibilities"
              control={control}
              register={register}
            />
            <ArrayEditor
              title="Requirements"
              name="requirements"
              control={control}
              register={register}
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting || !formState.isValid}>
                {submitting ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

function ArrayEditor({
  title,
  name,
  control,
  register,
}: {
  title: string;
  name: "skills" | "responsibilities" | "requirements";
  control: Control<UpsertJobFormValues>;
  register: UseFormRegister<UpsertJobFormValues>;
}) {
  const fa = useFieldArray({ control, name });

  return (
    <div className="rounded-2xl border p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="font-medium">{title}</div>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => fa.append({ value: "" })}
        >
          + Add
        </Button>
      </div>

      <div className="space-y-2">
        {fa.fields.map((field, index) => (
          <div key={field.id} className="flex gap-2">
            <Input
              placeholder={`${title} item`}
              {...register(`${name}.${index}.value` as const)}
            />
            <Button type="button" variant="outline" onClick={() => fa.remove(index)}>
              Remove
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

import { useMemo, useState } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";

import { Button } from "../../../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../../components/ui/dialog";
import { Input } from "../../../components/ui/input";

import type { UpsertJobDto } from "../../../api/hr.api"; // ✅ change to your real path

type ParsedRow = Record<string, any>;

function normKey(k: string) {
  return String(k || "").trim();
}

function toLower(v: any) {
  return String(v ?? "").trim().toLowerCase();
}

function toBool(v: any): boolean {
  const s = toLower(v);
  return s === "true" || s === "1" || s === "yes";
}

function toNum(v: any): number | undefined {
  if (v == null || String(v).trim() === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function splitPipe(v: any): string[] | undefined {
  const s = String(v ?? "").trim();
  if (!s) return undefined;
  return s
    .split("|")
    .map((x) => x.trim())
    .filter(Boolean);
}

function normalizeExpiryDate(v: any): string | null | undefined {
  const s = String(v ?? "").trim();
  if (!s) return null;

  // Accept ISO OR YYYY-MM-DD
  const d = new Date(s.length === 10 ? `${s}T00:00:00.000Z` : s);
  if (Number.isNaN(d.getTime())) return null;

  return d.toISOString();
}

function rowToJob(row: ParsedRow): UpsertJobDto {
  const title = String(row.title ?? "").trim();
  const description = String(row.description ?? "").trim();
  const location = String(row.location ?? "").trim();

  const applyType = (toLower(row.applyType || "internal") as any) || "internal";
  const applyUrl = String(row.applyUrl ?? "").trim() || null;

  const payload: UpsertJobDto = {
    title,
    description,
    location,

    applyType,
    applyUrl: applyType === "external" ? applyUrl : null,

    jobType: (toLower(row.jobType || "full_time") as any) || "full_time",
    workMode: (toLower(row.workMode || "onsite") as any) || "onsite",
    experienceLevel: (String(row.experienceLevel ?? "").trim() as any) || undefined,

    skills: splitPipe(row.skills),
    responsibilities: splitPipe(row.responsibilities),
    requirements: splitPipe(row.requirements),

    salaryCurrency: toLower(row.salaryCurrency || "inr") || "inr",
    minSalary: toNum(row.minSalary),
    maxSalary: toNum(row.maxSalary),

    expiryDate: normalizeExpiryDate(row.expiryDate),

    companyName: String(row.companyName ?? "").trim() || null,
    companyId: String(row.companyId ?? "").trim() || null,
    isFeatured: toBool(row.isFeatured),
  };

  // minimal validation
  if (!payload.title || !payload.description || !payload.location) {
    throw new Error("Each row must have title, description, location.");
  }
  if (payload.applyType === "external" && !payload.applyUrl) {
    throw new Error(`applyUrl is required for external job: ${payload.title}`);
  }

  return payload;
}

async function readExcelRows(file: File): Promise<ParsedRow[]> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" }); // browser-friendly [web:654]
  const sheetName = wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];

  // rows keyed by headers [web:651]
  const json = XLSX.utils.sheet_to_json(ws, { defval: "" }) as ParsedRow[];

  // normalize header keys (trim)
  return json.map((r) => {
    const out: ParsedRow = {};
    for (const [k, v] of Object.entries(r)) out[normKey(k)] = v;
    return out;
  });
}

async function readCsvRows(file: File): Promise<ParsedRow[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => normKey(h),
      complete: (results) => resolve((results.data ?? []) as ParsedRow[]),
      error: (err) => reject(err),
    });
  });
}

export default function BulkJobsUploadDialog({
  open,
  onOpenChange,
  onUpload,
  uploading,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onUpload: (jobs: UpsertJobDto[]) => void;
  uploading: boolean;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const preview = useMemo(() => {
    try {
      return rows.slice(0, 5).map(rowToJob);
    } catch {
      return [];
    }
  }, [rows]);

  const parseFile = async () => {
    setError(null);
    setRows([]);

    if (!file) {
      setError("Please choose a file (.csv, .xlsx, .xls).");
      return;
    }

    try {
      const ext = file.name.split(".").pop()?.toLowerCase();

      let parsedRows: ParsedRow[] = [];
      if (ext === "csv") parsedRows = await readCsvRows(file);
      else if (ext === "xlsx" || ext === "xls") parsedRows = await readExcelRows(file);
      else throw new Error("Unsupported file type. Upload .csv, .xlsx or .xls");

      const cleaned = parsedRows.filter((r) =>
        Object.values(r ?? {}).some((v) => String(v ?? "").trim() !== "")
      );

      if (!cleaned.length) throw new Error("No rows found in file.");

      setRows(cleaned);
    } catch (e: any) {
      setError(e?.message ?? "Failed to parse file");
    }
  };

  const upload = () => {
    setError(null);
    try {
      const jobs = rows.map(rowToJob);
      if (!jobs.length) throw new Error("No valid rows found.");
      onUpload(jobs);
    } catch (e: any) {
      setError(e?.message ?? "Invalid data");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !uploading && onOpenChange(v)}>
      {/* ✅ FIX: prevent dialog cut-off by making it scrollable [web:667] */}
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bulk upload jobs</DialogTitle>
          <DialogDescription>
            Upload a CSV or Excel file. Lists must be pipe-separated (example: skills = react|typescript).
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <Input
            type="file"
            accept=".csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            disabled={uploading}
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              setRows([]);
              setError(null);
            }}
          />

          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={parseFile} disabled={!file || uploading}>
              Parse file
            </Button>

            <Button type="button" onClick={upload} disabled={uploading || rows.length === 0}>
              {uploading ? "Uploading..." : `Upload (${rows.length})`}
            </Button>
          </div>

          {error ? <div className="text-sm text-red-600">{error}</div> : null}

          {rows.length > 0 ? (
            <div className="rounded-xl border p-3">
              <div className="text-sm text-muted-foreground mb-2">
                Parsed {rows.length} rows. Previewing first {Math.min(5, rows.length)}.
              </div>

              {/* ✅ FIX: keep preview from expanding dialog; wrap lines [web:680] */}
              <pre className="text-xs max-h-56 overflow-auto whitespace-pre-wrap break-words bg-slate-50 p-3 rounded-lg">
                {JSON.stringify(preview, null, 2)}
              </pre>
            </div>
          ) : null}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={uploading}
            onClick={() => {
              setFile(null);
              setRows([]);
              setError(null);
              onOpenChange(false);
            }}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

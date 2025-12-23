import { useMemo, useState } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";

import { Button } from "../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Input } from "../../../components/ui/input";

import type { UpsertJobDto } from "../../../api/hr.api";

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

  // FE minimal checks (DB has more validations)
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
  const wb = XLSX.read(buf, { type: "array" });
  const sheetName = wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  const json = XLSX.utils.sheet_to_json(ws, { defval: "" }) as ParsedRow[];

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

async function readJsonRows(file: File): Promise<ParsedRow[]> {
  const text = await file.text();
  return parseJsonToRows(text);
}

function parseJsonToRows(jsonText: string): ParsedRow[] {
  const data = JSON.parse(jsonText);

  const arr: any[] = Array.isArray(data)
    ? data
    : Array.isArray((data as any)?.rows)
      ? (data as any).rows
      : [];

  if (!arr.length) throw new Error("JSON must be an array of rows or { rows: [...] }.");

  return arr.map((r) => {
    const out: ParsedRow = {};
    for (const [k, v] of Object.entries(r ?? {})) out[normKey(k)] = v;
    return out;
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
  const [jsonText, setJsonText] = useState("");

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
      setError("Please choose a file (.csv, .xlsx, .xls, .json).");
      return;
    }

    try {
      const ext = file.name.split(".").pop()?.toLowerCase();

      let parsedRows: ParsedRow[] = [];
      if (ext === "csv") parsedRows = await readCsvRows(file);
      else if (ext === "xlsx" || ext === "xls") parsedRows = await readExcelRows(file);
      else if (ext === "json") parsedRows = await readJsonRows(file);
      else throw new Error("Unsupported file type. Upload .csv, .xlsx, .xls or .json");

      const cleaned = parsedRows.filter((r) =>
        Object.values(r ?? {}).some((v) => String(v ?? "").trim() !== "")
      );
      if (!cleaned.length) throw new Error("No rows found in file.");

      setRows(cleaned);
    } catch (e: any) {
      setError(e?.message ?? "Failed to parse file");
    }
  };

  const parseJson = () => {
    setError(null);
    setRows([]);

    try {
      const parsedRows = parseJsonToRows(jsonText);
      const cleaned = parsedRows.filter((r) =>
        Object.values(r ?? {}).some((v) => String(v ?? "").trim() !== "")
      );
      if (!cleaned.length) throw new Error("No rows found in JSON.");
      setRows(cleaned);
    } catch (e: any) {
      setError(e?.message ?? "Invalid JSON");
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
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bulk upload jobs</DialogTitle>
          <DialogDescription>
            Upload a CSV/Excel/JSON file or paste JSON. For list fields, use pipe-separated strings
            (example: skills = react|typescript). Mongoose validations like required/minlength/maxlength
            and enum constraints are enforced at the DB layer. [web:130][web:141]
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="rounded-xl border p-3 text-sm leading-relaxed">
            <div className="font-medium mb-1">Schema rules (important)</div>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Required: <code>title</code> (3–120 chars), <code>description</code> (20–8000 chars),
                <code>location</code> (2–120 chars). [web:130][web:141]
              </li>
              <li>
                Enums: <code>applyType</code> = internal|external, <code>jobType</code> and{" "}
                <code>workMode</code> must match allowed values, <code>experienceLevel</code> allowed
                values like 0-1, 1-3, 3-5, 5-8, 8+. [web:130]
              </li>
              <li>
                If <code>applyType</code> is <code>external</code>, <code>applyUrl</code> must be a valid URL. [web:130]
              </li>
              <li>
                List fields: <code>skills</code>, <code>responsibilities</code>, <code>requirements</code>:
                in this uploader provide them as <code>"a|b|c"</code> (it will split into arrays).
              </li>
              <li>
                Salary: <code>minSalary</code> and <code>maxSalary</code> must be numbers ≥ 0, and max should be ≥ min. [web:130]
              </li>
            </ul>
          </div>

          <Input
            type="file"
            accept=".csv,.xlsx,.xls,.json,application/json,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            disabled={uploading}
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              setRows([]);
              setError(null);
            }}
          />

          <textarea
            className="w-full min-h-[200px] rounded-md border border-input bg-background px-3 py-2 text-sm"
            placeholder={`Paste JSON here. Example (matches uploader parsing):

[
  {
    "title": "Frontend Developer",
    "description": "Build and maintain React UI for production apps.",

    "location": "Surat, Gujarat",

    "applyType": "internal",

    "jobType": "full_time",
    "workMode": "onsite",
    "experienceLevel": "1-3",

    "skills": "react|typescript|tailwind",
    "responsibilities": "Build reusable UI|Integrate APIs|Fix bugs",
    "requirements": "1+ year React|Good JS fundamentals|Basic Git",

    "minSalary": 600000,
    "maxSalary": 1200000,
    "salaryCurrency": "inr",

    "companyName": "Acme Technologies",
    "companyId": "64b7f9c2e6d0f2c1a1b2c3d5",

    "isFeatured": "true",
    "expiryDate": "2026-02-28"
  },
  {
    "title": "Node.js Backend Engineer",
    "description": "Design REST APIs and optimize MongoDB queries at scale.",

    "location": "Remote",

    "applyType": "external",
    "applyUrl": "https://careers.example.com/jobs/node-backend-engineer",

    "jobType": "full_time",
    "workMode": "remote",
    "experienceLevel": "3-5",

    "skills": "node.js|express|mongodb|jwt",
    "responsibilities": "Build APIs|Write validation|Add indexes",
    "requirements": "3+ years Node.js|MongoDB experience|Security basics",

    "minSalary": 900000,
    "maxSalary": 1800000,
    "salaryCurrency": "inr",

    "companyName": "Byteworks",
    "companyId": "64b7f9c2e6d0f2c1a1b2c3d6",

    "isFeatured": "false",
    "expiryDate": "2026-03-15"
  }
]
`}
            value={jsonText}
            disabled={uploading}
            onChange={(e) => {
              setJsonText(e.target.value);
              setRows([]);
              setError(null);
            }}
          />

          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={parseFile} disabled={!file || uploading}>
              Parse file
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={parseJson}
              disabled={!jsonText.trim() || uploading}
            >
              Parse JSON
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
              setJsonText("");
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

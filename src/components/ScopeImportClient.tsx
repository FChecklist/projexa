"use client";

// R67 D-25 (R-064). The BOQ Excel importer has shipped end to end for months --
// construction-boq-import-service.parseBoqSpreadsheet, POST
// /api/v1/projexa/scope/import and this repo's own proxy -- and the ONLY thing
// missing was a screen. So nothing is built on the parse side here: the
// preview comes from the SAME server parse (?dryRun=1) that the real import
// runs, and PROJEXA gains no XLSX library. A browser-side SheetJS preview would
// have been a second set of rules that can disagree with the one that imports.
import { readScopeHeaders } from "@/lib/scope-list-reads";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { KitObjectScreen } from "@/components/screens/KitObjectScreen";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fetchJson } from "@/lib/fetch-json";
// GUIDED ERRORS (G1): a file that cannot be read, rows that cannot be imported and a refusal from the server are each told in the inline panel
// (what happened, why, what to do), with the file box outlined as the place to fix it. See src/lib/error-guide/g1-faults.ts.
import { FaultPanel } from "@/components/FaultPanel";
import { ActionFailurePanel, type ActionFailureState } from "@/components/ActionFailure";
import { importFileFault, type Fault } from "@/lib/error-guide/g1-faults";
import { revisionLabel } from "@/lib/boq-lineage";
import { formatAmount } from "@/lib/boq-helpers";

export const EXPECTED_COLUMNS_SENTENCE =
  "Columns expected: Category, Code, Description, Unit, Qty, Rate (Amount is calculated). Sub-tasks: Parent Item Code + Breakdown %.";

export type PreviewRow = {
  category: string | null;
  code: string | null;
  description: string;
  unit: string;
  quantity: number;
  rate: number;
  amount: number;
  parentItemCode: string | null;
  breakdownPercentage: number | null;
};

export type RowIssue = { row: number; message: string; blocking: boolean };

// R-72: which sheet column each field was read from, as the server's dry run detected it.
type ColumnMapping = Partial<Record<string, string>>;

const MAPPING_FIELD_LABELS: Record<string, string> = {
  category: "Category", itemCode: "Code", description: "Description", subTask: "Sub-task", unit: "Unit",
  quantity: "Qty", rate: "Rate", amount: "Amount", parentItemCode: "Parent Item Code", breakdownPercentage: "Breakdown %",
};

/** One entry per field the server matched to a sheet column. */
export function mappingEntries(mapping: ColumnMapping | undefined): { field: string; column: string }[] {
  if (!mapping) return [];
  return Object.entries(mapping)
    .filter((e): e is [string, string] => typeof e[1] === "string" && e[1] !== "")
    .map(([field, column]) => ({ field: MAPPING_FIELD_LABELS[field] ?? field, column }));
}

type DryRun = {
  mapping?: ColumnMapping;
  rows: PreviewRow[];
  issues: RowIssue[];
  summary: { totalRows: number; readyLines: number; rowsWithErrors: number };
};

export type ExistingBoq = { id: string; title: string; version: number; status: string };

/** "3 lines ready, 1 with errors" / "3 lines ready, 0 with errors" -- always both halves, so a clean file says so out loud. */
export function summaryLine(readyLines: number, rowsWithErrors: number): string {
  return `${readyLines} line${readyLines === 1 ? "" : "s"} ready, ${rowsWithErrors} with error${rowsWithErrors === 1 ? "" : "s"}`;
}

export default function ScopeImportClient({ projectId }: { projectId: string }) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement | null>(null);
  // The project's current BOQs, so an import can be offered as a revision of
  // the latest instead of a second, competing baseline. Fetched HERE rather
  // than on the server so the /scope list's known slowness never delays the
  // file input, and so a failure degrades to "no revision option offered"
  // instead of blocking the import.
  const [existingBoqs, setExistingBoqs] = useState<ExistingBoq[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [preview, setPreview] = useState<DryRun | null>(null);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [dragging, setDragging] = useState(false);
  // faults found by the form (the file itself, rows that cannot be imported) and the failure of the last request
  const [faults, setFaults] = useState<Fault[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [failure, setFailure] = useState<ActionFailureState | null>(null);
  // null = import as a NEW BOQ. A BOQ id = import as the next revision of it.
  const [reviseOf, setReviseOf] = useState<string | null>(null);

  useEffect(() => {
    readScopeHeaders<ExistingBoq>(projectId)
      .then((data) => setExistingBoqs(data.boqs ?? []))
      .catch(() => setExistingBoqs([]));
  }, [projectId]);

  // The revision candidate: the latest non-superseded BOQ, which is what
  // "Rev n of <title>" means to a user looking at the list.
  const latestBoq = useMemo(() => {
    if (existingBoqs.length === 0) return null;
    const live = existingBoqs.filter((b) => b.status !== "superseded");
    const pool = live.length > 0 ? live : existingBoqs;
    return pool.reduce((best, b) => (b.version > best.version ? b : best), pool[0]);
  }, [existingBoqs]);

  const blockingRows = useMemo(
    () => new Set((preview?.issues ?? []).filter((i) => i.blocking).map((i) => i.row)),
    [preview]
  );
  const issuesByRow = useMemo(() => {
    const map = new Map<number, RowIssue[]>();
    for (const issue of preview?.issues ?? []) {
      map.set(issue.row, [...(map.get(issue.row) ?? []), issue]);
    }
    return map;
  }, [preview]);

  const readyLines = preview?.summary.readyLines ?? 0;
  const importDisabledReason = !file
    ? "Choose a file"
    : parsing
      ? "Reading the file…"
      : !preview
        ? "Choose a file"
        : blockingRows.size > 0
          ? `${blockingRows.size} row${blockingRows.size === 1 ? "" : "s"} with errors`
          : readyLines === 0
            ? "No usable lines in this file"
            : importing
              ? `Importing ${readyLines} lines…`
              : undefined;

  async function chooseFile(candidate: File) {
    // The file is checked BEFORE it is sent: no file, the wrong kind, empty, too big (g1-faults.ts importFileFault).
    const fault = importFileFault(candidate);
    setFailure(null);
    if (fault) {
      setFaults([fault]);
      setAttempt((n) => n + 1);
      return;
    }
    setFaults([]);
    setFile(candidate);
    setTitle((current) => current || candidate.name.replace(/\.[^.]+$/, ""));
    await runDryRun(candidate);
  }

  /** The preview. Reads the file on the SERVER, through the same parser the real import uses. */
  async function runDryRun(candidate: File) {
    setParsing(true);
    setPreview(null);
    setFailure(null);
    try {
      const body = new FormData();
      body.set("file", candidate);
      body.set("projectId", projectId);
      const data = await fetchJson<Partial<DryRun>>("/api/scope/import?dryRun=1", { method: "POST", body });
      const next: DryRun = { mapping: data.mapping, rows: data.rows ?? [], issues: data.issues ?? [], summary: data.summary ?? { totalRows: 0, readyLines: 0, rowsWithErrors: 0 } };
      setPreview(next);
      // Rows that cannot be imported, or a file with nothing in it, are told here in full, not only as red lines in the table.
      const blocking = next.issues.filter((i) => i.blocking);
      const name = candidate.name;
      if (blocking.length > 0) {
        const rowsWith = new Set(blocking.map((i) => i.row)).size;
        setFaults([{
          code: "IMPORT_ROWS_BLOCKED", field: "import-file",
          message: `${rowsWith} row${rowsWith === 1 ? "" : "s"} in ${name} cannot be imported. The first: ${blocking[0].message} The problems are listed under the table. Correct them in the spreadsheet, save it, and choose it again. Nothing was imported.`,
        }]);
        setAttempt((n) => n + 1);
      } else if (next.summary.readyLines === 0) {
        setFaults([{
          code: "IMPORT_NO_ROWS", field: "import-file",
          message: `No usable lines were found in ${name} (${next.summary.totalRows} row${next.summary.totalRows === 1 ? "" : "s"} read). The sheet may be empty, or the header row may be missing or on another sheet. Download the template, copy your lines into it, and choose the file again. Nothing was imported.`,
        }]);
        setAttempt((n) => n + 1);
      } else {
        setFaults([]);
      }
    } catch (err) {
      setFaults([]);
      // The preview is dropped but the chosen file stays: the person can press "Try again" or choose a corrected file.
      setFailure({ err, field: "import-file", at: Date.now(), retry: () => void runDryRun(candidate) });
    } finally {
      setParsing(false);
    }
  }

  async function runImport() {
    if (!file || !preview) return;
    setImporting(true);
    setFailure(null);
    try {
      const body = new FormData();
      body.set("file", file);
      body.set("projectId", projectId);
      body.set("title", title.trim() || file.name.replace(/\.[^.]+$/, ""));
      if (reviseOf) body.set("parentBoqId", reviseOf);

      const data = await fetchJson<{ boq?: { id?: string; title?: string; version?: number }; importSummary?: { importedLineItems?: number } }>("/api/scope/import", { method: "POST", body });
      const saved = data.boq;
      if (!saved?.id) {
        throw Object.assign(new Error("The scope service reported success but returned no saved BOQ. Nothing has been imported - please try again."), { code: "UNCONFIRMED" });
      }

      const importedLines = data.importSummary?.importedLineItems ?? preview.summary.readyLines;
      const notice = `Imported BOQ ${saved.title ?? title} · ${revisionLabel(saved.version ?? 1)} · ${importedLines} lines`;
      // Carried in the URL, not held in this screen's own band: this component
      // unmounts with the navigation, so its band would vanish with it (the
      // same reason MoMsClient reads ?deleted=).
      router.push(`/scope/${saved.id}?imported=${encodeURIComponent(notice)}`);
    } catch (err) {
      // The preview is deliberately KEPT -- the user's file selection and the rows they were looking at survive a failed import.
      setFailure({ err, field: "import-title", at: Date.now(), retry: () => void runImport() });
    } finally {
      setImporting(false);
    }
  }

  return (
    <KitObjectScreen
      breadcrumb="Scope / Import BOQ"
      title="Import BOQ from Excel"
      mode="create"
      hasDraft={false}
      onSave={runImport}
      onCancel={() => router.push(`/scope?projectId=${projectId}`)}
      onBack={() => router.push(`/scope?projectId=${projectId}`)}
      saveDisabled={!!importDisabledReason}
      saveDisabledReason={importDisabledReason}
      messages={[]}
    >
      <div className="space-y-4 px-4 py-3">
        <FaultPanel faults={faults} attempt={attempt} entityType="import" projectId={projectId} />
        {faults.length === 0 && <ActionFailurePanel failure={failure} entityType="import" projectId={projectId} />}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) void chooseFile(dropped);
          }}
          className={`rounded-md border border-dashed p-6 text-center ${dragging ? "border-px-steel bg-px-cloud" : "border-px-border2"}`}
        >
          <p className="text-[13px] text-px-ink">Drop an .xlsx or .csv here, or choose a file.</p>
          <input
            ref={fileInput}
            id="import-file"
            data-testid="import-file"
            type="file"
            aria-label="BOQ spreadsheet"
            accept=".xlsx,.csv"
            className="mt-3 mx-auto block text-[13px]"
            onChange={(e) => {
              const chosen = e.target.files?.[0];
              if (chosen) void chooseFile(chosen);
            }}
          />
          <p className="mt-3 text-[11.5px] text-px-muted">{EXPECTED_COLUMNS_SENTENCE}</p>
          {/* Built by VERIDIAN and relayed byte-for-byte -- PROJEXA must not
              gain an XLSX library. */}
          <a href="/api/scope/import/template" className="mt-2 inline-block text-[12px] underline text-px-steel">Download template</a>
        </div>

        <div className="max-w-md space-y-1.5">
          <Label htmlFor="import-title">BOQ title</Label>
          <Input
            id="import-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Defaults to the file name"
          />
        </div>

        {latestBoq && (
          <div className="rounded-md border border-px-border2 p-3">
            <p className="text-[13px] text-px-ink">
              Import as a new BOQ or as {revisionLabel(latestBoq.version + 1)} of &ldquo;{latestBoq.title}&rdquo;?
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={reviseOf === null ? "default" : "outline"}
                onClick={() => setReviseOf(null)}
              >
                New BOQ
              </Button>
              <Button
                size="sm"
                variant={reviseOf === latestBoq.id ? "default" : "outline"}
                onClick={() => setReviseOf(latestBoq.id)}
              >
                {revisionLabel(latestBoq.version + 1)} of &ldquo;{latestBoq.title}&rdquo;
              </Button>
            </div>
          </div>
        )}

        {parsing && <p className="text-[13px] text-px-muted">Reading the file…</p>}

        {preview && (
          <div className="space-y-2">
            <p className="text-[13px] font-medium text-px-ink">
              {summaryLine(preview.summary.readyLines, blockingRows.size)}
            </p>

            {mappingEntries(preview.mapping).length > 0 && (
              <p className="text-[12px] text-px-muted" data-testid="import-mapping">
                Columns read from your file:{" "}
                {mappingEntries(preview.mapping).map((m) => `${m.field} = "${m.column}"`).join(", ")}
              </p>
            )}

            {preview.issues.length > 0 && (
              <ul className="space-y-0.5">
                {preview.issues.map((issue, i) => (
                  <li key={`${issue.row}-${i}`} className={issue.blocking ? "text-[12px] text-px-error" : "text-[12px] text-px-muted"}>
                    {issue.message}
                  </li>
                ))}
              </ul>
            )}

            <div className="overflow-x-auto rounded-md border border-px-border2">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="text-right">Rate</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Parent Item Code</TableHead>
                    <TableHead className="text-right">Breakdown %</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {preview.rows.map((row, i) => (
                    <TableRow key={`${row.code ?? "row"}-${i}`}>
                      <TableCell className="text-px-muted">{row.category ?? "–"}</TableCell>
                      <TableCell className="font-mono text-[11px]">{row.code ?? "–"}</TableCell>
                      <TableCell>{row.description}</TableCell>
                      <TableCell className="text-px-muted">{row.unit || "–"}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatAmount(row.quantity)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatAmount(row.rate)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatAmount(row.amount)}</TableCell>
                      <TableCell className="text-px-muted">{row.parentItemCode ?? "–"}</TableCell>
                      <TableCell className="text-right tabular-nums">{row.breakdownPercentage ?? "–"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {issuesByRow.size > 0 && (
              <p className="text-[11.5px] text-px-muted">
                Rows with an error are listed above by their sheet row number and are not imported.
              </p>
            )}
          </div>
        )}
      </div>
    </KitObjectScreen>
  );
}

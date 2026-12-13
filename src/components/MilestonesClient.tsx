"use client";

// Sumeet requirement #2 ("TIMELINES AND MILESTONES OF A PROJECT (BOTH ARE
// DIFFERENT)"). The Timeline tab (ScheduleGanttClient) already draws
// milestones as diamonds and shows a "Milestones: N" count, but nothing in
// PROJEXA could ever CREATE one or see its own record -- VERIDIAN's
// pms_milestones/listMilestones/createMilestone always existed and already
// fed the Gantt's own payload (schedule-service.ts's getGanttData()), the
// gap was purely a missing write surface reachable from PROJEXA. This tab is
// that surface: a milestone's own record (name/description/targetDate/
// status), completely separate from -- but linkable to -- the Timeline's
// activities.
//
// completionPercentage is never entered here -- it is always DERIVED
// server-side from the average completionPercentage of the activities
// (pms_issues) linked to this milestone via their own milestoneId, exactly
// as computeMilestoneCompletionPercentage() computes it. A milestone with no
// linked activities yet reads 0%, honestly, rather than 100% (nothing left
// to do) or blank (no data).
//
// No delete: a milestone that is no longer wanted is set to status
// 'cancelled', never removed -- "ALL DATA WILL BE LOGGED AND NOT DELETED"
// per the Owner's own requirement, same append-only discipline this
// codebase already uses for change orders / progress claims / schedule
// tasks' isArchived flag.
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus } from "lucide-react";
import { fetchJson, errorMessage } from "@/lib/fetch-json";
import { GuidedError } from "@/components/GuidedError";
import { DraftRestoredNote } from "@/components/DraftRestoredNote";
import { contextFromError, contextFromFailure } from "@/lib/error-guide/context";
import type { GuideContext } from "@/lib/error-guide/types";
import { fault, useFormDraft } from "@/lib/guided-form";

export type Milestone = {
  id: string;
  name: string;
  description: string | null;
  targetDate: string | null;
  status: "planned" | "in_progress" | "completed" | "cancelled";
  completionPercentage: number;
};

const STATUS_VARIANT: Record<Milestone["status"], "default" | "secondary" | "destructive" | "outline"> = {
  planned: "outline",
  in_progress: "secondary",
  completed: "default",
  cancelled: "destructive",
};

const STATUS_LABEL: Record<Milestone["status"], string> = {
  planned: "Planned",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const NAME_REQUIRED = "Name is required";

/**
 * Pure, so the create-form's wiring is verifiable without typing into a
 * controlled text input -- in this repo's test environment (React 19 +
 * happy-dom under bun test) fireEvent.change updates the DOM node but never
 * reaches React's onChange, so a controlled input's state cannot be driven
 * from a test at all (see PermitCreateClient.test.tsx / BudgetAnalyticalClient.test.tsx
 * for the same, already-documented limitation in this codebase). Empty
 * strings become undefined, never sent as "" -- description/targetDate are
 * optional columns, and an empty-string write is a different fact from "not
 * provided" for a nullable date column.
 */
export function buildMilestoneCreatePayload(projectId: string, name: string, description: string, targetDate: string) {
  return {
    projectId,
    name: name.trim(),
    description: description.trim() || undefined,
    targetDate: targetDate || undefined,
  };
}

/**
 * R-94: what an inline edit changes, and nothing else. Only a field that differs from the stored milestone is sent: a blank name
 * is never sent (a milestone must keep a name) and a blank date is never sent as "" (that would be a different fact from
 * "unchanged" for a nullable date column). Pure, so the edit's wiring is verifiable without driving the form.
 */
export function buildMilestoneEditPayload(milestone: Pick<Milestone, "name" | "targetDate">, name: string, targetDate: string) {
  const payload: { name?: string; targetDate?: string } = {};
  const trimmed = name.trim();
  if (trimmed && trimmed !== milestone.name) payload.name = trimmed;
  if (targetDate && targetDate !== milestone.targetDate) payload.targetDate = targetDate;
  return payload;
}

/** Uncontrolled name/target-date fields for one milestone (R-94); Save reads them and hands the changes up. */
function MilestoneEditForm({ milestone, saving, onSave, onCancel }: {
  milestone: Milestone;
  saving: boolean;
  onSave: (changes: { name?: string; targetDate?: string }) => void;
  onCancel: () => void;
}) {
  const nameRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex w-full flex-wrap items-end gap-3">
      <div className="space-y-1.5">
        <Label htmlFor={`milestone-edit-name-${milestone.id}`}>Name</Label>
        <Input id={`milestone-edit-name-${milestone.id}`} aria-label={`Name of ${milestone.name}`} ref={nameRef} className="w-64" defaultValue={milestone.name} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`milestone-edit-date-${milestone.id}`}>Target date</Label>
        <Input id={`milestone-edit-date-${milestone.id}`} aria-label={`Target date of ${milestone.name}`} ref={dateRef} type="date" className="w-40" defaultValue={milestone.targetDate ?? ""} />
      </div>
      <Button
        size="sm"
        disabled={saving}
        aria-label={`Save changes to ${milestone.name}`}
        onClick={() => onSave(buildMilestoneEditPayload(milestone, nameRef.current?.value ?? "", dateRef.current?.value ?? ""))}
      >
        {saving ? "Saving…" : "Save"}
      </Button>
      <Button size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
    </div>
  );
}

export default function MilestonesClient({ projectId }: { projectId: string }) {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  // G3 guided errors: the typed values survive a "Fix it now" detour, a reload and a sign-in that ran out (the form re-opens by itself when
  // there is something to put back); cleared after a successful save. A failure is a full panel, never a fading toast.
  const draftKey = `milestone-new:${projectId}`;
  const draft = useFormDraft(draftKey, { name: "", description: "", targetDate: "" });
  const { name, description, targetDate } = draft.values;
  const setName = (v: string) => { setProblem(null); draft.onChange("name", v); };
  const setDescription = (v: string) => draft.onChange("description", v);
  const setTargetDate = (v: string) => { setProblem(null); draft.onChange("targetDate", v); };
  const [problem, setProblem] = useState<{ ctx: GuideContext; message?: string; retry?: () => void } | null>(null);
  const [statusSavingId, setStatusSavingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  useEffect(() => {
    if (draft.restored) setFormOpen(true);
  }, [draft.restored]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchJson<{ milestones?: Milestone[] }>(
        `/api/milestones?projectId=${encodeURIComponent(projectId)}`
      );
      setMilestones(data.milestones ?? []);
    } catch (err) {
      setProblem({ ctx: contextFromError(err, { projectId, apiPath: "/api/milestones", method: "GET" }), message: errorMessage(err, "Couldn't load milestones"), retry: () => void load() });
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { void load(); }, [load]);

  async function createMilestone() {
    if (!name.trim()) return;
    if (!targetDate) {
      setProblem({ ctx: contextFromFailure(fault("MILESTONE_NO_DATE", "milestone-target-date", "This milestone has no target date. A milestone is a date the project must reach, so it needs one."), { projectId }) });
      return;
    }
    setProblem(null);
    setSaving(true);
    try {
      await fetchJson("/api/milestones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildMilestoneCreatePayload(projectId, name, description, targetDate)),
      });
      toast.success(`Milestone "${name.trim()}" created`);
      draft.clear();
      draft.startFresh();
      setFormOpen(false);
      await load();
    } catch (err) {
      setProblem({ ctx: contextFromError(err, { projectId, apiPath: "/api/milestones", method: "POST" }), message: errorMessage(err, "The milestone was not created"), retry: () => void createMilestone() });
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(milestoneId: string, status: Milestone["status"]) {
    setStatusSavingId(milestoneId);
    try {
      const updated = await fetchJson<Milestone>(`/api/milestones/${encodeURIComponent(milestoneId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      setMilestones((prev) => prev.map((m) => (m.id === milestoneId ? { ...m, ...updated } : m)));
    } catch (err) {
      setProblem({ ctx: contextFromError(err, { projectId, apiPath: `/api/milestones/${milestoneId}`, method: "PATCH", entityId: milestoneId }), message: errorMessage(err, "Couldn't update the milestone's status"), retry: () => void changeStatus(milestoneId, status) });
    } finally {
      setStatusSavingId(null);
    }
  }

  // R-94: name and target date, through the same PATCH /api/milestones/[id] the status control uses.
  async function saveEdit(milestoneId: string, changes: { name?: string; targetDate?: string }) {
    if (Object.keys(changes).length === 0) { setEditingId(null); return; }
    setStatusSavingId(milestoneId);
    try {
      const updated = await fetchJson<Milestone>(`/api/milestones/${encodeURIComponent(milestoneId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      setMilestones((prev) => prev.map((m) => (m.id === milestoneId ? { ...m, ...updated } : m)));
      setEditingId(null);
      await load();
    } catch (err) {
      setProblem({ ctx: contextFromError(err, { projectId, apiPath: `/api/milestones/${milestoneId}`, method: "PATCH", entityId: milestoneId }), message: errorMessage(err, "Couldn't save the milestone's changes"), retry: () => void saveEdit(milestoneId, changes) });
    } finally {
      setStatusSavingId(null);
    }
  }

  const saveLabel = saving ? "Saving…" : !name.trim() ? `Save (${NAME_REQUIRED})` : "Save";

  return (
    <div className="space-y-4">
      {problem && <GuidedError ctx={problem.ctx} message={problem.message} onRetry={problem.retry} draftKey={draftKey} />}
      <div className="flex justify-end">
        {!formOpen ? (
          <Button onClick={() => setFormOpen(true)}><Plus className="size-4" /> New Milestone</Button>
        ) : null}
      </div>

      {formOpen && (
        <Card className="shadow-card">
          <CardContent className="space-y-3 p-4">
            <DraftRestoredNote draft={draft} />
            <div className="flex flex-wrap items-end gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="milestone-name">Name</Label>
                <Input id="milestone-name" className="w-64" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Foundation complete" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="milestone-target-date">Target date</Label>
                <Input id="milestone-target-date" type="date" className="w-40" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="milestone-description">Description</Label>
              <Textarea id="milestone-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional" />
            </div>
            <div className="flex gap-2">
              <Button onClick={createMilestone} disabled={saving || !name.trim()} title={!name.trim() ? NAME_REQUIRED : undefined}>
                {saveLabel}
              </Button>
              <Button variant="ghost" onClick={() => setFormOpen(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="shadow-card">
        <CardContent className="p-0">
          {loading ? (
            <div className="grid h-32 place-items-center"><Loader2 className="size-5 animate-spin text-px-muted" /></div>
          ) : milestones.length === 0 ? (
            <p className="py-10 text-center text-sm text-px-muted">No milestones yet.</p>
          ) : (
            <ul className="divide-y divide-px-border">
              {milestones.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="min-w-[220px] space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{m.name}</span>
                      <Badge variant={STATUS_VARIANT[m.status]} className="text-[10px]">{STATUS_LABEL[m.status]}</Badge>
                    </div>
                    {m.description && <p className="text-xs text-px-muted">{m.description}</p>}
                    <p className="text-xs text-px-muted">
                      {m.targetDate ? `Target: ${m.targetDate}` : "No target date"} · {m.completionPercentage}% complete
                    </p>
                  </div>
                  {editingId === m.id ? (
                    <MilestoneEditForm milestone={m} saving={statusSavingId === m.id} onSave={(c) => void saveEdit(m.id, c)} onCancel={() => setEditingId(null)} />
                  ) : (
                    <Button size="sm" variant="ghost" aria-label={`Edit ${m.name}`} onClick={() => setEditingId(m.id)}>Edit</Button>
                  )}
                  <select
                    aria-label={`Status for ${m.name}`}
                    className="rounded-md border border-px-border bg-transparent px-2 py-1 text-xs"
                    value={m.status}
                    disabled={statusSavingId === m.id}
                    onChange={(e) => changeStatus(m.id, e.target.value as Milestone["status"])}
                  >
                    {(Object.keys(STATUS_LABEL) as Milestone["status"][]).map((s) => (
                      <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                    ))}
                  </select>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

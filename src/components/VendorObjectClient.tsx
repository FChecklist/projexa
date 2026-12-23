"use client";

// Real-screen conversion (2026-08-30): replaces VendorsClient.tsx's old
// "New Vendor" Dialog-only surface (no detail view existed at all -- not
// even clickable rows) with a real Object Page. erp-vendor-master-service.ts
// has carried a real Vendor Master feature set since Wave 80 -- banking
// details, a qualification review workflow, sanction/blacklist screening,
// a self-service vendor portal -- with ZERO route or UI consumer until this
// conversion (confirmed via a repo-wide search before writing any of this).
// getSupplier() also didn't exist (erp-buying-service.ts had list/create/
// update, never a single-item read).
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
// R80 GAP-14: the FORKED object screen, not the kit's. The kit hard-codes the
// word "Delete" on its destructive footer action
// (node_modules/@fchecklist/veridian-ui-kit/src/screens/ObjectScreen.tsx:122)
// and that word is a lie here -- the action sets isActive=false and keeps the
// vendor's bank details, qualification reviews, sanction checks, portal links
// and every purchase order and BOQ line pointing at it. Decision D-33 exists
// for exactly this: KitObjectScreen adds `deleteLabel` and the display-mode
// `secondaryAction` (Reactivate) and changes nothing else.
import { KitObjectScreen } from "@/components/screens/KitObjectScreen";
import { DeleteConfirmationCard } from "@/components/DeleteConfirmation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Ban } from "lucide-react";
import MasterListField from "@/components/MasterListField";
import { useOrgRole } from "@/hooks/use-org-role";
import { useVendorMasterLists } from "@/hooks/use-master-lists";
import { fetchJson, errorMessage } from "@/lib/fetch-json";
import { formatDate, formatDateTime } from "@/lib/format-date";

type Vendor = {
  id: string; vendorName: string; vendorType: string | null; gst: string | null; pan: string | null;
  trade: string | null; projectId: string | null; defaultPaymentTermsDays: number | null;
  creditLimit: string | null; isActive: boolean;
  qualificationStatus: string; sanctionScreeningStatus: string; sanctionScreenedAt: string | null;
};
type QualificationReview = { id: string; status: string; score: string | null; notes: string | null; createdAt: string };
type SanctionCheck = { id: string; listsChecked: string[]; matchFound: boolean; matchDetails: string | null; resultStatus: string; createdAt: string };
type BankAccount = { id: string; accountHolderName: string; bankName: string; accountNumberMasked: string; ifscCode: string | null; accountType: string; isPrimary: boolean };
type PortalLink = { id: string; token: string; expiresAt: string; revokedAt: string | null; createdAt: string };

export default function VendorObjectClient({ vendorId }: { vendorId: string }) {
  const router = useRouter();
  const { isIndiaOrg } = useOrgRole();
  // OD-11 (CHG-PRJX-20261223-OD11): the company's Type and Trade lists for the edit mode.
  const masterLists = useVendorMasterLists();
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [reviews, setReviews] = useState<QualificationReview[]>([]);
  const [checks, setChecks] = useState<SanctionCheck[]>([]);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [links, setLinks] = useState<PortalLink[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mode, setMode] = useState<"display" | "edit">("display");
  const [draft, setDraft] = useState({ vendorName: "", vendorType: "", trade: "", gst: "", pan: "", defaultPaymentTermsDays: "", creditLimit: "" });
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  // R80 GAP-14: armed by the footer's Deactivate, disarmed by Cancel. Nothing
  // destructive happens until the card's own second click.
  const [confirmingDeactivate, setConfirmingDeactivate] = useState(false);

  const [qStatus, setQStatus] = useState<"in_review" | "qualified" | "rejected">("in_review");
  const [qScore, setQScore] = useState(""); const [qNotes, setQNotes] = useState("");
  const [sLists, setSLists] = useState(""); const [sMatch, setSMatch] = useState(false);
  const [sResult, setSResult] = useState<"clear" | "flagged" | "blocked">("clear"); const [sDetails, setSDetails] = useState("");
  const [bHolder, setBHolder] = useState(""); const [bBank, setBBank] = useState(""); const [bAccount, setBAccount] = useState("");
  const [bIfsc, setBIfsc] = useState(""); const [bType, setBType] = useState("savings"); const [bPrimary, setBPrimary] = useState(false);

  async function load() {
    try {
      const [v, r, c, a, l] = await Promise.all([
        fetchJson<Vendor>(`/api/vendors/${vendorId}`),
        fetchJson<{ reviews?: QualificationReview[] }>(`/api/vendors/${vendorId}/qualification`).catch(() => ({ reviews: [] })),
        fetchJson<{ checks?: SanctionCheck[] }>(`/api/vendors/${vendorId}/sanction-checks`).catch(() => ({ checks: [] })),
        fetchJson<{ bankAccounts?: BankAccount[] }>(`/api/vendors/${vendorId}/bank-accounts`).catch(() => ({ bankAccounts: [] })),
        fetchJson<{ links?: PortalLink[] }>(`/api/vendors/${vendorId}/portal-links`).catch(() => ({ links: [] })),
      ]);
      setVendor(v);
      setReviews(r.reviews ?? []); setChecks(c.checks ?? []); setAccounts(a.bankAccounts ?? []); setLinks(l.links ?? []);
      setLoadError(null);
    } catch (err) {
      setVendor(null);
      setLoadError(errorMessage(err, "Couldn't load this vendor"));
    }
  }
  useEffect(() => { load(); }, [vendorId]);

  function startEdit() {
    if (!vendor) return;
    setDraft({
      vendorName: vendor.vendorName, vendorType: vendor.vendorType ?? "", trade: vendor.trade ?? "",
      gst: vendor.gst ?? "", pan: vendor.pan ?? "",
      defaultPaymentTermsDays: vendor.defaultPaymentTermsDays != null ? String(vendor.defaultPaymentTermsDays) : "",
      creditLimit: vendor.creditLimit ?? "",
    });
    setMode("edit");
  }

  async function saveEdit() {
    if (!draft.vendorName.trim()) { toast.error("Vendor name is required"); return; }
    setSaving(true);
    try {
      await fetchJson(`/api/vendors/${vendorId}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorName: draft.vendorName.trim(), vendorType: draft.vendorType || undefined, trade: draft.trade || undefined,
          gst: draft.gst || undefined, pan: draft.pan || undefined,
          defaultPaymentTermsDays: draft.defaultPaymentTermsDays ? Number(draft.defaultPaymentTermsDays) : undefined,
          creditLimit: draft.creditLimit ? Number(draft.creditLimit) : undefined,
        }),
      });
      toast.success("Vendor saved");
      setMode("display");
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't save vendor"));
    } finally {
      setSaving(false);
    }
  }

  /**
   * R80 GAP-14. Retiring a vendor goes through the NEW `DELETE
   * /api/vendors/{id}` -- the module's real delete verb -- while bringing one
   * back stays a PATCH. Deliberately not one symmetrical call: DELETE is the
   * destructive-intent verb the object screen's footer fires and the one
   * api-write-policy gates as such; reactivating is an ordinary field edit.
   * Both land on the same soft-delete row (see that route's header for why a
   * hard delete would orphan every PO, RFQ and BOQ line on this vendor).
   */
  async function setActive(next: boolean) {
    setBusy("active");
    try {
      if (next) {
        await fetchJson(`/api/vendors/${vendorId}`, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive: true }),
        });
      } else {
        await fetchJson(`/api/vendors/${vendorId}`, { method: "DELETE" });
      }
      toast.success(next ? "Vendor reactivated" : "Vendor deactivated");
      setConfirmingDeactivate(false);
      await load();
    } catch (err) {
      toast.error(errorMessage(err, next ? "Couldn't reactivate this vendor" : "Couldn't deactivate this vendor"));
    } finally {
      setBusy(null);
    }
  }

  async function recordQualification() {
    setBusy("qualification");
    try {
      await fetchJson(`/api/vendors/${vendorId}/qualification`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: qStatus, score: qScore ? Number(qScore) : undefined, notes: qNotes || undefined }),
      });
      toast.success("Qualification review recorded");
      setQScore(""); setQNotes("");
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't record qualification review"));
    } finally {
      setBusy(null);
    }
  }

  async function recordSanctionCheck() {
    if (!sLists.trim()) { toast.error("List at least one list checked (e.g. \"OFAC SDN\")"); return; }
    setBusy("sanction");
    try {
      await fetchJson(`/api/vendors/${vendorId}/sanction-checks`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listsChecked: sLists.split(",").map((s) => s.trim()).filter(Boolean),
          matchFound: sMatch, resultStatus: sResult, matchDetails: sDetails || undefined,
        }),
      });
      toast.success("Sanction check recorded");
      setSLists(""); setSMatch(false); setSDetails("");
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't record sanction check"));
    } finally {
      setBusy(null);
    }
  }

  async function addBankAccount() {
    if (!bHolder.trim() || !bBank.trim() || bAccount.trim().length < 4) { toast.error("Account holder, bank name, and a valid account number are required"); return; }
    setBusy("bank");
    try {
      await fetchJson(`/api/vendors/${vendorId}/bank-accounts`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountHolderName: bHolder.trim(), bankName: bBank.trim(), accountNumber: bAccount.trim(), ifscCode: bIfsc || undefined, accountType: bType, isPrimary: bPrimary }),
      });
      toast.success("Bank account added");
      setBHolder(""); setBBank(""); setBAccount(""); setBIfsc(""); setBPrimary(false);
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't add bank account"));
    } finally {
      setBusy(null);
    }
  }

  async function createPortalLink() {
    setBusy("portal");
    try {
      await fetchJson(`/api/vendors/${vendorId}/portal-links`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
      toast.success("Portal link created");
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't create portal link"));
    } finally {
      setBusy(null);
    }
  }

  async function revokePortalLink(linkId: string) {
    setBusy(`revoke-${linkId}`);
    try {
      await fetchJson(`/api/vendors/${vendorId}/portal-links/${linkId}`, { method: "DELETE" });
      toast.success("Portal link revoked");
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't revoke portal link"));
    } finally {
      setBusy(null);
    }
  }

  if (loadError) {
    return (
      <div className="space-y-3 p-6">
        <p role="alert" className="text-[13px] text-px-error">{loadError}</p>
        <Button variant="outline" size="sm" onClick={() => load()}>Retry</Button>
      </div>
    );
  }
  if (!vendor) return <p className="p-6 text-[13px] text-px-muted">Loading…</p>;

  // R80 GAP-14: what the deactivation does NOT destroy, counted off records
  // this page has already loaded -- no extra read to state the blast radius.
  const keptFacets = [
    accounts.length > 0 ? `${accounts.length} bank ${accounts.length === 1 ? "account" : "accounts"}` : null,
    reviews.length > 0 ? `${reviews.length} qualification ${reviews.length === 1 ? "review" : "reviews"}` : null,
    checks.length > 0 ? `${checks.length} sanction ${checks.length === 1 ? "check" : "checks"}` : null,
    links.length > 0 ? `${links.length} portal ${links.length === 1 ? "link" : "links"}` : null,
  ].filter((part): part is string => part !== null);

  return (
    <KitObjectScreen
      breadcrumb="Vendors / Vendor"
      title={mode === "edit" ? "Edit Vendor" : vendor.vendorName}
      mode={mode}
      hasDraft={false}
      headerStatus={{ tone: vendor.isActive ? "done" : "neutral", label: vendor.isActive ? "active" : "inactive" }}
      facets={[
        { label: "Type", value: vendor.vendorType ?? "—" },
        { label: "Trade", value: vendor.trade ?? "—" },
        { label: "Payment Terms", value: vendor.defaultPaymentTermsDays != null ? `${vendor.defaultPaymentTermsDays} days` : "—" },
        { label: "Credit Limit", value: vendor.creditLimit ?? "—" },
        { label: "Qualification", value: vendor.qualificationStatus.replace(/_/g, " ") },
        { label: "Sanction Screening", value: vendor.sanctionScreeningStatus.replace(/_/g, " ") },
      ]}
      onEdit={mode === "display" && vendor.isActive ? startEdit : undefined}
      editDisabledReason={mode === "display" && !vendor.isActive ? "This vendor is inactive" : undefined}
      onSave={mode === "edit" ? saveEdit : undefined}
      onCancel={mode === "edit" ? () => setMode("display") : undefined}
      // R80 GAP-14 -- the Delete this screen never had. It ARMS the
      // confirmation below; it never writes. Withheld while editing or on an
      // already-inactive vendor, but the control stays on screen with its
      // reason (D-22) rather than vanishing, so a missing feature is never
      // mistaken for a broken one.
      onDelete={vendor.isActive && mode === "display" ? () => setConfirmingDeactivate(true) : undefined}
      // D-33 / R-093: the word names the act. This keeps the row and
      // everything filed against it, so it cannot say "Delete".
      deleteLabel="Deactivate"
      deleteDisabledReason={busy === "active" ? "Working…" : !vendor.isActive ? "Already inactive" : mode === "edit" ? "Finish editing first" : undefined}
      // D-33 point 2: deactivation is not one-way. Reactivate replaces the
      // body toggle this screen used to carry -- one status control, in the
      // action bar where every other verb on this page lives.
      secondaryAction={
        !vendor.isActive && mode === "display"
          ? { label: "Reactivate", onClick: () => void setActive(true), disabledReason: busy === "active" ? "Working…" : undefined }
          : undefined
      }
      onBack={() => router.push("/vendors")}
      saveDisabled={saving || !draft.vendorName.trim()}
      saveDisabledReason={saving ? "Saving…" : !draft.vendorName.trim() ? "Vendor name is required" : undefined}
      messages={[]}
    >
      {/* R80 GAP-14. The shared confirm card (the same component
          useDeleteConfirmation renders), driven directly rather than through
          that hook for ONE reason: the hook's sentence comes from
          deleteConfirmation(), which hard-codes "Delete <x>? This cannot be
          undone." Both halves are false here -- nothing is deleted, and
          Reactivate above undoes it in one click -- and a confirmation that
          misstates what it is about to do is worse than none. Everything else
          is the sanctioned flow: same card, same role="alertdialog", same
          two-click arming, and the sentence still names the blast radius
          rather than asking "are you sure". */}
      {confirmingDeactivate && (
        <DeleteConfirmationCard
          sentence={`Deactivate ${vendor.vendorName}? Nothing filed against it is removed${keptFacets.length > 0 ? ` — its ${keptFacets.join(", ")} are kept` : ""}, purchase orders and BOQ lines still name it, and you can reactivate it from this page.`}
          confirmLabel="Deactivate vendor"
          running={busy === "active"}
          onConfirm={() => void setActive(false)}
          onCancel={() => setConfirmingDeactivate(false)}
        />
      )}

      {mode === "edit" ? (
        <div className="space-y-3 px-4 py-3">
          <div className="space-y-1.5"><Label>Vendor Name</Label><Input value={draft.vendorName} onChange={(e) => setDraft((d) => ({ ...d, vendorName: e.target.value }))} /></div>
          <div className="grid grid-cols-2 gap-2">
            {/* OD-11 (row J1, rule R2): the same dropdown as the create screen. The vendor's
                own saved Type and Trade always show, even if they are not in the list. */}
            <MasterListField id="vendor-edit-type" label="Type" value={draft.vendorType} onChange={(v) => setDraft((d) => ({ ...d, vendorType: v }))} options={masterLists.types} addPlaceholder="Type the new vendor type" />
            <MasterListField id="vendor-edit-trade" label="Trade" value={draft.trade} onChange={(v) => setDraft((d) => ({ ...d, trade: v }))} options={masterLists.trades} addPlaceholder="Type the new trade" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {isIndiaOrg && <div className="space-y-1.5"><Label>GST</Label><Input value={draft.gst} onChange={(e) => setDraft((d) => ({ ...d, gst: e.target.value }))} /></div>}
            {isIndiaOrg && <div className="space-y-1.5"><Label>PAN</Label><Input value={draft.pan} onChange={(e) => setDraft((d) => ({ ...d, pan: e.target.value }))} /></div>}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5"><Label>Payment Terms (days)</Label><Input type="number" value={draft.defaultPaymentTermsDays} onChange={(e) => setDraft((d) => ({ ...d, defaultPaymentTermsDays: e.target.value }))} /></div>
            <div className="space-y-1.5"><Label>Credit Limit</Label><Input type="number" value={draft.creditLimit} onChange={(e) => setDraft((d) => ({ ...d, creditLimit: e.target.value }))} /></div>
          </div>
        </div>
      ) : (
        <div className="space-y-5 px-4 py-3">
          <div>
            <h4 className="mb-1.5 text-sm font-semibold text-px-navy">Qualification</h4>
            {reviews.length === 0 ? <p className="text-sm text-px-muted">No reviews recorded yet.</p> : (
              <ul className="mb-2 space-y-1 text-sm">
                {reviews.map((r) => (
                  <li key={r.id} className="flex items-center justify-between rounded-md border border-px-border px-2 py-1.5">
                    <span className="flex items-center gap-2"><Badge variant={r.status === "qualified" ? "default" : "outline"}>{r.status.replace(/_/g, " ")}</Badge>{r.notes && <span className="text-px-muted">{r.notes}</span>}</span>
                    <span className="text-xs text-px-muted">{r.score ? `Score ${r.score} · ` : ""}{formatDate(r.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap items-end gap-2">
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select value={qStatus} onValueChange={(v) => setQStatus(v as typeof qStatus)}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="in_review">In Review</SelectItem><SelectItem value="qualified">Qualified</SelectItem><SelectItem value="rejected">Rejected</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label>Score (optional)</Label><Input type="number" className="w-24" value={qScore} onChange={(e) => setQScore(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Notes (optional)</Label><Input className="w-56" value={qNotes} onChange={(e) => setQNotes(e.target.value)} /></div>
              <Button size="sm" disabled={busy === "qualification"} onClick={recordQualification}>{busy === "qualification" ? "Saving…" : "Record Review"}</Button>
            </div>
          </div>

          <div>
            <h4 className="mb-1.5 text-sm font-semibold text-px-navy">Sanction Screening</h4>
            <p className="mb-1 text-xs text-px-muted">No live sanctions-list API is connected here — this logs the outcome of a check a human performed against an external list.</p>
            {checks.length === 0 ? <p className="text-sm text-px-muted">No checks recorded yet.</p> : (
              <ul className="mb-2 space-y-1 text-sm">
                {checks.map((c) => (
                  <li key={c.id} className="flex items-center justify-between rounded-md border border-px-border px-2 py-1.5">
                    <span className="flex items-center gap-2"><Badge variant={c.resultStatus === "clear" ? "default" : "outline"}>{c.resultStatus}</Badge><span className="text-px-muted">{c.listsChecked.join(", ")}</span></span>
                    <span className="text-xs text-px-muted">{formatDate(c.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap items-end gap-2">
              <div className="space-y-1.5"><Label>Lists Checked (comma-separated)</Label><Input className="w-56" value={sLists} onChange={(e) => setSLists(e.target.value)} placeholder="OFAC SDN, UN Consolidated List" /></div>
              <div className="space-y-1.5">
                <Label>Result</Label>
                <Select value={sResult} onValueChange={(v) => setSResult(v as typeof sResult)}>
                  <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="clear">Clear</SelectItem><SelectItem value="flagged">Flagged</SelectItem><SelectItem value="blocked">Blocked</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-1.5 pb-1.5"><Checkbox checked={sMatch} onCheckedChange={(v) => setSMatch(!!v)} /><Label className="font-normal">Match found</Label></div>
              {sMatch && <div className="space-y-1.5"><Label>Match Details</Label><Input className="w-56" value={sDetails} onChange={(e) => setSDetails(e.target.value)} /></div>}
              <Button size="sm" disabled={busy === "sanction"} onClick={recordSanctionCheck}>{busy === "sanction" ? "Saving…" : "Record Check"}</Button>
            </div>
          </div>

          <div>
            <h4 className="mb-1.5 text-sm font-semibold text-px-navy">Bank Accounts</h4>
            {accounts.length === 0 ? <p className="text-sm text-px-muted">No bank accounts on file.</p> : (
              <ul className="mb-2 space-y-1 text-sm">
                {accounts.map((a) => (
                  <li key={a.id} className="flex items-center justify-between rounded-md border border-px-border px-2 py-1.5">
                    <span>{a.accountHolderName} · {a.bankName} · {a.accountNumberMasked}</span>
                    {a.isPrimary && <Badge>primary</Badge>}
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap items-end gap-2">
              <div className="space-y-1.5"><Label>Account Holder</Label><Input className="w-40" value={bHolder} onChange={(e) => setBHolder(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Bank Name</Label><Input className="w-40" value={bBank} onChange={(e) => setBBank(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Account Number</Label><Input className="w-40" value={bAccount} onChange={(e) => setBAccount(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>IFSC (optional)</Label><Input className="w-32" value={bIfsc} onChange={(e) => setBIfsc(e.target.value)} /></div>
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={bType} onValueChange={setBType}>
                  <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="savings">Savings</SelectItem><SelectItem value="current">Current</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-1.5 pb-1.5"><Checkbox checked={bPrimary} onCheckedChange={(v) => setBPrimary(!!v)} /><Label className="font-normal">Primary</Label></div>
              <Button size="sm" disabled={busy === "bank"} onClick={addBankAccount}>{busy === "bank" ? "Saving…" : "Add Account"}</Button>
            </div>
          </div>

          <div>
            <h4 className="mb-1.5 text-sm font-semibold text-px-navy">Self-Service Portal Links</h4>
            {links.length === 0 ? <p className="text-sm text-px-muted">No portal links created yet.</p> : (
              <ul className="mb-2 space-y-1 text-sm">
                {links.map((l) => {
                  const revoked = !!l.revokedAt;
                  const expired = !revoked && new Date(l.expiresAt) < new Date();
                  return (
                    <li key={l.id} className="flex items-center justify-between rounded-md border border-px-border px-2 py-1.5">
                      <span className="font-mono text-xs">{l.token.slice(0, 12)}…</span>
                      <span className="flex items-center gap-2">
                        <Badge variant={revoked || expired ? "outline" : "default"}>{revoked ? "revoked" : expired ? "expired" : "active"}</Badge>
                        <span className="text-xs text-px-muted">expires {formatDateTime(l.expiresAt)}</span>
                        {!revoked && !expired && (
                          <Button size="sm" variant="ghost" disabled={busy === `revoke-${l.id}`} onClick={() => revokePortalLink(l.id)}><Ban className="size-3.5" /> Revoke</Button>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
            <Button size="sm" variant="outline" disabled={busy === "portal"} onClick={createPortalLink}>{busy === "portal" ? "Creating…" : "Create Portal Link"}</Button>
          </div>
        </div>
      )}
    </KitObjectScreen>
  );
}

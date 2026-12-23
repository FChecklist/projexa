"use client";

// Real-screen conversion (2026-08-30): replaces VendorsClient.tsx's old
// "New Vendor" Dialog popup with a real create screen.
//
// Project Code: PRJX | Version: 0.4.0 (documented, not deployed) | Change ID: CHG-PRJX-20261223-OD11 | Date: 2026-12-23
// OD-11 (owner UX standard row J1, rule R2): Type and Trade were typed boxes ("e.g.
// Subcontractor", "e.g. Electrical"). They are now dropdowns: the usual answers plus every
// Type and Trade this company's vendors already carry, with "+ Add new…". The values sent to
// POST /api/vendors are the same plain text as before.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ObjectScreen } from "@fchecklist/veridian-ui-kit/screens";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import MasterListField from "@/components/MasterListField";
import { useOrgRole } from "@/hooks/use-org-role";
import { useVendorMasterLists } from "@/hooks/use-master-lists";
import { fetchJson, errorMessage } from "@/lib/fetch-json";

export default function VendorCreateClient() {
  const router = useRouter();
  const { isIndiaOrg } = useOrgRole();
  const masterLists = useVendorMasterLists();
  const [vendorName, setVendorName] = useState("");
  const [vendorType, setVendorType] = useState("");
  const [trade, setTrade] = useState("");
  const [gst, setGst] = useState("");
  const [pan, setPan] = useState("");
  const [defaultPaymentTermsDays, setDefaultPaymentTermsDays] = useState("");
  const [creditLimit, setCreditLimit] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function create() {
    if (!vendorName.trim()) { toast.error("Vendor name is required"); return; }
    setSubmitting(true);
    try {
      const vendor = await fetchJson<{ id: string }>("/api/vendors", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorName: vendorName.trim(), vendorType: vendorType.trim() || undefined, trade: trade.trim() || undefined,
          gst: gst || undefined, pan: pan || undefined,
          defaultPaymentTermsDays: defaultPaymentTermsDays ? Number(defaultPaymentTermsDays) : undefined,
          creditLimit: creditLimit ? Number(creditLimit) : undefined,
        }),
      });
      toast.success("Vendor added");
      router.push(`/vendors/${vendor.id}`);
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't add vendor"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ObjectScreen
      breadcrumb="Vendors / New Vendor"
      title="New Vendor"
      mode="create"
      hasDraft={false}
      onSave={create}
      onCancel={() => router.push("/vendors")}
      onBack={() => router.push("/vendors")}
      saveDisabled={submitting || !vendorName.trim()}
      saveDisabledReason={submitting ? "Saving…" : !vendorName.trim() ? "Vendor name is required" : undefined}
      messages={[]}
    >
      <div className="space-y-3 px-4 py-3">
        <div className="space-y-1.5"><Label>Vendor Name</Label><Input value={vendorName} onChange={(e) => setVendorName(e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-2">
          {/* OD-11: a choice from the company's list instead of typing. */}
          <MasterListField id="vendor-type" label="Type (optional)" value={vendorType} onChange={setVendorType} options={masterLists.types} addPlaceholder="Type the new vendor type" />
          <MasterListField id="vendor-trade" label="Trade (optional)" value={trade} onChange={setTrade} options={masterLists.trades} addPlaceholder="Type the new trade" />
        </div>
        {isIndiaOrg && (
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5"><Label>GST (optional)</Label><Input value={gst} onChange={(e) => setGst(e.target.value)} /></div>
            <div className="space-y-1.5"><Label>PAN (optional)</Label><Input value={pan} onChange={(e) => setPan(e.target.value)} /></div>
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1.5"><Label>Payment Terms, days (optional)</Label><Input type="number" value={defaultPaymentTermsDays} onChange={(e) => setDefaultPaymentTermsDays(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Credit Limit (optional)</Label><Input type="number" value={creditLimit} onChange={(e) => setCreditLimit(e.target.value)} /></div>
        </div>
      </div>
    </ObjectScreen>
  );
}

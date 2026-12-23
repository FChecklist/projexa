"use client";

// Project Code: PRJX | Version: 0.4.0 (documented, not deployed) | Change ID: CHG-PRJX-20261223-OD11 | Date: 2026-12-23
// Purpose: OD-11. Loads the records a master list is derived from (src/lib/master-lists.ts):
// the company's vendors for vendor Type and Trade, the project's drawings for Discipline.
// Both are reads the app already makes elsewhere (VendorsClient, DrawingsClient); nothing new
// is stored. A failed read only shortens a list to the usual answers: it never blocks a save,
// and "+ Add new…" still works.
import { useEffect, useState } from "react";
import { fetchJson } from "@/lib/fetch-json";
import { disciplineOptions, vendorMasterLists } from "@/lib/master-lists";

type VendorListRow = { vendorType: string | null; trade: string | null };

/** Vendor Type and Trade lists: the usual answers plus what this company's vendors carry. */
export function useVendorMasterLists(): { types: string[]; trades: string[] } {
  const [vendors, setVendors] = useState<VendorListRow[]>([]);
  useEffect(() => {
    let cancelled = false;
    fetchJson<{ vendors?: VendorListRow[] }>("/api/vendors")
      .then((d) => { if (!cancelled) setVendors(d.vendors ?? []); })
      .catch(() => { if (!cancelled) setVendors([]); });
    return () => { cancelled = true; };
  }, []);
  return vendorMasterLists(vendors);
}

/**
 * Discipline list: the usual answers plus what the project's drawings carry (the drawings
 * API is per project). Waits until a project is known; no project means the usual answers.
 */
export function useDisciplineOptions(projectId: string | null | undefined): string[] {
  const [used, setUsed] = useState<{ discipline: string | null }[]>([]);
  useEffect(() => {
    if (!projectId) return;
    let cancelled = false;
    fetchJson<{ drawings?: { discipline: string | null }[] }>(`/api/drawings?projectId=${encodeURIComponent(projectId)}`)
      .then((d) => { if (!cancelled) setUsed(d.drawings ?? []); })
      .catch(() => { if (!cancelled) setUsed([]); });
    return () => { cancelled = true; };
  }, [projectId]);
  return disciplineOptions(used);
}

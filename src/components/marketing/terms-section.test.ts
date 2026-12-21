/// <reference types="bun-types" />
// Project Code: PRJX | Change ID: CHG-PRJX-20261221-526 | Date: 2026-12-21
// Purpose: PR 526 audit B. The approved refund sentence says "these terms",
// so a terms section must exist and the words "these terms" must link to it.
// Also pins the DRAFT marks and the single support-address placeholder, so
// neither can be dropped by accident before the owner approves the draft.
// OWNER: when the real support address is set and the draft is approved,
// update the DRAFT and placeholder assertions below in the same change.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { TERMS_ANCHOR_ID, TERMS_LINK_ENABLED, TERMS_LINK_PHRASE, withTermsLink } from "./terms-link";

const ROOT = join(import.meta.dir, "..", "..", "..");
const en = JSON.parse(readFileSync(join(ROOT, "messages", "en.json"), "utf8")) as {
  Marketing: {
    hero: { ctaSub: string };
    proof: { days: { day60: { title: string; body: string } }; price: { guaranteeTitle: string } };
    terms: Record<string, string>;
  };
};
const src = (rel: string) => readFileSync(join(ROOT, rel), "utf8");

// The approved sentence, word for word. Do not edit without the owner.
const APPROVED =
  "Payments are non-refundable once confirmed. If a payment is taken but the service is not delivered, write to zara@projexa-ai.com with your order reference, and it will be resolved as set out in these terms.";
const SENTENCE_HOLDERS = [
  en.Marketing.hero.ctaSub,
  en.Marketing.proof.days.day60.body,
  en.Marketing.proof.price.guaranteeTitle,
];

function collectAnchors(node: ReactNode, out: ReactElement<{ href?: string; children?: ReactNode }>[] = []) {
  if (Array.isArray(node)) node.forEach((n) => collectAnchors(n, out));
  else if (isValidElement(node)) {
    const el = node as ReactElement<{ href?: string; children?: ReactNode }>;
    if (el.type === "a") out.push(el);
    collectAnchors(el.props.children, out);
  }
  return out;
}

describe("the terms section the refund sentence points to", () => {
  const terms = en.Marketing.terms;

  test("exists with a heading and the four required parts", () => {
    expect(terms.heading).toContain("Terms");
    for (const part of ["scope", "payment", "refunds", "support"]) {
      expect(terms[`${part}Title`]?.length).toBeGreaterThan(0);
      expect(terms[`${part}Body`]?.length).toBeGreaterThan(0);
    }
  });

  test("is marked DRAFT, pending owner approval, on screen", () => {
    expect(terms.draftBadge).toBe("DRAFT, pending owner approval");
    expect(terms.heading).toContain("DRAFT");
  });

  test("refunds part says non-refundable once confirmed", () => {
    expect(terms.refundsBody).toContain("non-refundable once it is confirmed");
  });

  test("support part uses the single placeholder and invents no address", () => {
    expect(terms.supportBody).toContain("zara@projexa-ai.com");
    const emails = JSON.stringify(terms).match(/[\w.+-]+@[\w-]+\.[\w.]+/g) ?? [];
    expect(new Set(emails)).toEqual(new Set(["zara@projexa-ai.com"]));
  });

  test("uses no 'we' or 'our'", () => {
    expect(Object.values(terms).join(" ")).not.toMatch(/\b(we|our|us)\b/i);
  });

  test("is rendered on the landing page, with the id the link targets", () => {
    expect(src("src/components/marketing/LandingPage.tsx")).toContain("<TermsSection");
    expect(src("src/components/marketing/TermsSection.tsx")).toContain("id={TERMS_ANCHOR_ID}");
    expect(TERMS_ANCHOR_ID).toBe("terms");
  });
});

describe("the approved refund sentence and its link", () => {
  test("the sentence is unchanged in every place it is used", () => {
    expect(en.Marketing.hero.ctaSub).toContain(APPROVED);
    expect(en.Marketing.proof.days.day60.body).toBe(
      "If a payment is taken but the service is not delivered, write to zara@projexa-ai.com with your order reference, and it will be resolved as set out in these terms."
    );
    expect(en.Marketing.proof.price.guaranteeTitle).toBe(APPROVED);
  });

  test("while the terms section is hidden, 'these terms' stays plain text (no dead link)", () => {
    expect(TERMS_LINK_ENABLED).toBe(false);
    for (const text of SENTENCE_HOLDERS.filter(Boolean)) {
      expect(withTermsLink(text)).toBe(text);
    }
  });

  (TERMS_LINK_ENABLED ? test : test.skip)("'these terms' becomes a link to the terms section, words unchanged", () => {
    for (const text of SENTENCE_HOLDERS.filter(Boolean)) {
      const anchors = collectAnchors(withTermsLink(text));
      expect(anchors.length).toBe(1);
      expect(anchors[0]!.props.href).toBe(`#${TERMS_ANCHOR_ID}`);
      expect(anchors[0]!.props.children).toBe(TERMS_LINK_PHRASE);
    }
  });

  test("text without the phrase passes through untouched", () => {
    expect(withTermsLink("Money back")).toBe("Money back");
  });

  test("every component that shows the sentence routes it through the link", () => {
    expect(src("src/components/marketing/Hero.tsx")).toContain('withTermsLink(t("ctaSub"))');
    const proof = src("src/components/marketing/ProofAndPricingSection.tsx");
    expect(proof).toContain('withTermsLink(t("price.guaranteeTitle"))');
    expect(proof).toContain("withTermsLink(t(`days.${day}.body`))");
  });
});

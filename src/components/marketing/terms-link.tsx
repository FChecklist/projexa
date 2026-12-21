// Project Code: PRJX | Version: 0.3.1 (documented, not released) | Change ID: CHG-PRJX-20261221-526
// Date: 2026-12-21
// Purpose: the approved refund sentence ends "...as set out in these terms."
// PROJEXA had no terms page for "these terms" to point to (audit B, PR 526).
// This file makes those two words a link to the DRAFT terms section on the
// landing page (id "terms", see TermsSection.tsx). The sentence's words are
// NOT changed: the text is split at the phrase and the phrase is wrapped in
// an anchor, so the visible words stay exactly as approved.
import type { ReactNode } from "react";

/** The element id of the terms section on the landing page. */
export const TERMS_ANCHOR_ID = "terms";

/**
 * OWNER GATE: the link is off while the draft terms section is hidden
 * (SHOW_DRAFT_TERMS in LandingPage.tsx is false). Without this, "these terms"
 * would link to an id that is not on the page. Set this to true in the same
 * change that makes the terms section visible.
 */
export const TERMS_LINK_ENABLED = false;

/** The exact words inside the approved refund sentence that become the link. */
export const TERMS_LINK_PHRASE = "these terms";

/**
 * Returns the text with the first "these terms" turned into a link to the
 * terms section. A string without the phrase is returned unchanged, so it is
 * safe to wrap any message.
 */
export function withTermsLink(text: string): ReactNode {
  const at = text.indexOf(TERMS_LINK_PHRASE);
  if (!TERMS_LINK_ENABLED || at === -1) return text;
  return (
    <>
      {text.slice(0, at)}
      <a href={`#${TERMS_ANCHOR_ID}`} className="underline underline-offset-2">
        {TERMS_LINK_PHRASE}
      </a>
      {text.slice(at + TERMS_LINK_PHRASE.length)}
    </>
  );
}

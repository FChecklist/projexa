import { getTranslations } from "next-intl/server";
import type { MarketingLocaleProps } from "./marketing-locale";
import { TERMS_ANCHOR_ID } from "./terms-link";

// Project Code: PRJX | Version: 0.3.1 (documented, not released) | Change ID: CHG-PRJX-20261221-526
// Date: 2026-12-21
// Purpose: DRAFT terms section that the approved refund sentence points to
// ("...resolved as set out in these terms"). It covers scope, payment,
// refunds and how to contact support, in that order.
//
// STATUS: DRAFT, pending owner approval. The page says so on screen.
//
// OWNER ACTION BEFORE PUBLICATION: the support address is the placeholder
// text [PROJEXA-SUPPORT-ADDRESS] (Marketing.terms.supportBody in
// messages/en.json). No address was invented. Replace the placeholder with
// the real PROJEXA support address and remove the DRAFT marks, then update
// src/components/marketing/terms-section.test.ts, which currently pins both.
//
// English only, like ProofAndPricingSection (the Hindi route is untouched).
export async function TermsSection({ locale }: MarketingLocaleProps) {
  if (locale !== "en") return null;

  const t = await getTranslations({ locale, namespace: "Marketing.terms" });
  const items = ["scope", "payment", "refunds", "support"] as const;

  return (
    <section id={TERMS_ANCHOR_ID} className="border-b border-border py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">{t("draftBadge")}</p>
        <h2 className="mt-3 font-heading text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {t("heading")}
        </h2>
        <dl className="mt-8 space-y-6">
          {items.map((item) => (
            <div key={item}>
              <dt className="font-heading text-base font-semibold text-foreground">{t(`${item}Title`)}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{t(`${item}Body`)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

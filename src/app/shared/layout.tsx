import type { Metadata } from "next";
import { WithFooterMark } from "@/components/brand/Mark139";

// Every page under /shared/ is opened with a private token in its address, so none of them belongs in a search index.
// This is a robots meta tag, not a robots.txt Disallow: a crawler has to be able to fetch the page to read "noindex".
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function TokenPagesLayout({ children }: { children: React.ReactNode }) {
  return <WithFooterMark>{children}</WithFooterMark>;
}

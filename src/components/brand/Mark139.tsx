import { MARK_139 } from "@/lib/mark139";

// Static decorative mark (owner ruling, 2 Dec 2026). Its own element; not a link, no title, no tooltip, no Latin digits beside it.
export function Mark139() {
  return (
    <span className="mark139" lang="hi" aria-hidden="true">
      {MARK_139}
    </span>
  );
}

/** The footer strip for pages that have no footer of their own (sign-in, token pages, 404, the on-laptop shell). */
export function PageFooterMark() {
  return (
    <footer className="mark139-footer">
      <Mark139 />
    </footer>
  );
}

/** A layout body: the page, then the mark. */
export function WithFooterMark({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <PageFooterMark />
    </>
  );
}

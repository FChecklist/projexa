import { WithFooterMark } from "@/components/brand/Mark139";

// The shared footer mark (owner ruling, 2 Dec 2026) for a page group that has no footer of its own.
export default function Layout({ children }: { children: React.ReactNode }) {
  return <WithFooterMark>{children}</WithFooterMark>;
}

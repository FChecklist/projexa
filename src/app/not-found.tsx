import { NotFoundGuide } from "@/components/NotFoundGuide";
import { WithFooterMark } from "@/components/brand/Mark139";

// Any address PROJEXA does not have. Said in full, with the three ways out (see components/NotFoundGuide.tsx).
export default function NotFound() {
  return (
    <WithFooterMark>
      <NotFoundGuide />
    </WithFooterMark>
  );
}

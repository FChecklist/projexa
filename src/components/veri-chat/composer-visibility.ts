// R-82: the composer render guard. fetchJsonNodes() (veri-chat-context.tsx) returns [] when the
// capability tree fails to load, so a finished load with an empty tree means the composer has
// nothing to offer and must not render. While the tree is still loading it stays visible.
export function shouldShowComposer(input: { isThreadOpen: boolean; treeLoading: boolean; treeLength: number }): boolean {
  if (input.isThreadOpen) return false;
  if (!input.treeLoading && input.treeLength === 0) return false;
  return true;
}

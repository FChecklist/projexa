// R-91: the composer's old catch showed `err.message` verbatim, so a network failure on the
// assistant dispatch (a write) surfaced as the browser's raw "Failed to fetch". A network
// TypeError on a write cannot say whether the server acted, so it uses the same "may have been
// saved, check the list" wording as the error guide's "timeout-write" entry
// (src/lib/error-guide/catalogue/base.ts) and is retryable. Extracted as a pure function so the
// mapping is testable.
export const DISPATCH_FALLBACK_MESSAGE = "Couldn't reach the construction assistant — try again";
export const DISPATCH_MAY_HAVE_BEEN_SAVED_MESSAGE =
  "The connection dropped, so we cannot tell whether that was done. It may have been saved: check the list before you try again.";

export function dispatchFailure(err: unknown): { message: string; retryable: boolean } {
  if (err instanceof TypeError) return { message: DISPATCH_MAY_HAVE_BEEN_SAVED_MESSAGE, retryable: true };
  return { message: err instanceof Error && err.message ? err.message : DISPATCH_FALLBACK_MESSAGE, retryable: false };
}

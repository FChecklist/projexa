import { NextResponse } from "next/server";

// A route that takes a private token in its path or query must never be indexed, whatever it answers (page, file or error), and a bad
// token must never surface as a 500. This file holds both rules so each token route applies them the same way.
export const NOINDEX_VALUE = "noindex, nofollow";

/** Adds X-Robots-Tag: noindex, nofollow to a response and returns it. */
export function noindex<T extends Response>(res: T): T {
  res.headers.set("X-Robots-Tag", NOINDEX_VALUE);
  return res;
}

/** A short JSON error that is already marked noindex. */
export function tokenError(status: 400 | 404 | 502 | 503, error: string): NextResponse {
  return noindex(NextResponse.json({ error }, { status }));
}

// Tokens this app issues: 24 random bytes as base64url = 32 characters (email-token-service.ts); mom share tokens and invite tokens are
// longer or UUID-shaped, so the shape check is deliberately loose -- URL-safe characters, a sane length -- and only catches junk.
const TOKEN_SHAPE = /^[A-Za-z0-9_-]{8,200}$/;

export function isWellFormedToken(token: string | null | undefined): token is string {
  return typeof token === "string" && TOKEN_SHAPE.test(token);
}

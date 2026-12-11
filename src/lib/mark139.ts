// Owner ruling, 2 Dec 2026: a static decorative mark -- the three Devanagari digits U+0967 U+0969 U+096F -- appears once in the shared
// footer of every page and once at the end of every e-mail the app sends. It is not a link, has no tooltip and no explanation, and is never
// shown with Latin digits beside it. Kept as escapes so no editor or encoding step can turn the characters into question marks.
export const MARK_139 = "१३९";

const HTML_MARK = `<p style="text-align:center;margin:16px 0 0;font-size:12px;color:#8B94A3;"><span class="mark139" lang="hi" aria-hidden="true">${MARK_139}</span></p>`;

/** Adds the mark once, at the end of the visible body of an HTML e-mail. Idempotent. */
export function withMark139Html(html: string): string {
  if (html.includes('class="mark139"')) return html;
  const close = html.lastIndexOf("</body>");
  return close === -1 ? html + HTML_MARK : html.slice(0, close) + HTML_MARK + html.slice(close);
}

/** Adds the mark once, as the last line of a plain-text e-mail. Idempotent. */
export function withMark139Text(text: string): string {
  if (text.trimEnd().endsWith(MARK_139)) return text;
  return `${text.trimEnd()}\n\n${MARK_139}\n`;
}

/**
 * Extracts lightweight, structural page metadata via DOM parsing. This is
 * the cheap half of "Visual AI Understanding" (see feature/ai-summary for
 * the OCR/AI half that runs against screenshots on the backend): rather
 * than send raw HTML, we summarize the page's shape so the backend can
 * build a semantic description without re-fetching or re-parsing the page.
 */
export interface PageContext {
  url: string;
  title: string;
  headingSample: string[];
  metaDescription: string | null;
  wordCount: number;
}

export function extractPageContext(): PageContext {
  const headingSample = Array.from(document.querySelectorAll('h1, h2'))
    .slice(0, 5)
    .map((el) => el.textContent?.trim() ?? '')
    .filter(Boolean);

  const metaDescription =
    document.querySelector('meta[name="description"]')?.getAttribute('content') ?? null;

  const wordCount = (document.body?.innerText ?? '').trim().split(/\s+/).filter(Boolean).length;

  return {
    url: window.location.href,
    title: document.title,
    headingSample,
    metaDescription,
    wordCount,
  };
}

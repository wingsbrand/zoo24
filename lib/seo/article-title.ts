// Tytuł <title> artykułu: SERP ucina ok. 60–70 znaków, a layout dokłada " | ZOO24" (8 zn.).
// Skraca wyłącznie <title> (nagłówek H1, Open Graph i treść zostają bez zmian) przez odcięcie
// ostatnich członów rozdzielonych ". " / ": " — nigdy w środku słowa.
export const ARTICLE_TITLE_MAX = 64;

export function seoTitle(title: string, max: number = ARTICLE_TITLE_MAX): string {
  const t = title.trim();
  if (t.length <= max) return t;
  const parts = t.split(/(?<=[.:])\s+/);
  while (parts.length > 1) {
    parts.pop();
    const candidate = parts.join(" ").replace(/[.:,;\s]+$/, "");
    if (candidate.length <= max) return candidate;
  }
  const cut = t.slice(0, max + 1);
  const at = cut.lastIndexOf(" ");
  return cut.slice(0, at > 20 ? at : max).replace(/[\s,;:—-]+$/, "");
}

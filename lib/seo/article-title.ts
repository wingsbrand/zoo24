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

// Pełny <title> = tytuł + " | ZOO24" (8 zn.). Domyślny budżet (64) nie liczy sufiksu, więc część tytułów
// przekracza ~65 zn. w SERP. Zmiany wprowadzamy partiami (limit URL/tydz. polityki SEO), dlatego
// jawne, krótsze warianty <title> dla wskazanych slugów; H1, Open Graph i treść zostają bez zmian.
export const TITLE_SUFFIX_LEN = 8;
export const TITLE_OVERRIDES: Readonly<Record<string, string>> = {
  "shih-tzu-n62": "Shih tzu — wygląd, charakter i pielęgnacja wg FCI",
  "kot-brytyjski-n66": "Kot brytyjski krótkowłosy — charakter i opieka",
  "golden-retriever-n80": "Golden retriever — wzorzec FCI i pytania do hodowcy",
};

export function articleSeoTitle(slug: string, title: string): string {
  return TITLE_OVERRIDES[slug] ?? seoTitle(title);
}

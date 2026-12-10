// Meta description artykułu: SERP pokazuje ok. 150–160 znaków. Skraca wyłącznie <meta name="description">
// (streszczenie na stronie i Open Graph zostają bez zmian) przez odcięcie na granicy zdania/członu
// (". ", ": ", ", ", " — "), poza nawiasami i nigdy w środku słowa.
//
// Wdrażanie etapami (limit caps.seo_changed_urls_per_week): skracamy tylko opisy dłuższe niż
// ARTICLE_DESCRIPTION_TRIM_ABOVE. Próg obniżać stopniowo w kolejnych przebiegach, z poszanowaniem
// cooldownu 28 dni na URL.
export const ARTICLE_DESCRIPTION_MAX = 160;
export const ARTICLE_DESCRIPTION_TRIM_ABOVE = 205;
const MIN_CUT = 90;

export function seoDescription(
  summary: string,
  max: number = ARTICLE_DESCRIPTION_MAX,
  trimAbove: number = ARTICLE_DESCRIPTION_TRIM_ABOVE,
): string {
  const s = summary.trim();
  if (s.length <= trimAbove) return s;
  let depth = 0;
  let best = -1;
  for (let i = 0; i < s.length && i <= max; i++) {
    const c = s[i];
    if (c === "(") depth++;
    else if (c === ")") depth = Math.max(0, depth - 1);
    if (depth !== 0 || i < MIN_CUT) continue;
    const next = s[i + 1];
    const isStop = (c === "." || c === ":" || c === ",") && next === " ";
    const isDash = c === " " && s.startsWith("— ", i + 1);
    if (isStop) best = i;
    else if (isDash) best = i - 1;
  }
  let cut: string;
  if (best >= 0) {
    cut = s.slice(0, best + 1);
  } else {
    const slice = s.slice(0, max);
    const at = slice.lastIndexOf(" ");
    cut = slice.slice(0, at > MIN_CUT ? at : max);
  }
  cut = cut.replace(/[\s,;:—-]+$/, "");
  return /[.!?]$/.test(cut) ? cut : `${cut}…`;
}

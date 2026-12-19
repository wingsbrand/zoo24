import { describe, it, expect } from "vitest";
import { seoTitle } from "@/lib/seo/article-title";

describe("seoTitle", () => {
  it("zostawia tytuły do 64 znaków bez zmian", () => {
    const t = "Kot brytyjski krótkowłosy — charakter, wygląd i codzienna opieka";
    expect(t.length).toBe(64);
    expect(seoTitle(t)).toBe(t);
  });
  it("tnie po dwukropku (bokser)", () => {
    const t = "Bokser — pies o charakterze towarzysza i stróża: wzorzec, wymagania i pytania do hodowcy";
    expect(seoTitle(t)).toBe("Bokser — pies o charakterze towarzysza i stróża");
  });
  it("tnie po kropce (maltańczyk)", () => {
    const t = "Maltańczyk — mały pies o białej, długiej szacie. Charakter i pielęgnacja";
    expect(seoTitle(t)).toBe("Maltańczyk — mały pies o białej, długiej szacie");
  });
  it("bez separatorów tnie na granicy słowa i mieści się w limicie", () => {
    const t = "Bardzo długi tytuł bez żadnych separatorów który nie mieści się w limicie znaków";
    const r = seoTitle(t);
    expect(r.length).toBeLessThanOrEqual(64);
    expect(t.startsWith(r)).toBe(true);
    expect(t[r.length]).toBe(" ");
  });
});

import { articleSeoTitle, TITLE_OVERRIDES, TITLE_SUFFIX_LEN } from "@/lib/seo/article-title";

describe("articleSeoTitle", () => {
  it("używa jawnych wariantów, a pełny <title> z sufiksem mieści się w 65 znakach", () => {
    for (const [slug, t] of Object.entries(TITLE_OVERRIDES)) {
      expect(articleSeoTitle(slug, "dowolny")).toBe(t);
      expect(t.length + TITLE_SUFFIX_LEN).toBeLessThanOrEqual(65);
    }
  });
  it("dla innych slugów działa jak seoTitle", () => {
    const t = "Bokser — pies o charakterze towarzysza i stróża: wzorzec, wymagania i pytania do hodowcy";
    expect(articleSeoTitle("bokser-n75", t)).toBe(seoTitle(t));
  });
});

import { articleMetadata } from "@/components/editorial/queries";
import type { Article } from "@/lib/types";

describe("articleMetadata <title>", () => {
  it("stosuje krótszy wariant <title>, a OpenGraph zachowuje pełny tytuł", () => {
    const full = "Shih tzu — wygląd, charakter i pielęgnacja według standardu FCI";
    const a = { slug: "shih-tzu-n62", title: full, summary: "Opis.", basePath: "/blog", status: "published" } as unknown as Article;
    const m = articleMetadata(a);
    expect(m.title).toBe(TITLE_OVERRIDES["shih-tzu-n62"]);
    expect((m.openGraph as { title?: string }).title).toBe(full);
  });
});

describe("golden-retriever-n80 <title>", () => {
  it("ma jawny, krótszy wariant mieszczący się w 65 znakach z sufiksem", () => {
    const t = articleSeoTitle("golden-retriever-n80", "Golden retriever — wzorzec FCI, charakter i pytania do hodowcy");
    expect(t).toBe("Golden retriever — wzorzec FCI i pytania do hodowcy");
    expect(t.length + TITLE_SUFFIX_LEN).toBeLessThanOrEqual(65);
  });
});

describe("metadata /narzedzia/lista-dla-opiekuna", () => {
  it("opis nie przekracza 160 znaków", async () => {
    const { metadata } = await import("@/app/narzedzia/lista-dla-opiekuna/page");
    expect(String(metadata.description).length).toBeLessThanOrEqual(160);
    expect(String(metadata.description).length).toBeGreaterThanOrEqual(70);
  });
});

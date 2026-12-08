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

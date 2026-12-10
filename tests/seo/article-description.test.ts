import { describe, it, expect } from "vitest";
import { seoDescription } from "@/lib/seo/article-description";

const JAK_WYBRAC =
  "Wybierz opiekę dla psa na czas wyjazdu: porównanie pięciu sposobów (opiekun w Twoim domu, wizyty, pies u opiekuna, hotel, rodzina), lista ustaleń z opiekunem, przygotowanie domu i psa oraz lista informacji do wypełnienia.";
const GADY =
  "Najpierw gatunek, potem wyposażenie — metoda pokazana na gekonie lamparcim: jak potwierdzić gatunek, które źródła sprawdzić, o co zapytać hodowcę i w jakiej kolejności przygotować terrarium, zanim zwierzę trafi do domu.";
const COLLIE =
  "Czy border collie pasuje do Twojego życia? Realne zobowiązania (ruch, nauka, samotność, dom i dzieci), przykłady aktywności, sygnały, że rasa może nie pasować, oraz pytania do hodowcy i organizacji adopcyjnej.";

describe("seoDescription", () => {
  it("nie zmienia opisów do progu (etapowe wdrażanie)", () => {
    const s = "a".repeat(30) + " " + "b".repeat(170);
    expect(s.length).toBeLessThanOrEqual(205);
    expect(seoDescription(s)).toBe(s);
  });
  it.each([JAK_WYBRAC, GADY, COLLIE])("skraca do 160 znaków na granicy członu: %s", (s) => {
    const r = seoDescription(s);
    expect(r.length).toBeLessThanOrEqual(161);
    expect(r.length).toBeGreaterThanOrEqual(90);
    expect(r.endsWith("…")).toBe(true);
    const body = r.slice(0, -1);
    expect(s.startsWith(body)).toBe(true);
    expect(s[body.length]).toMatch(/[ ,.:]/); // nie w środku słowa
    expect((body.match(/\(/g) ?? []).length).toBe((body.match(/\)/g) ?? []).length); // nawiasy domknięte
  });
  it("nie tnie wewnątrz nawiasu", () => {
    expect(seoDescription(JAK_WYBRAC)).toContain("rodzina)");
  });
  it("bez separatorów tnie na granicy słowa", () => {
    const s = ("słowo ".repeat(50)).trim();
    const r = seoDescription(s);
    expect(r.length).toBeLessThanOrEqual(161);
    expect(r.endsWith("słowo…")).toBe(true);
  });
});

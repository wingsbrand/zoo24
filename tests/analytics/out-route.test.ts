import { beforeEach, describe, expect, it, vi } from "vitest";

// /api/out: licznik wyjść do usługodawcy — bez dubli od prefetch/botów, bez danych użytkownika.
const state = {
  businesses: [
    { id: "b1", status: "published", demo: false, websiteUrl: "https://example.pl", phonePublic: "+48 600 100 200" },
    { id: "b2", status: "published", demo: false, websiteUrl: "http://niebezpieczny.pl", phonePublic: null },
    { id: "b3", status: "draft", demo: false, websiteUrl: "https://szkic.pl", phonePublic: null },
  ],
  events: [] as { day: string; type: string; ref: string; count: number; demo: boolean }[],
};
vi.mock("@/lib/store/file-store", () => ({
  getStore: () => ({ read: () => state, transact: async (fn: (s: typeof state) => unknown) => fn(state) }),
}));

import { GET } from "../../app/api/out/route";

function call(qs: string, headers: Record<string, string> = {}) {
  const url = `https://zoo24.pl/api/out?${qs}`;
  const req = new Request(url, { headers }) as unknown as Parameters<typeof GET>[0];
  (req as unknown as { nextUrl: URL }).nextUrl = new URL(url);
  return GET(req);
}

describe("/api/out", () => {
  beforeEach(() => { state.events.length = 0; });

  it("zlicza zwykłe kliknięcie raz, w jednym wierszu dziennym", async () => {
    const r1 = await call("b=b1", { "user-agent": "Mozilla/5.0" });
    expect(r1.status).toBe(302);
    expect(r1.headers.get("location")).toContain("example.pl");
    await call("b=b1", { "user-agent": "Mozilla/5.0" });
    expect(state.events).toHaveLength(1);
    expect(state.events[0]).toMatchObject({ type: "business_site_outbound", ref: "b1", count: 2 });
  });

  it("prefetch i boty przekierowują, ale nie zawyżają licznika", async () => {
    await call("b=b1", { "sec-purpose": "prefetch" });
    await call("b=b1", { purpose: "prefetch" });
    await call("b=b1", { "user-agent": "Googlebot/2.1" });
    expect(state.events).toHaveLength(0);
  });

  it("telefon liczony osobno; brak numeru, http i szkic → 404 bez licznika", async () => {
    await call("b=b1&t=phone", { "user-agent": "Mozilla/5.0" });
    expect(state.events[0].type).toBe("business_phone_outbound");
    expect((await call("b=b2&t=phone")).status).toBe(404);
    expect((await call("b=b2")).status).toBe(404);
    expect((await call("b=b3")).status).toBe(404);
    expect((await call("b=nie-ma")).status).toBe(404);
    expect(state.events).toHaveLength(1);
  });
});

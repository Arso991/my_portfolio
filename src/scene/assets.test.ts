import { afterEach, beforeEach, expect, test, vi } from "vitest";

const requested: string[] = [];
let broken = "";

class FakeImage {
  onload = () => {};
  onerror: (error: Error) => void = () => {};
  private url = "";
  get src() {
    return this.url;
  }
  set src(url: string) {
    this.url = url;
    requested.push(url);
    queueMicrotask(() => (broken && url.includes(broken) ? this.onerror(new Error(url)) : this.onload()));
  }
}

beforeEach(() => {
  vi.resetModules(); // a fresh memory for each test
  requested.length = 0;
  broken = "";
  vi.stubGlobal("Image", FakeImage);
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: true, json: async () => ({ blocks: [], texts: [], levels: 1 }) })),
  );
});
afterEach(() => vi.unstubAllGlobals());

const load = async () => (await import("./assets")).loadSite;

test("un projet arrive avec tous ses morceaux", async () => {
  const site = await (await load())("whats");
  expect(site.id).toBe("whats");
  expect(site.levels.map((image) => image.src)).toEqual([
    "/projects/whats/level-0.webp",
    "/projects/whats/level-1.webp",
  ]);
  expect(requested).toHaveLength(4);
});

test("demandé deux fois, un projet ne se charge qu'une fois", async () => {
  const loadSite = await load();
  const [a, b] = await Promise.all([loadSite("tuk"), loadSite("tuk")]);
  expect(a).toBe(b);
  expect(new Set(requested).size).toBe(requested.length);
});

test("un échec n'est pas retenu : le prochain essai recharge", async () => {
  const loadSite = await load();
  broken = "level-0";
  await expect(loadSite("esper")).rejects.toThrow();
  broken = "";
  await expect(loadSite("esper")).resolves.toMatchObject({ id: "esper" });
});

test("une réponse en erreur compte comme un échec", async () => {
  vi.mocked(fetch).mockResolvedValueOnce({ ok: false, status: 404 } as Response);
  await expect((await load())("aka")).rejects.toThrow();
});

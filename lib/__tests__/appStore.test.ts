import { afterEach, describe, expect, it, vi } from "vitest";
import { getAppStoreInfo } from "@/lib/appStore";

const OLD = {
  version: "1.32.0",
  currentVersionReleaseDate: "2026-11-17T23:47:36Z",
};
const NEW = {
  version: "1.33.0",
  currentVersionReleaseDate: "2026-12-01T08:05:06Z",
};

function stubStores(resultFor: (country: string | null) => object | null) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const result = resultFor(new URL(url).searchParams.get("country"));
      return Response.json({
        resultCount: result ? 1 : 0,
        results: result ? [result] : [],
      });
    }),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("getAppStoreInfo", () => {
  it("takes the newest release when some storefronts are stale", async () => {
    stubStores((c) => (c === "us" || c === "tr" ? OLD : NEW));
    const info = await getAppStoreInfo(1);
    expect(info?.version).toBe("1.33.0");
    expect(info?.lastUpdated).toBe(NEW.currentVersionReleaseDate);
  });

  it("keeps the first storefront's answer when a later one is older", async () => {
    stubStores((c) => (c === "tr" ? OLD : NEW));
    expect((await getAppStoreInfo(1))?.version).toBe("1.33.0");
  });

  it("returns null when no storefront lists the app", async () => {
    stubStores(() => null);
    expect(await getAppStoreInfo(1)).toBeNull();
  });
});

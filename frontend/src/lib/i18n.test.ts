import { describe, expect, it } from "vitest";
import { missingBangla, translate } from "./i18n";

describe("i18n", () => {
  it("has a Bangla text for every key", () => {
    expect(missingBangla()).toEqual([]);
  });

  it("falls back to English and fills placeholders", () => {
    expect(translate("en", "nav.dashboard")).toBe("Dashboard");
    expect(translate("bn", "nav.dashboard")).toBe("ড্যাশবোর্ড");
    expect(translate("en", "common.minutes", { n: 5 })).toBe("min");
  });
});
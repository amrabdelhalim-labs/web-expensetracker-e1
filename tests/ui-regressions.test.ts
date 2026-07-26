import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  getDocumentAttributes,
  supportedLocales,
} from "@/app/[locale]/locale";

describe("locale document metadata", () => {
  it("maps English and Arabic locales to the correct HTML attributes", () => {
    expect(supportedLocales).toEqual(["en", "ar"]);
    expect(getDocumentAttributes("en")).toEqual({
      lang: "en",
      dir: "ltr",
    });
    expect(getDocumentAttributes("ar")).toEqual({
      lang: "ar",
      dir: "rtl",
    });
  });
});

describe("login form semantics", () => {
  it("identifies the login password as the current password", () => {
    const loginPage = readFileSync(
      join(process.cwd(), "app/[locale]/login/page.tsx"),
      "utf8",
    );

    expect(loginPage).toContain('autoComplete="current-password"');
  });
});

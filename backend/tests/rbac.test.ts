import { describe, expect, it } from "vitest";
import { can } from "../src/rbac";
import { safeUrl } from "../src/schemas";

describe("rbac", () => {
  it("denies by default and separates roles", () => {
    expect(can("viewer", [], "pages.publish")).toBe(false);
    expect(can("editor", [], "pages.publish")).toBe(false);
    expect(can("editor", [], "pages.update")).toBe(true);
    expect(can("editor", [], "leads.read")).toBe(false);
    expect(can("admin", [], "users.manage")).toBe(false);
    expect(can("super_admin", [], "users.manage")).toBe(true);
    expect(can("viewer", ["pages.publish"], "pages.publish")).toBe(true);
  });
});
describe("safeUrl", () => {
  it("blocks unsafe protocols", () => {
    for (const bad of ["javascript:alert(1)", "data:text/html,x", "//evil.com", "ftp://x.com"]) expect(safeUrl.safeParse(bad).success).toBe(false);
    for (const good of ["/about", "https://example.com/a", "http://example.com"]) expect(safeUrl.safeParse(good).success).toBe(true);
  });
});

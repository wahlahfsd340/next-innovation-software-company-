import { describe, expect, it } from "vitest";
import { block, faqZ, pageZ, passwordPolicy, postZ, serviceZ, testimonialZ } from "../src/schemas";

describe("content schemas", () => {
  it("sanitizes rich text and rejects unknown block fields", () => {
    const ok = block.parse({ id: "a", type: "richText", data: { html: '<p onclick="x()">Hi</p><script>alert(1)</script>' } });
    expect(JSON.stringify(ok)).not.toMatch(/script|onclick/);
    expect(block.safeParse({ id: "a", type: "heading", data: { text: "x", level: 2, extra: 1 } }).success).toBe(false);
  });
  it("rejects javascript: links in buttons", () => {
    expect(block.safeParse({ id: "a", type: "button", data: { label: "x", href: "javascript:alert(1)" } }).success).toBe(false);
  });
  it("validates slugs", () => {
    expect(pageZ.safeParse({ title: "T", slug: "Bad Slug" }).success).toBe(false);
    expect(pageZ.safeParse({ title: "T", slug: "good-slug" }).success).toBe(true);
  });
  it("requires service category", () => {
    expect(serviceZ.safeParse({ title: "S", slug: "s" }).success).toBe(false);
  });
  it("accepts a minimal post, testimonial and faq", () => {
    expect(postZ.safeParse({ title: "Hello", slug: "hello" }).success).toBe(true);
    expect(testimonialZ.safeParse({ quote: "Great", author: "A" }).success).toBe(true);
    expect(faqZ.safeParse({ question: "Q", answer: "A" }).success).toBe(true);
  });
});
describe("passwordPolicy", () => {
  it("requires length, upper, lower and a number", () => {
    for (const bad of ["short1A", "alllowercase123", "ALLUPPERCASE123", "NoNumbersHereAtAll"]) expect(passwordPolicy.safeParse(bad).success).toBe(false);
    expect(passwordPolicy.safeParse("Strong-Pass-123").success).toBe(true);
  });
});

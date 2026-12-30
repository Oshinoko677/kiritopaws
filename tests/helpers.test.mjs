import { test } from "node:test";
import assert from "node:assert/strict";
import { meaningful, titleCase } from "../app/lib/text.mjs";
import { anyColumnFilter, likePattern, pageRange, parsePage } from "../app/lib/paging.mjs";
import { canOptimize, fitWithin, imageSrc, storagePath } from "../app/lib/images.mjs";
import { isActiveTab } from "../app/lib/nav.mjs";
import { isValidPhone } from "../app/lib/phone.mjs";

test("page numbers from the address are checked", () => {
  for (const bad of [undefined, "", "0", "-2", "1.5", "abc", "1e99"]) assert.equal(parsePage(bad), 1);
  assert.equal(parsePage("3"), 3);
  assert.deepEqual(pageRange(3, 12), [24, 35]);
});

test("search text is treated as plain text", () => {
  assert.equal(likePattern("50%_*"), "%50\\%\\_%");
  assert.equal(anyColumnFilter(["name"], 'a,b)"'), 'name.ilike."%a,b)\\"%"');
});

test("only our own uploads are deleted or optimized", () => {
  const base = "https://abc.supabase.co";
  const url = base + "/storage/v1/object/public/photos/u1/a.webp";
  assert.equal(storagePath(url, base), "u1/a.webp");
  assert.equal(storagePath("https://example.com/a.jpg", base), null);
  assert.equal(canOptimize(url, base), true);
  assert.equal(canOptimize("https://example.com/a.jpg", base), false);
  assert.equal(imageSrc("images/a.jpg"), "/images/a.jpg");
});

test("large photos shrink and small ones stay", () => {
  assert.deepEqual(fitWithin(4000, 3000), { width: 1600, height: 1200 });
  assert.deepEqual(fitWithin(300, 200), { width: 300, height: 200 });
});

test("one header tab is active", () => {
  assert.equal(isActiveTab("/products/4", "/products"), true);
  assert.equal(isActiveTab("/adopt/new", "/adopt"), false);
  assert.equal(isActiveTab("/products", "/"), false);
});

test("phone numbers need at least seven digits", () => {
  for (const good of ["9800000000", "+977 98-0000-0000", "01-5555555"]) assert.equal(isValidPhone(good), true);
  for (const bad of ["", "abc", "12345", "-------"]) assert.equal(isValidPhone(bad), false);
});

test("typed pet details are tidied for display", () => {
  assert.equal(titleCase("coco"), "Coco");
  assert.equal(titleCase("new baneshwor"), "New Baneshwor");
  assert.equal(titleCase(null), "");
  assert.equal(meaningful("--"), "");
  assert.equal(meaningful(" Vaccinated "), "Vaccinated");
});

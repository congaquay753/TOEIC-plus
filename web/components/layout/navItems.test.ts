import { expect, it } from "vitest";
import { NAV_ITEMS, isActive } from "./navItems";

it("has the six main sections in order", () => {
  expect(NAV_ITEMS.map((i) => i.href)).toEqual(["/", "/hoc", "/luyen-tap", "/de-thi", "/tien-do", "/tai-khoan"]);
});

it("matches home exactly and other sections by prefix", () => {
  expect(isActive("/", "/")).toBe(true);
  expect(isActive("/", "/hoc")).toBe(false);
  expect(isActive("/de-thi", "/de-thi")).toBe(true);
  expect(isActive("/de-thi", "/de-thi/demo-test-1/ket-qua")).toBe(true);
  expect(isActive("/hoc", "/hocx")).toBe(false);
});

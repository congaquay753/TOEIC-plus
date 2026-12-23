import { expect, it } from "vitest";
import { cn } from "@/lib/cn";

it("joins truthy class names with spaces", () => {
  expect(cn("a", false, "b", undefined, null, "c")).toBe("a b c");
});

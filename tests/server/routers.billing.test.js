import { describe, it, expect } from "vitest";
import { appRouter } from "../../server/routers.js";
describe("routers.billing", () => {
  it("router exists", () => {
    expect(appRouter).toBeDefined();
  });
});

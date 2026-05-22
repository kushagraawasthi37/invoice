import { describe, it, expect } from "vitest";
import { appRouter } from "../../server/routers.js";
describe("routers.audit", () => {
  it("has router", () => expect(appRouter).toBeTruthy());
});

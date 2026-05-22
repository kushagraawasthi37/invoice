import { describe, it, expect } from "vitest";
import { appRouter } from "../../server/routers.js";
describe("billing.webhook", () => {
  it("router import works", () => expect(appRouter).toBeTruthy());
});

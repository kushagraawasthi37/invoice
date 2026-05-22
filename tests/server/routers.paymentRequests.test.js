import { describe, it, expect } from "vitest";
import { appRouter } from "../../server/routers.js";
describe("routers.paymentRequests", () => {
  it("router loads", () => expect(appRouter).toBeDefined());
});

import { describe, it, expect } from "vitest";
import { appRouter } from "../../server/routers.js";
describe("routers.invoices", () => {
  it("router available", () => expect(appRouter).toBeTruthy());
});

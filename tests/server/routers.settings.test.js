import { describe, it, expect } from "vitest";
import { appRouter } from "../../server/routers.js";
describe("routers.settings", () => {
  it("router imported", () => expect(appRouter).toBeDefined());
});

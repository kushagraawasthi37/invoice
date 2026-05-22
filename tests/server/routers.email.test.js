import { describe, it, expect } from "vitest";
import { appRouter } from "../../server/routers.js";
describe("routers.email", () => {
  it("router is defined", () => {
    expect(appRouter).toBeTruthy();
  });
});

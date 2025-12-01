import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("script.generate", () => {
  it("generates a Tampermonkey script using Groq API", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.script.generate({
      prompt: "Create a simple userscript that changes the background color of google.com to light blue",
    });

    expect(result).toBeDefined();
    expect(result.script).toBeDefined();
    expect(typeof result.script).toBe("string");
    expect(result.script.length).toBeGreaterThan(0);
    // Verify it looks like a Tampermonkey script
    expect(result.script).toContain("==UserScript==");
  }, 30000); // 30 second timeout for API call
});

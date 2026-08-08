import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createMockContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "pedro-tester",
    email: "pedro@example.com",
    name: "Pedro Tester",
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

describe("Pedro AI Router Tests", () => {
  it("creates caller and checks router structure", async () => {
    const { ctx } = createMockContext();
    const caller = appRouter.createCaller(ctx);
    
    expect(caller.auth).toBeDefined();
    expect(caller.user).toBeDefined();
    expect(caller.chats).toBeDefined();
    expect(caller.ai).toBeDefined();
  });
});

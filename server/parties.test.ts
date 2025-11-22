import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("parties router", () => {
  it("should list all parties", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const parties = await caller.parties.list();

    expect(Array.isArray(parties)).toBe(true);
    expect(parties.length).toBeGreaterThan(0);
    
    // Check structure of first party
    if (parties.length > 0) {
      const party = parties[0];
      expect(party).toHaveProperty("id");
      expect(party).toHaveProperty("code");
      expect(party).toHaveProperty("clientName");
      expect(party).toHaveProperty("partyValue");
      expect(party).toHaveProperty("receivedValue");
    }
  });

  it("should get a specific party by ID", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    // First get all parties to find an ID
    const parties = await caller.parties.list();
    if (parties.length === 0) {
      expect(true).toBe(true); // Skip if no parties
      return;
    }

    const partyId = parties[0].id;
    const party = await caller.parties.get(partyId);

    expect(party).toBeDefined();
    expect(party?.id).toBe(partyId);
    expect(party).toHaveProperty("payments");
  });

  it("should get dashboard statistics", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const stats = await caller.dashboard.stats();

    expect(stats).toHaveProperty("totalParties");
    expect(stats).toHaveProperty("totalValue");
    expect(stats).toHaveProperty("totalReceived");
    expect(stats).toHaveProperty("totalPending");
    expect(stats).toHaveProperty("upcomingParties");

    expect(typeof stats.totalParties).toBe("number");
    expect(typeof stats.totalValue).toBe("number");
    expect(typeof stats.totalReceived).toBe("number");
    expect(typeof stats.totalPending).toBe("number");
    expect(typeof stats.upcomingParties).toBe("number");

    // Verify basic math
    expect(stats.totalValue).toBe(stats.totalReceived + stats.totalPending);
  });

  it("should get payments for a specific party", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    // First get all parties
    const parties = await caller.parties.list();
    if (parties.length === 0) {
      expect(true).toBe(true); // Skip if no parties
      return;
    }

    const partyId = parties[0].id;
    const payments = await caller.payments.listByParty(partyId);

    expect(Array.isArray(payments)).toBe(true);
    
    // If there are payments, check their structure
    if (payments.length > 0) {
      const payment = payments[0];
      expect(payment).toHaveProperty("id");
      expect(payment).toHaveProperty("partyId");
      expect(payment).toHaveProperty("amount");
      expect(payment.partyId).toBe(partyId);
    }
  });
});

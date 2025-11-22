import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, parties, payments, InsertParty, InsertPayment } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// TODO: add feature queries here as your schema grows.

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Party queries
export async function getAllParties() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(parties);
}

export async function getPartyById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(parties).where(eq(parties.id, id)).limit(1);
  if (result.length === 0) return undefined;
  
  const party = result[0];
  const partyPayments = await getPaymentsByPartyId(id);
  return { ...party, payments: partyPayments };
}

export async function getPartyByCode(code: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(parties).where(eq(parties.code, code)).limit(1);
  if (result.length === 0) return undefined;
  
  const party = result[0];
  const partyPayments = await getPaymentsByPartyId(party.id);
  return { ...party, payments: partyPayments };
}

export async function createParty(party: InsertParty) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(parties).values(party);
  return result;
}

export async function updateParty(id: number, updates: Partial<InsertParty>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(parties).set(updates).where(eq(parties.id, id));
}

export async function deleteParty(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.delete(parties).where(eq(parties.id, id));
}

// Payment queries
export async function getPaymentsByPartyId(partyId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(payments).where(eq(payments.partyId, partyId));
}

export async function createPayment(payment: InsertPayment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(payments).values(payment);
}

export async function deletePayment(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.delete(payments).where(eq(payments.id, id));
}

// Dashboard statistics
export async function getDashboardStats() {
  const db = await getDb();
  if (!db) {
    return {
      totalParties: 0,
      totalValue: 0,
      totalReceived: 0,
      totalPending: 0,
      upcomingParties: 0,
    };
  }

  const allParties = await db.select().from(parties);
  
  const totalValue = allParties.reduce((sum: number, p: any) => sum + p.partyValue, 0);
  const totalReceived = allParties.reduce((sum: number, p: any) => sum + p.receivedValue, 0);
  const upcomingParties = allParties.filter(
    (p: any) => p.partyDate && new Date(p.partyDate) > new Date()
  ).length;

  return {
    totalParties: allParties.length,
    totalValue,
    totalReceived,
    totalPending: totalValue - totalReceived,
    upcomingParties,
  };
}

import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Parties table - stores event information
export const parties = mysqlTable("parties", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 20 }).notNull().unique(), // e.g., "061725TH"
  clientName: varchar("clientName", { length: 255 }).notNull(),
  closingDate: timestamp("closingDate").notNull(), // Data de Fechamento
  partyDate: timestamp("partyDate"), // Data da Festa (can be null if not scheduled yet)
  partyValue: int("partyValue").notNull(), // Valor da Festa (in cents to avoid decimals)
  receivedValue: int("receivedValue").notNull().default(0), // Valor Recebido
  guests: int("guests"), // Número de convidados
  phone: varchar("phone", { length: 20 }), // Telefone do cliente
  notes: text("notes"), // Notas adicionais
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Party = typeof parties.$inferSelect;
export type InsertParty = typeof parties.$inferInsert;

// Payments table - stores individual payment records
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  partyId: int("partyId").notNull(),
  amount: int("amount").notNull(), // Valor do pagamento (in cents)
  paymentDate: timestamp("paymentDate").defaultNow().notNull(),
  notes: text("notes"), // Notas sobre o pagamento
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

// Relations
export const partiesRelations = relations(parties, ({ many }) => ({
  payments: many(payments),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  party: one(parties, {
    fields: [payments.partyId],
    references: [parties.id],
  }),
}));
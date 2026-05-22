import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, tinyint, varchar } from "drizzle-orm/mysql-core";
const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).unique(),
  passwordHash: varchar("passwordHash", { length: 255 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull()
});
const clients = mysqlTable("clients", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: text("name").notNull(),
  address: text("address"),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  deptNumber: varchar("deptNumber", { length: 100 }),
  fiscalAgent: text("fiscalAgent"),
  legalGuardian: text("legalGuardian"),
  npiNumber: varchar("npiNumber", { length: 100 }),
  einSsn: varchar("einSsn", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
});
const invoices = mysqlTable("invoices", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  clientId: int("clientId"),
  invoiceNumber: varchar("invoiceNumber", { length: 100 }).notNull(),
  status: varchar("status", { length: 50 }).default("Draft").notNull(),
  invoiceDate: varchar("invoiceDate", { length: 20 }).notNull(),
  month: varchar("month", { length: 20 }),
  providerName: text("providerName"),
  providerTitle: text("providerTitle"),
  providerAddress: text("providerAddress"),
  providerEmail: varchar("providerEmail", { length: 320 }),
  providerPhone: varchar("providerPhone", { length: 20 }),
  clientName: text("clientName"),
  clientAddress: text("clientAddress"),
  clientEmail: varchar("clientEmail", { length: 320 }),
  deptNumber: varchar("deptNumber", { length: 100 }),
  fiscalAgent: text("fiscalAgent"),
  legalGuardian: text("legalGuardian"),
  npiNumber: varchar("npiNumber", { length: 100 }),
  einSsn: varchar("einSsn", { length: 100 }),
  totalHours: decimal("totalHours", { precision: 10, scale: 2 }),
  totalAmount: decimal("totalAmount", { precision: 12, scale: 2 }),
  rateDisplay: varchar("rateDisplay", { length: 100 }),
  currency: varchar("currency", { length: 10 }).default("USD"),
  clientSignatureData: text("clientSignatureData"),
  providerSignatureData: text("providerSignatureData"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
});
const serviceRows = mysqlTable("serviceRows", {
  id: int("id").autoincrement().primaryKey(),
  invoiceId: int("invoiceId").notNull(),
  date: varchar("date", { length: 20 }),
  startTime: varchar("startTime", { length: 10 }),
  endTime: varchar("endTime", { length: 10 }),
  description: text("description"),
  hours: decimal("hours", { precision: 10, scale: 2 }),
  rate: decimal("rate", { precision: 10, scale: 2 }),
  amount: decimal("amount", { precision: 12, scale: 2 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
});
const settings = mysqlTable("settings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  bizName: text("bizName"),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  defaultRate: decimal("defaultRate", { precision: 10, scale: 2 }),
  currency: varchar("currency", { length: 10 }).default("USD"),
  invoicePrefix: varchar("invoicePrefix", { length: 20 }).default("INV"),
  colorTheme: varchar("colorTheme", { length: 20 }).default("#2c5f2e"),
  logoUrl: text("logoUrl"),
  providerLabel: text("providerLabel"),
  clientLabel: text("clientLabel"),
  defaultProviderTitle: text("defaultProviderTitle"),
  defaultClientName: text("defaultClientName"),
  defaultDescription: text("defaultDescription"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
});
const paymentRequests = mysqlTable("paymentRequests", {
  id: int("id").autoincrement().primaryKey(),
  invoiceId: int("invoiceId").notNull(),
  userId: int("userId").notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  method: varchar("method", { length: 50 }).notNull(),
  notes: text("notes"),
  status: varchar("status", { length: 50 }).default("Pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
});
const emailLogs = mysqlTable("emailLogs", {
  id: int("id").autoincrement().primaryKey(),
  invoiceId: int("invoiceId").notNull(),
  userId: int("userId").notNull(),
  recipientEmail: varchar("recipientEmail", { length: 320 }).notNull(),
  status: varchar("status", { length: 50 }).default("Sent").notNull(),
  sentAt: timestamp("sentAt").defaultNow().notNull()
});
const auditLogs = mysqlTable("auditLogs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  invoiceId: int("invoiceId").notNull(),
  action: varchar("action", { length: 50 }).notNull(),
  changes: text("changes"),
  performedBy: text("performedBy"),
  timestamp: timestamp("timestamp").defaultNow().notNull()
});
const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }),
  stripePriceId: varchar("stripePriceId", { length: 255 }),
  plan: varchar("plan", { length: 50 }).notNull().default("free"),
  status: varchar("status", { length: 50 }).notNull().default("active"),
  currentPeriodEnd: timestamp("currentPeriodEnd"),
  cancelAtPeriodEnd: tinyint("cancelAtPeriodEnd").notNull().default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
});
export {
  auditLogs,
  clients,
  emailLogs,
  invoices,
  paymentRequests,
  serviceRows,
  settings,
  subscriptions,
  users
};

import { and, eq, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { users, clients, invoices, serviceRows, settings } from "../drizzle/schema.js";
import { ENV } from "./_core/env.js";
let _db = null;
async function getDb() {
  if (!_db && ENV.databaseUrl) {
    try {
      const pool = mysql.createPool({
        uri: ENV.databaseUrl,
        ssl: { rejectUnauthorized: true },
        waitForConnections: true,
        connectionLimit: 10
      });
      _db = drizzle(pool);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}
async function upsertUser(user) {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }
  try {
    const values = {
      openId: user.openId
    };
    const updateSet = {};
    const textFields = ["name", "email", "loginMethod"];
    const assignNullable = (field) => {
      const value = user[field];
      if (value === void 0) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== void 0) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== void 0) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }
    if (!values.lastSignedIn) {
      values.lastSignedIn = /* @__PURE__ */ new Date();
    }
    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = /* @__PURE__ */ new Date();
    }
    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}
async function getUserByOpenId(openId) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return void 0;
  }
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function createInvoice(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(invoices).values(data);
  return result;
}
async function getInvoicesByUserId(userId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(invoices).where(eq(invoices.userId, userId));
}
async function getInvoicesByUserIdFiltered(userId, filters) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [eq(invoices.userId, userId)];
  if (filters.status && filters.status !== "All") {
    conditions.push(eq(invoices.status, filters.status));
  }
  if (filters.startDate) {
    conditions.push(gte(invoices.invoiceDate, filters.startDate));
  }
  if (filters.endDate) {
    conditions.push(lte(invoices.invoiceDate, filters.endDate));
  }
  return await db.select().from(invoices).where(and(...conditions));
}
async function getInvoiceById(id, userId) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(invoices).where(
    and(eq(invoices.id, id), eq(invoices.userId, userId))
  ).limit(1);
  return result[0];
}
async function updateInvoice(id, userId, data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(invoices).set(data).where(
    and(eq(invoices.id, id), eq(invoices.userId, userId))
  );
}
async function deleteInvoice(id, userId) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.delete(invoices).where(
    and(eq(invoices.id, id), eq(invoices.userId, userId))
  );
}
async function createServiceRow(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(serviceRows).values(data);
}
async function getServiceRowsByInvoiceId(invoiceId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(serviceRows).where(eq(serviceRows.invoiceId, invoiceId));
}
async function deleteServiceRowsByInvoiceId(invoiceId) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.delete(serviceRows).where(eq(serviceRows.invoiceId, invoiceId));
}
async function getSettingsByUserId(userId) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(settings).where(eq(settings.userId, userId)).limit(1);
  return result[0];
}
async function createSettings(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(settings).values(data);
}
async function updateSettings(userId, data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(settings).set(data).where(eq(settings.userId, userId));
}
async function createClient(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(clients).values(data);
}
async function getClientsByUserId(userId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(clients).where(eq(clients.userId, userId));
}
async function getClientById(id, userId) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(clients).where(
    and(eq(clients.id, id), eq(clients.userId, userId))
  ).limit(1);
  return result[0];
}
async function updateClient(id, userId, data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(clients).set(data).where(
    and(eq(clients.id, id), eq(clients.userId, userId))
  );
}
async function deleteClient(id, userId) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.delete(clients).where(
    and(eq(clients.id, id), eq(clients.userId, userId))
  );
}
import { paymentRequests } from "../drizzle/schema.js";
async function createPaymentRequest(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(paymentRequests).values(data);
  return result;
}
async function getPaymentRequestsByInvoiceId(invoiceId, userId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(paymentRequests).where(
    and(eq(paymentRequests.invoiceId, invoiceId), eq(paymentRequests.userId, userId))
  );
}
async function getPaymentRequestsByUserId(userId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(paymentRequests).where(eq(paymentRequests.userId, userId));
}
async function updatePaymentRequestStatus(id, userId, status) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(paymentRequests).set({ status }).where(
    and(eq(paymentRequests.id, id), eq(paymentRequests.userId, userId))
  );
}
import { emailLogs, auditLogs } from "../drizzle/schema.js";
async function createEmailLog(data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(emailLogs).values(data);
}
async function getEmailLogsByInvoiceId(invoiceId, userId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(emailLogs).where(
    and(eq(emailLogs.invoiceId, invoiceId), eq(emailLogs.userId, userId))
  );
}
async function createAuditLog(data) {
  const db = await getDb();
  if (!db) {
    console.warn("[Audit] DB unavailable, skipping audit log:", data.action);
    return;
  }
  try {
    await db.insert(auditLogs).values(data);
  } catch (err) {
    console.error("[Audit] Failed to write audit log:", err);
  }
}
async function getAuditLogsByInvoiceId(invoiceId, userId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(auditLogs).where(and(eq(auditLogs.invoiceId, invoiceId), eq(auditLogs.userId, userId)));
}
async function getAuditLogsByUserId(userId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(auditLogs).where(eq(auditLogs.userId, userId));
}
import { subscriptions } from "../drizzle/schema.js";
async function getSubscriptionByUserId(userId) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1);
  return result[0];
}
async function upsertSubscription(userId, data) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await getSubscriptionByUserId(userId);
  if (existing) {
    return await db.update(subscriptions).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(subscriptions.userId, userId));
  } else {
    return await db.insert(subscriptions).values({ userId, ...data });
  }
}
async function getSubscriptionByStripeCustomerId(stripeCustomerId) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(subscriptions).where(eq(subscriptions.stripeCustomerId, stripeCustomerId)).limit(1);
  return result[0];
}
async function getSubscriptionByStripeSubscriptionId(stripeSubscriptionId) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(subscriptions).where(eq(subscriptions.stripeSubscriptionId, stripeSubscriptionId)).limit(1);
  return result[0];
}
async function countInvoicesByUserId(userId) {
  const db = await getDb();
  if (!db) return 0;
  const rows = await db.select().from(invoices).where(eq(invoices.userId, userId));
  return rows.length;
}
export {
  countInvoicesByUserId,
  createAuditLog,
  createClient,
  createEmailLog,
  createInvoice,
  createPaymentRequest,
  createServiceRow,
  createSettings,
  deleteClient,
  deleteInvoice,
  deleteServiceRowsByInvoiceId,
  getAuditLogsByInvoiceId,
  getAuditLogsByUserId,
  getClientById,
  getClientsByUserId,
  getDb,
  getEmailLogsByInvoiceId,
  getInvoiceById,
  getInvoicesByUserId,
  getInvoicesByUserIdFiltered,
  getPaymentRequestsByInvoiceId,
  getPaymentRequestsByUserId,
  getServiceRowsByInvoiceId,
  getSettingsByUserId,
  getSubscriptionByStripeCustomerId,
  getSubscriptionByStripeSubscriptionId,
  getSubscriptionByUserId,
  getUserByOpenId,
  updateClient,
  updateInvoice,
  updatePaymentRequestStatus,
  updateSettings,
  upsertSubscription,
  upsertUser
};

import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, quizResponses, emailLogs, InsertQuizResponse, InsertEmailLog } from "../drizzle/schema";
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

/**
 * Save quiz response to database
 */
export async function saveQuizResponse(data: InsertQuizResponse) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot save quiz response: database not available");
    return null;
  }

  try {
    const result = await db.insert(quizResponses).values(data);
    return result;
  } catch (error) {
    console.error("[Database] Failed to save quiz response:", error);
    throw error;
  }
}

/**
 * Get quiz response by ID
 */
export async function getQuizResponseById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get quiz response: database not available");
    return undefined;
  }

  const result = await db.select().from(quizResponses).where(eq(quizResponses.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/**
 * Get all quiz responses (for admin)
 */
export async function getAllQuizResponses(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get quiz responses: database not available");
    return [];
  }

  try {
    const result = await db.select().from(quizResponses).limit(limit).offset(offset);
    return result;
  } catch (error) {
    console.error("[Database] Failed to get quiz responses:", error);
    return [];
  }
}

/**
 * Create email log entry
 */
export async function createEmailLog(data: InsertEmailLog) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create email log: database not available");
    return null;
  }

  try {
    const result = await db.insert(emailLogs).values(data);
    return result;
  } catch (error) {
    console.error("[Database] Failed to create email log:", error);
    throw error;
  }
}

/**
 * Update email log status
 */
export async function updateEmailLogStatus(
  id: number,
  status: "pending" | "sent" | "failed" | "bounced",
  errorMessage?: string
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update email log: database not available");
    return null;
  }

  try {
    const updateData: any = {
      status,
    };
    if (status === "sent") {
      updateData.sentAt = new Date();
    }
    if (errorMessage) {
      updateData.errorMessage = errorMessage;
    }

    const result = await db.update(emailLogs).set(updateData).where(eq(emailLogs.id, id));
    return result;
  } catch (error) {
    console.error("[Database] Failed to update email log:", error);
    throw error;
  }
}

/**
 * Mark quiz response as email sent
 */
export async function markQuizResponseEmailSent(quizResponseId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update quiz response: database not available");
    return null;
  }

  try {
    const result = await db
      .update(quizResponses)
      .set({ emailSent: new Date() })
      .where(eq(quizResponses.id, quizResponseId));
    return result;
  } catch (error) {
    console.error("[Database] Failed to mark email sent:", error);
    throw error;
  }
}

/**
 * Mark quiz response as owner notified
 */
export async function markQuizResponseOwnerNotified(quizResponseId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update quiz response: database not available");
    return null;
  }

  try {
    const result = await db
      .update(quizResponses)
      .set({ ownerNotified: new Date() })
      .where(eq(quizResponses.id, quizResponseId));
    return result;
  } catch (error) {
    console.error("[Database] Failed to mark owner notified:", error);
    throw error;
  }
}

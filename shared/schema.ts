import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  text: text("text").notNull(),
  status: varchar("status", { enum: ["pending", "done"] }).notNull().default("pending"),
  priority: integer("priority").default(0),
  source: varchar("source", { enum: ["rollover", "new"] }).notNull().default("new"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  date: varchar("date").notNull(), // YYYY-MM-DD format
});

export const notes = pgTable("notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  text: text("text").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  date: varchar("date").notNull(), // YYYY-MM-DD format
});

export const journalEntries = pgTable("journal_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: varchar("date").notNull().unique(), // YYYY-MM-DD format
  mood: integer("mood"), // 1-5 scale
  topOfMind: text("top_of_mind"),
  newTasks: text("new_tasks"), // JSON array of task strings
  taskReorder: text("task_reorder"), // Priority order like "3, 1, 4"
  freeformNotes: text("freeform_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const whatsappMessages = pgTable("whatsapp_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  messageId: varchar("message_id").notNull(),
  fromNumber: varchar("from_number").notNull(),
  toNumber: varchar("to_number").notNull(),
  body: text("body").notNull(),
  direction: varchar("direction", { enum: ["inbound", "outbound"] }).notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  processed: boolean("processed").default(false),
});

export const systemState = pgTable("system_state", {
  id: varchar("id").primaryKey().default("singleton"),
  currentDate: varchar("current_date").notNull(),
  lastMorningPing: timestamp("last_morning_ping"),
  lastWorkdayPing: timestamp("last_workday_ping"),
  lastEveningPing: timestamp("last_evening_ping"),
  lastNudge: timestamp("last_nudge"),
  conversationState: varchar("conversation_state", { 
    enum: ["idle", "waiting_task_rollover", "waiting_new_tasks", "waiting_task_confirmation", "waiting_journal"] 
  }).default("idle"),
  pendingTasks: text("pending_tasks"), // JSON array of task objects
});

// Insert schemas
export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true, createdAt: true, completedAt: true });
export const insertNoteSchema = createInsertSchema(notes).omit({ id: true, timestamp: true });
export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({ id: true, createdAt: true });
export const insertWhatsappMessageSchema = createInsertSchema(whatsappMessages).omit({ id: true, timestamp: true });
export const insertSystemStateSchema = createInsertSchema(systemState);

// Types
export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Note = typeof notes.$inferSelect;
export type InsertNote = z.infer<typeof insertNoteSchema>;
export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;
export type WhatsappMessage = typeof whatsappMessages.$inferSelect;
export type InsertWhatsappMessage = z.infer<typeof insertWhatsappMessageSchema>;
export type SystemState = typeof systemState.$inferSelect;
export type InsertSystemState = z.infer<typeof insertSystemStateSchema>;

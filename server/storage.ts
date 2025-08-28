import { 
  type Task, type InsertTask,
  type Note, type InsertNote,
  type JournalEntry, type InsertJournalEntry,
  type WhatsappMessage, type InsertWhatsappMessage,
  type SystemState, type InsertSystemState
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Tasks
  getTasks(date?: string): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task>;
  deleteTask(id: string): Promise<void>;
  getTaskStats(): Promise<{ completed: number; pending: number; streak: number }>;

  // Notes
  getNotes(date?: string): Promise<Note[]>;
  getNote(id: string): Promise<Note | undefined>;
  createNote(note: InsertNote): Promise<Note>;
  deleteNote(id: string): Promise<void>;

  // Journal entries
  getJournalEntries(): Promise<JournalEntry[]>;
  getJournalEntry(date: string): Promise<JournalEntry | undefined>;
  createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  updateJournalEntry(date: string, updates: Partial<JournalEntry>): Promise<JournalEntry>;

  // WhatsApp messages
  getWhatsappMessages(): Promise<WhatsappMessage[]>;
  createWhatsappMessage(message: InsertWhatsappMessage): Promise<WhatsappMessage>;
  markMessageProcessed(id: string): Promise<void>;

  // System state
  getSystemState(): Promise<SystemState>;
  updateSystemState(updates: Partial<SystemState>): Promise<SystemState>;
}

export class MemStorage implements IStorage {
  private tasks: Map<string, Task>;
  private notes: Map<string, Note>;
  private journalEntries: Map<string, JournalEntry>;
  private whatsappMessages: Map<string, WhatsappMessage>;
  private systemState: SystemState;

  constructor() {
    this.tasks = new Map();
    this.notes = new Map();
    this.journalEntries = new Map();
    this.whatsappMessages = new Map();
    
    const today = new Date().toISOString().split('T')[0];
    this.systemState = {
      id: "singleton",
      currentDate: today,
      lastMorningPing: null,
      lastWorkdayPing: null,
      lastEveningPing: null,
      lastNudge: null,
      conversationState: "idle",
      pendingTasks: null
    };

    // Initialize with some sample data for demo
    this.initializeSampleData();
  }

  private initializeSampleData() {
    const today = new Date().toISOString().split('T')[0];
    
    // Sample tasks
    const sampleTasks: InsertTask[] = [
      { text: "Finish OKR draft", status: "done", priority: 2, source: "rollover", date: today },
      { text: "Walk 5k steps", status: "pending", priority: 1, source: "rollover", date: today },
      { text: "Draft Egypt trip post", status: "pending", priority: 3, source: "new", date: today },
      { text: "Call HDFC bank", status: "pending", priority: 4, source: "new", date: today },
      { text: "Email manager about budget", status: "pending", priority: 5, source: "new", date: today }
    ];

    sampleTasks.forEach(task => {
      const id = randomUUID();
      const fullTask: Task = {
        id,
        text: task.text,
        status: task.status || "pending",
        priority: task.priority || 0,
        source: task.source || "new",
        completedAt: task.status === "done" ? new Date() : null,
        createdAt: new Date(),
        date: task.date
      };
      this.tasks.set(id, fullTask);
    });

    // Sample notes
    const sampleNotes: InsertNote[] = [
      { text: "Feeling energized after completing the OKR. Ready to tackle the next tasks.", date: today },
      { text: "Cairo hotel pricing spiked - need to look into alternatives or book soon.", date: today },
      { text: "Had a productive morning call with the team. Everyone seems aligned on Q4 goals.", date: today }
    ];

    sampleNotes.forEach(note => {
      const id = randomUUID();
      const fullNote: Note = {
        ...note,
        id,
        timestamp: new Date()
      };
      this.notes.set(id, fullNote);
    });
  }

  // Task methods
  async getTasks(date?: string): Promise<Task[]> {
    const allTasks = Array.from(this.tasks.values());
    if (date) {
      return allTasks.filter(task => task.date === date);
    }
    return allTasks.sort((a, b) => (a.priority || 0) - (b.priority || 0));
  }

  async getTask(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = randomUUID();
    const task: Task = {
      id,
      text: insertTask.text,
      status: insertTask.status || "pending",
      priority: insertTask.priority || 0,
      source: insertTask.source || "new",
      completedAt: null,
      createdAt: new Date(),
      date: insertTask.date
    };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    const task = this.tasks.get(id);
    if (!task) {
      throw new Error(`Task with id ${id} not found`);
    }
    
    const updatedTask = { 
      ...task, 
      ...updates,
      completedAt: updates.status === "done" ? new Date() : updates.status === "pending" ? null : task.completedAt
    };
    this.tasks.set(id, updatedTask);
    return updatedTask;
  }

  async deleteTask(id: string): Promise<void> {
    this.tasks.delete(id);
  }

  async getTaskStats(): Promise<{ completed: number; pending: number; streak: number }> {
    const today = new Date().toISOString().split('T')[0];
    const todaysTasks = await this.getTasks(today);
    
    const completed = todaysTasks.filter(t => t.status === "done").length;
    const pending = todaysTasks.filter(t => t.status === "pending").length;
    
    // Calculate streak (simplified - just return a mock value for now)
    const streak = 7;
    
    return { completed, pending, streak };
  }

  // Note methods
  async getNotes(date?: string): Promise<Note[]> {
    const allNotes = Array.from(this.notes.values());
    if (date) {
      return allNotes.filter(note => note.date === date);
    }
    return allNotes.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  async getNote(id: string): Promise<Note | undefined> {
    return this.notes.get(id);
  }

  async createNote(insertNote: InsertNote): Promise<Note> {
    const id = randomUUID();
    const note: Note = {
      ...insertNote,
      id,
      timestamp: new Date()
    };
    this.notes.set(id, note);
    return note;
  }

  async deleteNote(id: string): Promise<void> {
    this.notes.delete(id);
  }

  // Journal methods
  async getJournalEntries(): Promise<JournalEntry[]> {
    return Array.from(this.journalEntries.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getJournalEntry(date: string): Promise<JournalEntry | undefined> {
    return Array.from(this.journalEntries.values()).find(entry => entry.date === date);
  }

  async createJournalEntry(insertEntry: InsertJournalEntry): Promise<JournalEntry> {
    const id = randomUUID();
    const entry: JournalEntry = {
      id,
      date: insertEntry.date,
      mood: insertEntry.mood || null,
      topOfMind: insertEntry.topOfMind || null,
      newTasks: insertEntry.newTasks || null,
      taskReorder: insertEntry.taskReorder || null,
      freeformNotes: insertEntry.freeformNotes || null,
      createdAt: new Date()
    };
    this.journalEntries.set(id, entry);
    return entry;
  }

  async updateJournalEntry(date: string, updates: Partial<JournalEntry>): Promise<JournalEntry> {
    const entry = Array.from(this.journalEntries.values()).find(e => e.date === date);
    if (!entry) {
      throw new Error(`Journal entry for date ${date} not found`);
    }
    
    const updatedEntry = { ...entry, ...updates };
    this.journalEntries.set(entry.id, updatedEntry);
    return updatedEntry;
  }

  // WhatsApp methods
  async getWhatsappMessages(): Promise<WhatsappMessage[]> {
    return Array.from(this.whatsappMessages.values())
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }

  async createWhatsappMessage(insertMessage: InsertWhatsappMessage): Promise<WhatsappMessage> {
    const id = randomUUID();
    const message: WhatsappMessage = {
      ...insertMessage,
      id,
      timestamp: new Date(),
      processed: false
    };
    this.whatsappMessages.set(id, message);
    return message;
  }

  async markMessageProcessed(id: string): Promise<void> {
    const message = this.whatsappMessages.get(id);
    if (message) {
      message.processed = true;
      this.whatsappMessages.set(id, message);
    }
  }

  // System state methods
  async getSystemState(): Promise<SystemState> {
    return this.systemState;
  }

  async updateSystemState(updates: Partial<SystemState>): Promise<SystemState> {
    this.systemState = { ...this.systemState, ...updates };
    return this.systemState;
  }
}

export const storage = new MemStorage();

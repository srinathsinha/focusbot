import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTaskSchema, insertNoteSchema, insertJournalEntrySchema, insertWhatsappMessageSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Task routes
  app.get("/api/tasks", async (req, res) => {
    try {
      const date = req.query.date as string | undefined;
      const tasks = await storage.getTasks(date);
      res.json(tasks);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/tasks/stats", async (req, res) => {
    try {
      const stats = await storage.getTaskStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const taskData = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(taskData);
      res.json(task);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(500).json({ message: error.message });
      }
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const task = await storage.updateTask(id, updates);
      res.json(task);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteTask(id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Note routes
  app.get("/api/notes", async (req, res) => {
    try {
      const date = req.query.date as string | undefined;
      const notes = await storage.getNotes(date);
      res.json(notes);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/notes", async (req, res) => {
    try {
      const noteData = insertNoteSchema.parse(req.body);
      const note = await storage.createNote(noteData);
      res.json(note);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(500).json({ message: error.message });
      }
    }
  });

  app.delete("/api/notes/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteNote(id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Journal routes
  app.get("/api/journal", async (req, res) => {
    try {
      const entries = await storage.getJournalEntries();
      res.json(entries);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/journal/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const entry = await storage.getJournalEntry(date);
      if (!entry) {
        res.status(404).json({ message: "Journal entry not found" });
        return;
      }
      res.json(entry);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/journal", async (req, res) => {
    try {
      const entryData = insertJournalEntrySchema.parse(req.body);
      const entry = await storage.createJournalEntry(entryData);
      res.json(entry);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(500).json({ message: error.message });
      }
    }
  });

  // WhatsApp webhook routes
  app.post("/api/whatsapp/webhook", async (req, res) => {
    try {
      // Handle incoming WhatsApp messages
      const { From, To, Body, MessageSid } = req.body;
      
      if (!From || !To || !Body || !MessageSid) {
        res.status(400).json({ message: "Missing required webhook parameters" });
        return;
      }

      // Store the message
      const message = await storage.createWhatsappMessage({
        messageId: MessageSid,
        fromNumber: From,
        toNumber: To,
        body: Body,
        direction: "inbound",
        processed: false
      });

      // Process the message based on content
      await processIncomingMessage(message);

      res.status(200).send("OK");
    } catch (error: any) {
      console.error("Webhook error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/whatsapp/messages", async (req, res) => {
    try {
      const messages = await storage.getWhatsappMessages();
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // System state routes
  app.get("/api/system/state", async (req, res) => {
    try {
      const state = await storage.getSystemState();
      res.json(state);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/system/state", async (req, res) => {
    try {
      const updates = req.body;
      const state = await storage.updateSystemState(updates);
      res.json(state);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Test endpoint to simulate WhatsApp bot messages
  app.post("/api/whatsapp/test", async (req, res) => {
    try {
      const { message } = req.body;
      
      // Create a test message
      const testMessage = await storage.createWhatsappMessage({
        messageId: `test_${Date.now()}`,
        fromNumber: "+1234567890",
        toNumber: process.env.TWILIO_WHATSAPP_NUMBER || "+14155238886",
        body: message || "Test message",
        direction: "outbound",
        processed: true
      });

      res.json({ message: "Test message sent", data: testMessage });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper function to process incoming WhatsApp messages
async function processIncomingMessage(message: any) {
  const body = message.body.toLowerCase().trim();
  const today = new Date().toISOString().split('T')[0];

  try {
    // Handle task completion
    if (body.startsWith('done ')) {
      const keyword = body.substring(5).trim();
      const tasks = await storage.getTasks(today);
      
      // Find matching task using fuzzy matching
      const matchingTask = tasks.find(task => 
        task.status === 'pending' && 
        task.text.toLowerCase().includes(keyword)
      );

      if (matchingTask) {
        await storage.updateTask(matchingTask.id, { status: 'done' });
        
        // Send response message (in real implementation, this would use Twilio)
        await storage.createWhatsappMessage({
          messageId: `response_${Date.now()}`,
          fromNumber: process.env.TWILIO_WHATSAPP_NUMBER || "+14155238886",
          toNumber: message.fromNumber,
          body: `✅ Great! Marked "${matchingTask.text}" as done.`,
          direction: "outbound",
          processed: true
        });
      }
    }
    
    // Handle note taking
    else if (body.startsWith('/note ')) {
      const noteText = body.substring(6).trim();
      
      await storage.createNote({
        text: noteText,
        date: today
      });

      // Send response message
      await storage.createWhatsappMessage({
        messageId: `response_${Date.now()}`,
        fromNumber: process.env.TWILIO_WHATSAPP_NUMBER || "+14155238886",
        toNumber: message.fromNumber,
        body: "📝 Note saved!",
        direction: "outbound",
        processed: true
      });
    }

    // Mark the original message as processed
    await storage.markMessageProcessed(message.id);

  } catch (error) {
    console.error("Error processing message:", error);
  }
}

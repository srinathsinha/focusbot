import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTaskSchema, insertNoteSchema, insertJournalEntrySchema, insertWhatsappMessageSchema } from "@shared/schema";
import { z } from "zod";
import { WhatsAppService } from "./whatsapp-service.js";

const whatsappService = new WhatsAppService();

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
      console.log("📥 Incoming WhatsApp webhook:", req.body);
      
      let messageData = null;
      
      // Handle direct webhook format (standard Twilio webhook)
      if (req.body.From && req.body.To && req.body.Body !== undefined && req.body.MessageSid) {
        messageData = req.body;
        console.log("📦 Direct webhook format detected");
      }
      // Handle nested format (webhook wrapped in payload)
      else if (req.body.Payload) {
        console.log("🔍 Found Payload, attempting to parse...");
        try {
          const payload = JSON.parse(req.body.Payload);
          console.log("🔍 Parsed payload structure:", {
            hasWebhook: !!payload.webhook,
            hasRequest: !!(payload.webhook && payload.webhook.request),
            hasParameters: !!(payload.webhook && payload.webhook.request && payload.webhook.request.parameters)
          });
          
          if (payload.webhook && payload.webhook.request && payload.webhook.request.parameters) {
            const params = payload.webhook.request.parameters;
            console.log("🔍 Found parameters:", {
              Body: params.Body,
              From: params.From,
              MessageSid: params.MessageSid,
              To: params.To
            });
            
            if (params.Body && params.From && params.MessageSid) {
              messageData = {
                From: params.From,
                To: params.To || "whatsapp:+14155238886",
                Body: params.Body,
                MessageSid: params.MessageSid,
                ProfileName: params.ProfileName,
                WaId: params.WaId
              };
              console.log(`🎉 Successfully extracted message: "${params.Body}" from ${params.From}`);
            } else {
              console.log("❌ Missing required fields - Body:", !!params.Body, "From:", !!params.From, "MessageSid:", !!params.MessageSid);
            }
          } else {
            console.log("❌ Payload structure incomplete");
          }
        } catch (parseError: any) {
          console.log("❌ Could not parse payload JSON:", parseError.message);
        }
      }
      
      // If no valid message data found, this might be a status notification - ignore gracefully
      if (!messageData) {
        console.log("📌 No message data found, treating as status notification");
        res.status(200).send("OK");
        return;
      }

      const { From, To, Body, MessageSid } = messageData;
      console.log(`💬 Processing message: "${Body}" from ${From}`);

      // Store the incoming message
      const message = await storage.createWhatsappMessage({
        messageId: MessageSid,
        fromNumber: From,
        toNumber: To,
        body: Body,
        direction: "inbound",
        processed: false
      });

      // Process the message asynchronously
      processIncomingMessage(message).catch(error => {
        console.error("Error processing message:", error);
      });

      // Respond immediately to Twilio
      res.status(200).send("OK");
    } catch (error: any) {
      console.error("Webhook error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Webhook verification endpoint for Twilio
  app.get("/api/whatsapp/webhook", (req, res) => {
    // Twilio webhook validation
    const challenge = req.query['hub.challenge'];
    if (challenge) {
      res.send(challenge);
    } else {
      res.send("WhatsApp webhook endpoint ready");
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

  // Test endpoint to simulate incoming WhatsApp messages
  app.post("/api/whatsapp/test-incoming", async (req, res) => {
    try {
      const { message, fromNumber } = req.body;
      
      if (!message) {
        res.status(400).json({ message: "Message is required" });
        return;
      }

      // Simulate an incoming webhook from Twilio
      const webhookData = {
        From: fromNumber || "whatsapp:+1234567890",
        To: process.env.TWILIO_WHATSAPP_NUMBER || "whatsapp:+14155238886",
        Body: message,
        MessageSid: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      };

      // Process as if it came from the webhook
      const incomingMessage = await storage.createWhatsappMessage({
        messageId: webhookData.MessageSid,
        fromNumber: webhookData.From,
        toNumber: webhookData.To,
        body: webhookData.Body,
        direction: "inbound",
        processed: false
      });

      // Process the message
      await processIncomingMessage(incomingMessage);

      res.json({ 
        message: "Test message processed", 
        data: {
          incoming: incomingMessage,
          processed: true
        }
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Test endpoint to send messages directly
  app.post("/api/whatsapp/test-send", async (req, res) => {
    try {
      const { message, toNumber } = req.body;
      
      if (!message || !toNumber) {
        res.status(400).json({ message: "Message and toNumber are required" });
        return;
      }

      await sendWhatsAppMessage(toNumber, message);
      
      res.json({ message: "Test message sent successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Endpoint to show bot commands and status
  app.get("/api/whatsapp/status", async (req, res) => {
    try {
      const systemState = await storage.getSystemState();
      const recentMessages = (await storage.getWhatsappMessages()).slice(-5);
      const todaysTasks = await storage.getTasks(new Date().toISOString().split('T')[0]);
      
      res.json({
        status: "WhatsApp bot is running",
        systemState,
        recentMessages,
        todaysTasks: {
          total: todaysTasks.length,
          pending: todaysTasks.filter(t => t.status === 'pending').length,
          completed: todaysTasks.filter(t => t.status === 'done').length
        },
        availableCommands: [
          "list tasks - See all today's tasks",
          "done <keyword> - Mark task as complete", 
          "done all - Mark ALL tasks complete",
          "note <text> - Save a quick note",
          "add <text> - Add a specific task",
          "help - Show available commands",
          "Default: Any other message becomes a task"
        ],
        testEndpoints: [
          "POST /api/whatsapp/test-incoming - Simulate incoming message",
          "POST /api/whatsapp/test-send - Send test message",
          "GET /api/whatsapp/status - Show this status"
        ]
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper function to process incoming WhatsApp messages
async function processIncomingMessage(message: any) {
  const body = message.body.trim();
  const bodyLower = body.toLowerCase();
  const today = new Date().toISOString().split('T')[0];
  const userNumber = message.fromNumber;

  try {
    let responseMessage = "";

    // Handle task completion: "done <keyword>" or "done all"
    if (bodyLower.startsWith('done ')) {
      const keyword = bodyLower.substring(5).trim();
      const tasks = await storage.getTasks(today);
      const pendingTasks = tasks.filter(t => t.status === 'pending');
      
      // Handle "done all" or "done *" to mark all tasks complete
      if (keyword === 'all' || keyword === '*') {
        if (pendingTasks.length === 0) {
          responseMessage = "🎉 No pending tasks to complete! You're all caught up.";
        } else {
          // Mark all pending tasks as done
          for (const task of pendingTasks) {
            await storage.updateTask(task.id, { status: 'done' });
          }
          responseMessage = `🎉 Amazing! Marked all ${pendingTasks.length} pending tasks as complete:\n\n${pendingTasks.map((task, i) => `${i + 1}. ${task.text}`).join('\n')}\n\nGreat job crushing your goals today! 🚀`;
        }
      } else {
        // Find matching task using fuzzy matching
        const matchingTask = pendingTasks.find(task => 
          task.text.toLowerCase().includes(keyword)
        );

        if (matchingTask) {
          await storage.updateTask(matchingTask.id, { status: 'done' });
          responseMessage = `✅ Great! Marked "${matchingTask.text}" as done.`;
        } else {
          responseMessage = `🤔 Couldn't find a pending task with "${keyword}". Try 'list tasks' to see all pending tasks.`;
        }
      }
    }
    
    // Handle note taking: "/note <text>" or "note <text>"
    else if (bodyLower.startsWith('/note ') || bodyLower.startsWith('note ')) {
      const noteText = bodyLower.startsWith('/note ') 
        ? body.substring(6).trim() // Remove "/note "
        : body.substring(5).trim(); // Remove "note " 
      
      if (noteText.length > 0) {
        await storage.createNote({
          text: noteText,
          date: today
        });
        responseMessage = "📝 Note saved! Keep those thoughts flowing.";
      } else {
        responseMessage = "📝 Please add some text after note. Example: note Had a great idea for the project";
      }
    }

    // Handle adding tasks: "add task <text>" or "add <text>"
    else if (bodyLower.startsWith('add task ') || bodyLower.startsWith('add ')) {
      const taskText = bodyLower.startsWith('add task ') 
        ? body.substring(9).trim() // Remove "add task "
        : body.substring(4).trim(); // Remove "add "
      
      if (taskText.length > 0) {
        const tasks = await storage.getTasks(today);
        const nextPriority = Math.max(...tasks.map(t => t.priority || 0), 0) + 1;
        
        await storage.createTask({
          text: taskText,
          status: 'pending',
          priority: nextPriority,
          source: 'new',
          date: today
        });
        
        responseMessage = `✅ Added "${taskText}" to your task list!`;
      } else {
        responseMessage = "✅ Please add task description. Example: add Call the dentist";
      }
    }

    // Handle listing tasks: "list tasks" or "tasks"
    else if (['list tasks', 'tasks', 'list'].includes(bodyLower)) {
      const tasks = await storage.getTasks(today);
      const pendingTasks = tasks.filter(t => t.status === 'pending');
      const completedTasks = tasks.filter(t => t.status === 'done');
      
      if (pendingTasks.length === 0 && completedTasks.length === 0) {
        responseMessage = "📋 No tasks for today yet. Reply with:\n\n• 'add task <description>' to add a task";
      } else {
        let message = "📋 **Today's Tasks**\n\n";
        
        if (pendingTasks.length > 0) {
          message += "⏳ **Pending:**\n";
          pendingTasks.forEach((task, index) => {
            message += `${index + 1}. ${task.text}\n`;
          });
          message += "\n";
        }
        
        if (completedTasks.length > 0) {
          message += "✅ **Completed:**\n";
          completedTasks.forEach((task, index) => {
            message += `${index + 1}. ${task.text}\n`;
          });
        }
        
        message += "\n💡 Reply 'done <keyword>' to mark a task complete";
        responseMessage = message;
      }
    }


    // Handle help commands
    else if (['help', '?', 'commands'].includes(bodyLower)) {
      responseMessage = `🤖 **FocusPilot Commands:**\n\n• 'list tasks' - See all today's tasks\n• 'done <keyword>' - Mark task as complete\n• 'done all' - Mark ALL tasks complete\n• 'note <text>' - Save a quick note\n• 'add <text>' - Add a specific task\n\n**Default behavior:**\nJust type anything to add it as a task!\n\nExamples:\n• "Buy groceries" → adds task\n• "note Meeting went well" → saves note\n• "done groceries" → completes task`;
    }
    
    // Default: treat any other message as a task to add
    else {
      const taskText = body.trim();
      
      if (taskText.length > 0) {
        const tasks = await storage.getTasks(today);
        const nextPriority = Math.max(...tasks.map(t => t.priority || 0), 0) + 1;
        
        await storage.createTask({
          text: taskText,
          status: 'pending',
          priority: nextPriority,
          source: 'new',
          date: today
        });
        
        responseMessage = `✅ Added "${taskText}" to your task list!`;
      } else {
        responseMessage = "📝 Send me a message to add it as a task, or reply 'help' for commands.";
      }
    }

    // Send response message
    if (responseMessage) {
      await sendWhatsAppMessage(userNumber, responseMessage);
    }

    // Mark the original message as processed
    await storage.markMessageProcessed(message.id);

  } catch (error) {
    console.error("Error processing message:", error);
    
    // Send error message to user
    await sendWhatsAppMessage(userNumber, "😅 Oops, something went wrong. Please try again or reply 'help' for commands.");
  }
}

// Helper function to send WhatsApp messages
async function sendWhatsAppMessage(toNumber: string, messageBody: string) {
  try {
    // Send actual WhatsApp message via Twilio (if credentials are available)
    let messageSent = false;
    let twilioMessageId = `outbound_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    try {
      const twilioResponse = await whatsappService.sendMessage(toNumber, messageBody);
      if (twilioResponse && twilioResponse.sid) {
        twilioMessageId = twilioResponse.sid;
        messageSent = true;
        console.log(`📤 WhatsApp message sent via Twilio: ${twilioResponse.sid}`);
      }
    } catch (twilioError) {
      console.log(`📤 Twilio not configured, storing message locally: ${messageBody}`);
    }

    // Store outbound message in our system
    await storage.createWhatsappMessage({
      messageId: twilioMessageId,
      fromNumber: process.env.TWILIO_WHATSAPP_NUMBER || "whatsapp:+14155238886",
      toNumber: toNumber,
      body: messageBody,
      direction: "outbound",
      processed: true
    });
    
  } catch (error) {
    console.error("Error sending WhatsApp message:", error);
  }
}

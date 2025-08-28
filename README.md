# 🤖 FocusBot - WhatsApp Task Management System

FocusBot is a WhatsApp-integrated task and note management system designed to help users build daily discipline and maintain focus through conversational interactions. Simply text your tasks to WhatsApp and let FocusBot handle the rest!

## ✨ Features

### 💬 **WhatsApp Integration**
- **Natural task creation** - Just send any message to create a task
- **Smart task completion** - `done <keyword>` with fuzzy matching
- **Bulk operations** - `done all` to complete everything at once
- **Quick note-taking** - `note <text>` for instant thoughts
- **Real-time responses** - Immediate feedback for all actions

### 📊 **Web Dashboard**
- **Task analytics** with completion trends and statistics
- **Interactive charts** showing daily progress
- **Task management** with priority sorting and filtering
- **WhatsApp message history** with conversation logs
- **System status** monitoring and health checks

### 🎯 **Smart Commands**
- `list tasks` - See all today's tasks
- `done <keyword>` - Mark specific task complete
- `done all` - Complete all pending tasks
- `note <text>` - Save a quick note
- `help` - Show available commands
- **Default**: Any other message becomes a task!

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- PostgreSQL database
- Twilio account with WhatsApp sandbox

### 1. Clone and Install
```bash
git clone <your-repo-url>
cd focusbot
npm install
```

### 2. Environment Setup
Create `.env` file with:
```env
# Twilio WhatsApp Configuration
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# Database Configuration
DATABASE_URL=your_postgresql_connection_string
```

### 3. Database Setup
```bash
npm run db:push
```

### 4. Start Development Server
```bash
npm run dev
```

The app will be available at `http://localhost:5000`

## 📱 WhatsApp Setup

### 1. Configure Twilio Webhook
1. Go to [Twilio Console](https://console.twilio.com/)
2. Navigate to Messaging → Try it out → Send a WhatsApp message
3. Set webhook URL to: `https://your-domain.com/api/whatsapp/webhook`
4. Set HTTP method to **POST**

### 2. Test Your Bot
Send any of these messages to your WhatsApp sandbox:
- `"Buy groceries"` → Creates a task
- `"list tasks"` → Shows all tasks  
- `"done groceries"` → Marks task complete
- `"note Great meeting today"` → Saves a note
- `"help"` → Shows all commands

## 🏗️ Architecture

### Backend (Express.js)
- **`server/routes.ts`** - API endpoints and webhook handlers
- **`server/whatsapp-service.ts`** - Twilio integration and message processing
- **`server/storage.ts`** - Database interface and operations
- **`shared/schema.ts`** - Type-safe database schema definitions

### Frontend (React + TypeScript)
- **Dashboard** - Task analytics and overview
- **Task Management** - Interactive task lists and completion
- **WhatsApp Chat** - Message history and conversation logs
- **Analytics** - Charts and progress visualization

### Database Schema
- **Tasks** - With status, priority, and rollover capabilities
- **Notes** - Timestamped quick captures
- **WhatsApp Messages** - Complete conversation history
- **System State** - Automation timing and preferences

## 🔧 API Reference

### Task Management
- `GET /api/tasks` - Get today's tasks
- `POST /api/tasks` - Create new task
- `PATCH /api/tasks/:id` - Update task status
- `GET /api/tasks/stats` - Get completion statistics

### WhatsApp Integration  
- `POST /api/whatsapp/webhook` - Twilio webhook endpoint
- `GET /api/whatsapp/messages` - Message history
- `GET /api/whatsapp/status` - Bot status and commands

### Notes & Analytics
- `GET /api/notes` - Get all notes
- `POST /api/notes` - Create new note
- `GET /api/analytics/streak` - Get completion streaks

## 🚀 Deployment

### Replit Deployment (Recommended)
1. Use the **Deploy** button in your Replit workspace
2. Choose **Autoscale Deployment** for automatic scaling
3. Configure your environment variables
4. Update Twilio webhook URL to your deployed domain

### Manual Deployment
```bash
npm run build
npm run start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Commit: `git commit -m "Add new feature"`
5. Push: `git push origin feature-name`
6. Create a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For issues and questions:
1. Check the [troubleshooting guide](PRD.md#troubleshooting)
2. Review WhatsApp webhook configuration
3. Verify Twilio credentials and sandbox setup
4. Check application logs for detailed error information

---

**Built with ❤️ for productivity and focus**
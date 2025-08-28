
# 📄 Product Requirements Document (PRD)
**Product Name**: *FocusPilot (Working Title)*  
**Platform**: WhatsApp via Twilio + n8n  
**Version**: Phase 1 (Solo User MVP)  
**Goal**: Help the user build daily discipline, maximize focus, and reflect at the end of the day — using WhatsApp as the sole interface.

---

## 1. 🧭 Core Objectives
- Drive daily goal-setting, execution, and reflection.
- Use WhatsApp as a frictionless, always-on UI.
- Minimize user input fatigue via smart prompts and persistent memory.
- Enable journaling and note-taking during the day without needing a second tool.
- Store all inputs in Google Sheets for long-term trends and insights.

---

## 2. 👤 Target User
- Solo user (PM/knowledge worker)
- High agency, low time
- WhatsApp active; no interest in separate apps
- Wants automation but doesn’t want to manage it

---

## 3. 📅 Daily Workflow

### ⏰ Morning Ping – 9:00 AM IST
**Bot Message**:
```
🌅 Good morning!

📌 You had these unfinished tasks from yesterday:
1. Finish OKR draft
2. Book Cairo hotel
3. Walk 5k steps

What would you like to carry over today?
- Reply 'all' to roll over all
- Or reply with task numbers (e.g., '1, 3')
- Or reply 'none' to start fresh
```

### 🧑‍💻 Task Input Flow
**User Reply**: `1, 3`  
→ Bot response:
```
✅ Rolling over:
1. Finish OKR draft
2. Walk 5k steps

📥 What new tasks do you want to add today?  
(Reply one task per line.)
```

**User Reply**:
```
- Draft Egypt trip post  
- Call HDFC bank  
```

→ Bot final confirmation:
```
📝 Your action items for today are:
1. Finish OKR draft  
2. Walk 5k steps  
3. Draft Egypt trip post  
4. Call HDFC bank

Reply 'confirm' to lock this in.
```

**User Reply**: `confirm`

### 🚀 Workday Kickoff – 2:00 PM IST
**Bot Message**:
```
🚀 Time to focus.

Here’s your task list:
1. Finish OKR draft  
2. Walk 5k steps  
3. Draft Egypt trip post  
4. Call HDFC bank

Reply anytime with:
- 'done <task keyword>' to mark a task complete
- '/note <your thought>' to log a note
```

### ⏳ Smart Nudge – Every 3 Hours
**Trigger**: If no task completion or journal note since last ping  
**Bot Message**:
```
⏰ Just checking in — any updates on:
- Walk 5k steps  
- Call HDFC bank  

(Reply like: 'done walk')
```

### 🌙 Evening Journal – 11:30 PM IST
**Bot Message**:
```
🌙 Let’s close the day.

1. Mood rating (1–5)?  
2. What’s top of mind?  
3. Any new tasks from today? (List one per line)  
4. Reorder today’s tasks by priority (e.g., '3, 1, 4')  
5. Anything else you'd like to note?
```

**User Reply**:
```
4  
Felt focused. Still a bit tired.  
- Email manager about budget  
3, 1, 4  
Nope, all good.
```

→ Bot response:
```
📋 Final task list for tomorrow:
1. Draft Egypt trip post  
2. Finish OKR draft  
3. Call HDFC bank  
4. Email manager about budget  

Reply 'confirm' to set this for tomorrow.
```

**User Reply**: `confirm`

### 🔁 Next Morning (9:00 AM)
**Bot Message**:
```
🌅 Good morning!

✅ Carrying over your prioritized task list:
1. Draft Egypt trip post  
2. Finish OKR draft  
3. Call HDFC bank  
4. Email manager about budget

Reply with any edits or additions, or 'confirm' to continue.
```

---

## 4. 📦 Data Model (Google Sheets)

### Sheet 1: Tasks
| Date       | Task                      | Status   | Time Completed | Priority | Source (Rollover/New) |
|------------|---------------------------|----------|----------------|----------|------------------------|
| 2025-08-28 | Finish OKR draft          | Done     | 15:34          | 2        | Rollover               |

### Sheet 2: Notes
| Timestamp          | Note Text                            |
|--------------------|--------------------------------------|
| 2025-08-28 15:44   | Cairo hotel pricing spiked           |

### Sheet 3: Journal
| Date       | Mood | Top of Mind                       | New Tasks                      | Task Reorder | Freeform Notes     |
|------------|------|------------------------------------|--------------------------------|--------------|--------------------|
| 2025-08-28 | 4    | Felt focused. Still a bit tired.   | Email manager about budget     | 3, 1, 4      | No notes           |

---

## 5. 🛡 Constraints
- Single user only
- English only (Phase 1)
- No task categories/tags yet
- No visual analytics
- No third-party app integrations

---
---

## 6. 🧪 Edge Cases
- If user says "same as yesterday" → treat as 'all'
- Fuzzy match task updates ('done okr' = Finish OKR draft)
- If user doesn’t reply → ping after 30 mins, then skip
- When following up multiple times with no reply, acknowledge this and engage the user:
  - Be polite, funny, and creative
  - Encourage even a 1–2 line reply about how their day is going
  - Save the response as a `/note`

---

## 7. ⏱ Message Timing

| Time     | Event         | Notes                            |
|----------|---------------|----------------------------------|
| 09:00 AM | Morning Ping  | Task rollover + new task input   |
| 02:00 PM | Workday Ping  | Restate today’s tasks            |
| +3h gaps | Smart Nudges  | Triggered if no update/note sent |
| 11:30 PM | Evening Check | Journal + next-day planning      |

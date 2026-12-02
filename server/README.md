# MediGuard AI — Backend (Chat, Verification, Reports & Notifications)

Google Gemini API-powered backend featuring multilingual AI chatbot, conversation memory, vision-based medicine OCR verification, confidence scoring, MongoDB history tracking, medication adherence reports, and push/email notification triggers.

## Setup

```bash
cd server
npm install
cp .env.example .env
# Add your GEMINI_API_KEY and MONGODB_URI to .env
npm run dev
```

Get a Gemini API key: https://aistudio.google.com/apikey

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GEMINI_API_KEY` | Yes | — | Google Gemini API key |
| `GEMINI_MODEL` | No | `gemini-2.0-flash` | Gemini model name (Vision & Chat) |
| `MONGODB_URI` | No | `mongodb://localhost:27017/mediguard` | MongoDB connection URI for history, notifications & reports |
| `PORT` | No | `5000` | Server port |
| `CORS_ORIGINS` | No | all (dev) | Comma-separated allowed origins |
| `CHAT_MAX_HISTORY` | No | `20` | Max conversation turns stored |
| `CHAT_SESSION_TTL_MS` | No | `86400000` | Session expiry (24h) |

---

## 🔔 Notification & Alert API (`/api/notifications`)

MongoDB-backed notification engine supporting Medicine Reminders, Family Caregiver Alerts, Emergency SOS Alerts, Push & Email dispatches, and Read/Unread status tracking.

### Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/notifications` | `GET` | Get notification history (filters: `userId`, `isRead`, `type`, `limit`, `page`) |
| `/api/notifications/unread-count` | `GET` | Get count of unread notifications for user badge |
| `/api/notifications/:id/read` | `PATCH` | Mark a single notification as read (`isRead: true`, `readAt: now`) |
| `/api/notifications/read-all` | `PATCH` | Mark all unread notifications for a user as read |
| `/api/notifications/:id` | `DELETE` | Delete a notification record |
| `/api/notifications/medicine-reminder` | `POST` | Trigger a Medicine Reminder push/email alert |
| `/api/notifications/family-alert` | `POST` | Trigger a Family Caregiver alert |
| `/api/notifications/emergency-alert` | `POST` | Trigger a Critical Emergency SOS alert |
| `/api/notifications` | `POST` | Create a custom notification |

### Example Response (`POST /api/notifications/medicine-reminder`)
```json
{
  "success": true,
  "data": {
    "_id": "989b6834-092c-4f62-86a6-3e9067c07c50",
    "userId": "u123",
    "title": "⏰ Medicine Reminder: Metformin",
    "message": "It's time to take your medication: Metformin (500mg) scheduled for now.",
    "type": "MEDICINE_REMINDER",
    "channel": "ALL",
    "priority": "HIGH",
    "isRead": false,
    "readAt": null,
    "deliveryStatus": "DELIVERED",
    "metadata": {
      "medicineName": "Metformin",
      "dosage": "500mg",
      "actionUrl": "/dashboard/medicines"
    },
    "createdAt": "2026-08-11T09:18:00.000Z"
  },
  "dispatches": {
    "push": { "success": true, "pushedAt": "2026-08-11T09:18:00.000Z" },
    "email": { "success": true, "emailedTo": "user@mediguard.ai", "sentAt": "2026-08-11T09:18:00.000Z" }
  }
}
```

---

## 📊 Analytics & Reports API (`/api/reports`)

MongoDB aggregation pipelines for medication adherence, missed dose trends, daily/weekly/monthly breakdowns, and dashboard KPIs.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/reports/dashboard` | `GET` | Complete Dashboard statistics & KPI summary cards |
| `/api/reports/daily` | `GET` | Daily breakdown (scheduled, taken, missed, completion %) |
| `/api/reports/weekly` | `GET` | 7-day adherence trend breakdown by day |
| `/api/reports/monthly` | `GET` | 30-day monthly adherence metrics |
| `/api/reports/adherence` | `GET` | Per-medicine adherence rate & performance rating |
| `/api/reports/missed` | `GET` | Missed medicine analysis & count breakdown |
| `/api/reports/completion` | `GET` | Overall completion percentage (7d, 30d, 90d) |
| `/api/reports/seed` | `POST` | Seed sample medication log data for analytics testing |

---

## 💊 Medicine Verification API (`/api/verify`)

Upload medicine package/bottle image to run Gemini Vision OCR, extract medicine details, compare with expected prescription, calculate confidence score, and record history in MongoDB.

### POST `/api/verify`

**Request:** `multipart/form-data` (`image`, `expectedMedicineName`, `expectedDosage`)

---

## 💬 AI Chatbot API (`/api/chat`)

Multilingual conversational AI assistant (English, Telugu, Hindi) with history memory and domain modes.

---

## 🏗️ Architecture

```
src/
├── config/
│   ├── env.js                      # Environment variables
│   └── db.js                       # MongoDB connection & status
├── models/
│   ├── Notification.js             # Mongoose schema for notifications & read status
│   ├── VerificationHistory.js      # Mongoose schema for verification history
│   └── MedicationLog.js            # Mongoose schema for medication logs & adherence
├── prompts/
│   ├── systemPrompts.js            # Base system instructions
│   ├── categoryPrompts.js          # Domain mode prompts
│   ├── languagePrompts.js          # Language prompts & Unicode detector
│   └── templates.js                # Prompt builder facade
├── middleware/
│   ├── upload.js                   # Multer image upload
│   ├── asyncHandler.js             # Async error handler
│   └── errorHandler.js             # Centralized JSON error responses
├── services/
│   ├── notificationService.js      # Push/Email dispatches & read/unread tracking
│   ├── geminiService.js            # Gemini Chat API
│   ├── visionService.js            # Gemini Vision OCR API
│   ├── verificationService.js      # Medicine matching & confidence scoring
│   ├── historyService.js           # Verification history service
│   ├── reportService.js            # MongoDB Aggregation pipelines for analytics
│   └── memoryService.js            # Chat session memory store
├── controllers/
│   ├── notificationController.js   # Notification handlers
│   ├── chatController.js           # Chat handlers
│   ├── verificationController.js   # Verification handlers
│   └── reportController.js         # Report & analytics handlers
└── routes/
    ├── notificationRoutes.js       # Notification endpoints
    ├── chatRoutes.js               # Chat endpoints
    ├── verificationRoutes.js       # Verification endpoints
    └── reportRoutes.js             # Report & analytics endpoints
```

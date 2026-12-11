# CampusCare AI — Complete Project Documentation

> A multi-tenant, AI-powered campus management platform. Students submit complaints, faculty resolve them, admins manage users and notices, and an AI assistant answers campus-related questions using uploaded college documents and live web research.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Architecture Overview](#3-architecture-overview)
4. [User Roles & Permissions](#4-user-roles--permissions)
5. [Multi-Tenancy Design](#5-multi-tenancy-design)
6. [Project File Structure](#6-project-file-structure)
7. [Backend — Detailed File Reference](#7-backend--detailed-file-reference)
   - [Entry Points](#71-entry-points)
   - [Configuration](#72-configuration)
   - [Middlewares](#73-middlewares)
   - [Modules](#74-modules)
   - [Utils](#75-utils)
   - [Scripts & Seeders](#76-scripts--seeders)
8. [Frontend — Detailed File Reference](#8-frontend--detailed-file-reference)
   - [App Pages](#81-app-pages)
   - [Components](#82-components)
   - [Services](#83-services)
   - [Lib](#84-lib)
9. [Database Models](#9-database-models)
10. [API Endpoints Reference](#10-api-endpoints-reference)
11. [AI System — How It Works](#11-ai-system--how-it-works)
12. [Authentication & Security Flow](#12-authentication--security-flow)
13. [Complaint Lifecycle](#13-complaint-lifecycle)
14. [Notice & Notification Flow](#14-notice--notification-flow)
15. [Environment Variables](#15-environment-variables)
16. [Running the Project Locally](#16-running-the-project-locally)

---

## 1. Project Overview

CampusCare AI is a full-stack, multi-tenant platform where every college is an isolated tenant. It serves five types of users:

| Role | What they do |
|---|---|
| **Platform Super Admin** | Manages the platform: creates colleges and college admins |
| **College Admin** | Manages students, faculty, departments, notices, and complaints within their college |
| **HOD** | Manages their department's complaints, faculty, and notices |
| **Faculty** | Views and resolves complaints assigned to them |
| **Student** | Submits complaints, reads notices, and chats with the AI assistant |

The AI assistant has three operating modes:
- **General AI** — answers general knowledge questions using the LLM
- **College Knowledge AI** — answers questions using PDF/DOCX documents uploaded by the college admin, retrieved via vector similarity search
- **Research AI** — answers research questions using live web sources fetched from the Tavily API

---

## 2. Tech Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Node.js | ESM (ES Modules) | Runtime |
| Express.js | v5.3.0 | HTTP framework |
| MongoDB | — | Database |
| Mongoose | v9.13.2 | MongoDB ODM |
| Ollama | Local | Runs LLaMA 3.2 (3B) for AI chat and `nomic-embed-text` for embeddings |
| Tavily API | External | Web research source fetching |
| bcryptjs | v3.0.3 | Password hashing (12 salt rounds) |
| jsonwebtoken | v9.0.3 | JWT generation and verification |
| csrf-csrf | v4.1.0 | Double Submit Cookie CSRF protection |
| nodemailer | v10.6.3 | Email OTP via Gmail SMTP |
| multer | v2.5.0 | File upload handling (PDF/DOCX, in-memory) |
| pdf-parse | v1.1.1 | PDF text extraction |
| mammoth | v1.13.1 | DOCX text extraction |
| helmet | v8.3.0 | HTTP security headers |
| cors | v2.8.6 | Cross-origin resource sharing |
| cookie-parser | v1.4.7 | HTTP-only cookie parsing |
| dotenv | v18.0.10 | Environment variable loading |
| nodemon | v3.1.14 | Dev server auto-restart |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| Next.js | 16.5.0 | React framework (App Router) |
| React | 19.3.1 | UI library |
| Tailwind CSS | 4.3.3 | Utility-first styling |
| Axios | v1.22.0 | HTTP client with interceptors |
| Lucide React | v1.87.0 | Icon library |
| Recharts | v3.11.3 | Chart components |
| SweetAlert2 | v11.26.26 | Modal alerts and confirmations |

---

## 3. Architecture Overview

```
CampusCare-AI/
├── backend/           → Express REST API (Node.js, ESM)
└── frontend/          → Next.js App Router SPA
```

### Request Flow (High Level)

```
Browser (Next.js)
    │
    │  HTTPS + HTTP-only cookie (JWT) + X-CSRF-Token header
    ▼
Express App (app.js)
    │
    ├── helmet()           → Security headers
    ├── cors()             → Whitelist frontend origin
    ├── cookieParser()     → Read JWT from cookie
    │
    ├── authenticateUser   → Verify JWT, fetch live user from DB
    ├── requireCollegeTenant → Set req.tenantId = user.collegeId
    ├── authorizeRoles()   → Check role against allowed list
    ├── doubleCsrfProtection → Validate CSRF token
    │
    └── Route Handler (controller)
            │
            ├── MongoDB (Mongoose models)
            └── Ollama / Tavily (AI services)
```

### Multi-Tenant Isolation

Every MongoDB query on college-scoped data (complaints, notices, students, etc.) includes `collegeId: req.tenantId`. The `tenantId` is set from the authenticated user's `collegeId` — never from request body — so users can never read or write another college's data.

---

## 4. User Roles & Permissions

```
platform_super_admin
  ├── Create / manage colleges
  ├── Create / manage college admins
  └── No college-scoped access

college_admin  (scoped to one college)
  ├── Manage departments (create, update, assign HOD)
  ├── Manage students (CRUD)
  ├── Manage faculty (CRUD)
  ├── Manage complaints (view all, assign to faculty, update status/priority)
  ├── Create and publish notices
  ├── Upload / delete AI knowledge documents
  └── View complaint statistics

hod  (scoped to one department within a college)
  ├── View complaints in own department
  ├── Assign complaints to own department faculty
  ├── Create and publish notices
  ├── Create faculty in own department
  └── View department faculty list

faculty  (scoped to one department within a college)
  ├── View complaints assigned to them
  └── Update complaint status to in_progress or resolved (with remarks)

student  (scoped to one college)
  ├── Register and log in
  ├── Submit complaints
  ├── View own complaints
  ├── Read published notices
  ├── View and manage in-app notifications
  └── Chat with AI assistant (all three modes)
```

---

## 5. Multi-Tenancy Design

CampusCare AI is a **shared-database, shared-schema** multi-tenant system. Each college is a tenant identified by its MongoDB `_id` stored as `collegeId` on every document.

### How Isolation Is Enforced

1. **`requireCollegeTenant` middleware** reads `req.user.collegeId` (set by `authenticateUser` from the live DB row) and sets `req.tenantId`. This value comes exclusively from the authenticated session, never from query parameters or request bodies.

2. **`buildTenantFilter(req, extraFilters)`** utility always merges `{ collegeId: req.tenantId }` into every MongoDB query, so it is structurally impossible to query outside your college.

3. **`platform_super_admin`** does not go through `requireCollegeTenant` — they have a separate route layer that bypasses tenant restrictions entirely.

4. **Compound indexes** on `collegeId` are added to every major collection for query performance.

---

## 6. Project File Structure

```
CampusCare-AI/
├── backend/
│   ├── .env                            # Environment variables (not committed)
│   ├── .env.example                    # Template for env variables
│   ├── package.json
│   ├── check-colleges.js               # One-off debug script
│   └── src/
│       ├── server.js                   # Starts the HTTP server, handles graceful shutdown
│       ├── app.js                      # Express app: middleware stack, route registration
│       ├── config/
│       │   └── db.js                   # Mongoose connection logic
│       ├── middlewares/
│       │   ├── auth.middleware.js      # JWT verification, attaches req.user
│       │   ├── role.middleware.js      # Role-based access control
│       │   ├── tenant.middleware.js    # Sets req.tenantId from req.user.collegeId
│       │   └── csrf.middleware.js      # Double Submit Cookie CSRF (csrf-csrf)
│       ├── modules/
│       │   ├── auth/
│       │   │   ├── auth.controller.js  # register, login, logout, verifyOtp, resendOtp, getMe
│       │   │   ├── auth.routes.js      # /api/auth/*
│       │   │   ├── jwt.utils.js        # generateToken, verifyToken
│       │   │   ├── otp.utils.js        # generateEmailOtp, hashEmailOtp, getOtpExpiry
│       │   │   └── password.utils.js   # hashPassword, comparePassword (bcryptjs)
│       │   ├── users/
│       │   │   ├── user.model.js       # User schema (all roles in one collection)
│       │   │   ├── user.controller.js  # Faculty CRUD (admin and HOD)
│       │   │   └── user.routes.js      # /api/users/*
│       │   ├── colleges/
│       │   │   ├── college.model.js    # College schema
│       │   │   ├── college.controller.js # Full CRUD (super admin only)
│       │   │   └── college.routes.js   # /api/colleges/*
│       │   ├── admins/
│       │   │   ├── admin.controller.js # Create / manage college admins (super admin only)
│       │   │   └── admin.routes.js     # /api/admins/*
│       │   ├── departments/
│       │   │   ├── department.model.js # Department schema (links college + HOD)
│       │   │   ├── department.controller.js # CRUD + HOD assignment
│       │   │   └── department.routes.js # /api/departments/*
│       │   ├── students/
│       │   │   ├── student.controller.js # CRUD with tenant isolation, email OTP
│       │   │   └── student.routes.js   # /api/students/*
│       │   ├── complaints/
│       │   │   ├── complaint.model.js  # Complaint schema
│       │   │   ├── complaint.controller.js # Student submit, admin manage, faculty resolve, HOD view
│       │   │   └── complaint.routes.js # /api/complaints/*
│       │   ├── notices/
│       │   │   ├── notice.model.js     # Notice schema
│       │   │   ├── notice.controller.js # Create, publish, audience targeting + notification dispatch
│       │   │   └── notice.routes.js    # /api/notices/*
│       │   ├── notifications/
│       │   │   ├── notification.model.js # In-app notification schema
│       │   │   ├── notification.controller.js # Fetch, mark as read, mark all as read
│       │   │   └── notification.routes.js # /api/notifications/*
│       │   └── ai/
│       │       ├── ai.model.js              # AIChat schema (messages array per chat)
│       │       ├── ai.knowledge.model.js    # AIKnowledge schema (document + embedded chunks)
│       │       ├── ai.controller.js         # chatWithAI, getMyChats, getChatById, deleteMyChat
│       │       ├── ai.knowledge.controller.js # uploadKnowledge, getKnowledge, deleteKnowledge
│       │       ├── ai.routes.js             # /api/ai/*
│       │       ├── ai.service.js            # Ollama LLaMA 3.2 inference (chat completion)
│       │       ├── ai.chat.service.js       # Chat CRUD (create, save, edit, delete)
│       │       ├── ai.document.service.js   # PDF/DOCX extraction, chunking, embedding pipeline
│       │       ├── ai.chunk.service.js      # Text normalisation + overlapping chunk splitter
│       │       ├── ai.embedding.service.js  # Ollama nomic-embed-text vector generation
│       │       ├── ai.retrieval.service.js  # Cosine similarity vector search over stored chunks
│       │       ├── ai.intent.service.js     # Keyword-based intent detection (general/college/research)
│       │       └── ai.research.service.js   # Tavily API web search
│       ├── utils/
│       │   ├── email.utils.js          # Gmail SMTP transporter (nodemailer)
│       │   └── tenant.utils.js         # buildTenantFilter() helper
│       ├── scripts/
│       │   ├── createSuperAdmin.js     # One-time CLI script to seed platform super admin
│       │   ├── resetSuperAdminPassword.js # Reset super admin password via CLI
│       │   └── verifySuperAdmin.js     # Verify super admin exists in DB
│       └── seeders/
│           └── createAdmin.js          # Seed a college admin
│
├── frontend/
│   ├── .env.local                      # NEXT_PUBLIC_API_URL
│   ├── next.config.mjs                 # Next.js config (Turbopack + Tailwind)
│   ├── jsconfig.json                   # Path aliases (@/ → src/)
│   ├── package.json
│   └── src/
│       ├── app/
│       │   ├── layout.js               # Root layout (metadata, global CSS)
│       │   ├── page.js                 # Login page (role-based redirect after login)
│       │   ├── globals.css             # Tailwind base styles
│       │   │
│       │   ├── dashboard/              # Student portal
│       │   │   ├── layout.js           # Student layout wrapper
│       │   │   ├── page.js             # Student dashboard (stats, recent complaints, notices, notifications)
│       │   │   ├── submit-complaint/page.js  # Submit new complaint form
│       │   │   ├── my-complaints/
│       │   │   │   ├── page.js         # List all own complaints
│       │   │   │   └── [id]/page.js    # Single complaint detail
│       │   │   ├── notices/page.js     # Published notices for student
│       │   │   └── ai-chat/page.js     # Full-screen AI chat interface
│       │   │
│       │   ├── admin/                  # College Admin portal
│       │   │   ├── layout.js           # Admin layout wrapper
│       │   │   ├── page.js             # Admin dashboard (complaint stats, recent complaints)
│       │   │   ├── complaints/page.js  # Complaint management (filter, assign, status, priority)
│       │   │   ├── departments/page.js # Department management (create, HOD assignment)
│       │   │   ├── faculty/page.js     # Faculty management
│       │   │   ├── knowledge/page.js   # AI knowledge document upload/delete
│       │   │   ├── notices/page.js     # Notice management
│       │   │   └── students/
│       │   │       ├── page.js         # Student list
│       │   │       └── [id]/page.js    # Student detail
│       │   │
│       │   ├── hod/                    # HOD portal
│       │   │   ├── layout.js
│       │   │   ├── dashboard/page.js   # HOD dashboard
│       │   │   ├── complaints/page.js  # Department complaint list + faculty assignment
│       │   │   ├── faculty/page.js     # Department faculty list
│       │   │   ├── notices/page.js     # Create and manage notices
│       │   │   └── reports/page.js     # Department reports
│       │   │
│       │   ├── faculty/                # Faculty portal
│       │   │   ├── layout.js
│       │   │   ├── dashboard/page.js   # Faculty dashboard
│       │   │   ├── complaints/page.js  # Assigned complaints + status update
│       │   │   └── notices/page.js     # Published notices
│       │   │
│       │   └── super-admin/            # Platform Super Admin portal
│       │       ├── layout.js
│       │       ├── page.js             # Super admin dashboard (college stats)
│       │       ├── colleges/
│       │       │   ├── page.js         # College list
│       │       │   └── [id]/page.js    # College detail / edit
│       │       ├── admins/
│       │       │   ├── page.js         # College admin list
│       │       │   └── [id]/page.js    # Admin detail / edit
│       │       ├── add-college/page.js # Register new college form
│       │       └── add-admin/page.js   # Create college admin form
│       │
│       ├── components/
│       │   ├── layout/
│       │   │   ├── Sidebar.js          # Collapsible sidebar (mobile + desktop)
│       │   │   └── Topbar.js           # Top navigation bar
│       │   └── dashboard/
│       │       ├── page.js             # Dashboard page component
│       │       ├── StatsCards.js       # Reusable stat card grid
│       │       ├── ComplaintsChart.js  # Complaint status chart (Recharts)
│       │       └── RecentComplaints.js # Recent complaints table
│       │
│       ├── services/
│       │   ├── aiService.js            # sendMessage, getMyChats, getChatById, deleteChat
│       │   ├── complaintService.js     # Student + admin complaint API calls
│       │   ├── departmentService.js    # Department API calls
│       │   ├── notificationService.js  # Notification fetch, mark read, mark all read
│       │   └── studentService.js       # Student management API calls
│       │
│       └── lib/
│           └── api.js                  # Axios instance with CSRF interceptor
│
└── docs/
    └── TEST_CREDENTIALS.md             # Test credentials for each role
```

---

## 7. Backend — Detailed File Reference

### 7.1 Entry Points

#### `src/server.js`
Bootstraps the application:
1. Calls `connectDB()` to establish the MongoDB connection.
2. Starts the Express HTTP server on `process.env.PORT` (default 5000).
3. Registers `SIGTERM` and `SIGINT` handlers for graceful shutdown (closes HTTP server then mongoose connection).

#### `src/app.js`
Builds and exports the Express app:
- Applies `helmet()`, `cors()`, `express.json()` (10 KB limit), `express.urlencoded()`, `cookieParser()`.
- Mounts all route modules under `/api/*`.
- Provides a health check at `GET /api/health`.
- Handles 404s and global errors with consistent JSON responses.

---

### 7.2 Configuration

#### `src/config/db.js`
- Connects to MongoDB via `MONGO_URI`.
- Sets `serverSelectionTimeoutMS: 10000` and `connectTimeoutMS: 10000`.
- Monitors and logs disconnect and error events.

---

### 7.3 Middlewares

#### `auth.middleware.js` — `authenticateUser`
1. Reads `token` from the HTTP-only cookie.
2. Verifies it with `verifyToken()` (HS256, issuer/audience checks).
3. Fetches the live user record from MongoDB (checks `status: active`, `isDeleted: false`).
4. Attaches `req.user = { userId, name, email, role, collegeId, departmentId }`.

This DB lookup on every request means role changes and account suspensions take effect immediately without token invalidation.

#### `role.middleware.js` — `authorizeRoles(...roles)`
Returns a middleware that checks `req.user.role` against the provided list. Returns 403 if not allowed.

#### `tenant.middleware.js` — `requireCollegeTenant`
- Rejects `platform_super_admin` (they use separate routes).
- Sets `req.tenantId = req.user.collegeId`.
- Rejects if `collegeId` is absent.

#### `csrf.middleware.js`
Uses the `csrf-csrf` library's **Double Submit Cookie** pattern:
- In production the cookie is `__Host-csrf-token`; in development it is `csrf-token`.
- The CSRF token is bound to the user's JWT cookie via `getSessionIdentifier`.
- `generateCsrfToken` is called on `GET /api/auth/csrf-token`.
- `doubleCsrfProtection` guards all state-mutating routes (POST, PATCH, DELETE).

---

### 7.4 Modules

#### `modules/auth/`

| File | Responsibility |
|---|---|
| `auth.controller.js` | `registerUser` (creates student, sends OTP), `loginUser` (sets JWT cookie), `getCurrentUser`, `verifyEmailOtp`, `resendVerificationOtp`, `logoutUser` (clears cookie) |
| `auth.routes.js` | Mounts under `/api/auth`. Public: `/register`, `/login`. Protected: `/me`, `/verify-email`, `/resend-verification-otp`, `/csrf-token`, `/logout` |
| `jwt.utils.js` | `generateToken(user)` — signs HS256 JWT (1-day expiry, issuer + audience claims). `verifyToken(token)` — verifies with same constraints |
| `otp.utils.js` | `generateEmailOtp()` — `crypto.randomInt` 6-digit number. `hashEmailOtp(otp)` — SHA-256 hex hash. `getOtpExpiry()` — `Date.now() + 10 minutes` |
| `password.utils.js` | `hashPassword(password)` — bcryptjs, 12 salt rounds. `comparePassword(entered, hash)` |

**Registration flow:**
1. Validate inputs, check college exists and is active.
2. Check email uniqueness.
3. Create user with `role: "student"`.
4. Generate 6-digit OTP, hash it (SHA-256), store hash + expiry, send plain OTP via email.
5. Return user object + `emailSent` flag.

**Login flow:**
1. Validate credentials.
2. Fetch user with `+passwordHash` projection.
3. `bcrypt.compare`.
4. Set HTTP-only `token` cookie (1-day, `sameSite: lax`, `secure` in production).

---

#### `modules/users/`

The `User` model is shared by all roles:

```
User {
  name, email, passwordHash (select: false),
  role: enum[platform_super_admin, college_admin, hod, faculty, student, auditor],
  collegeId (required unless super admin),
  departmentId (optional),
  status: enum[active, inactive, suspended],
  isEmailVerified,
  emailVerificationOtpHash (select: false),
  emailVerificationOtpExpiresAt (select: false),
  isDeleted (soft delete flag)
}
```

`user.controller.js` handles faculty management:
- `createDepartmentFaculty` — HOD creates faculty in their own department.
- `createFaculty` / `getAllFaculty` / `updateFaculty` / `updateFacultyStatus` — College Admin operations.

---

#### `modules/colleges/`

```
College {
  name, code (unique, uppercase), email, phone, address,
  status: enum[active, inactive, suspended],
  isDeleted
}
```

All routes under `/api/colleges` are locked to `platform_super_admin`. Supports full CRUD: create, list, get by ID, update fields, update status, soft delete.

---

#### `modules/admins/`

Manages users with `role: "college_admin"`. All routes locked to `platform_super_admin`.
- `createAdmin` — creates a college admin linked to a specific active college.
- `getAllAdmins` — lists all non-deleted college admins, populates `collegeId`.
- `updateAdmin` — name, email (triggers `isEmailVerified = false` on change), collegeId.
- `updateAdminStatus` — active / inactive / suspended.
- `deleteAdmin` — soft delete (`isDeleted: true`, `status: "inactive"`).

---

#### `modules/departments/`

```
Department {
  name, code (unique within college — compound index on collegeId+code),
  collegeId, description, hodId (ref User), status: enum[active, inactive]
}
```

All routes locked to `college_admin` with tenant isolation:
- `createDepartment` — name + code required.
- `createDepartmentHOD` — creates a user with `role: "hod"`, assigns them to the department's `hodId`.
- `getAllDepartments` — lists all departments for the admin's college.
- `updateDepartment` / `updateDepartmentStatus`.

---

#### `modules/students/`

Managed by `college_admin`. Student accounts can also self-register via `/api/auth/register`. Admin-side CRUD includes search, pagination, department filter, and soft delete. Creating a student admin-side also sends the email OTP.

---

#### `modules/complaints/`

```
Complaint {
  title, description,
  category: enum[classroom, hostel, library, washroom, electricity, water, other],
  priority: enum[low, medium, high, urgent],
  status: enum[pending, in_progress, resolved, rejected],
  studentId, collegeId, departmentId,
  assignedTo (faculty), assignedBy (admin/hod), assignedAt,
  resolutionRemarks
}
```

**Route matrix:**

| Method + Path | Role | Action |
|---|---|---|
| `POST /api/complaints` | student | Submit new complaint |
| `GET /api/complaints/my` | student | Own complaints |
| `GET /api/complaints/:id` | student | Own complaint detail |
| `GET /api/complaints/admin` | college_admin | All complaints (paginated, filterable) |
| `GET /api/complaints/admin/stats` | college_admin | Count by status/priority |
| `GET /api/complaints/admin/:id` | college_admin | Complaint detail |
| `POST /api/complaints/admin/:id/assign` | college_admin, hod | Assign to faculty |
| `PATCH /api/complaints/admin/:id/status` | college_admin | Update status |
| `PATCH /api/complaints/admin/:id/priority` | college_admin | Update priority |
| `GET /api/complaints/faculty/assigned` | faculty | Assigned complaints |
| `PATCH /api/complaints/faculty/:id/status` | faculty | Set in_progress or resolved |
| `GET /api/complaints/hod/department` | hod | Department complaints |
| `GET /api/complaints/hod/faculty` | hod | Department faculty list |

**Assignment rules:**
- Faculty and complaint must belong to the same department.
- HOD can only assign within their own department (verified by `department.hodId === req.user.userId`).
- Faculty must have an active status and an assigned department.

---

#### `modules/notices/`

```
Notice {
  title, content,
  category: enum[academic, examination, event, holiday, general, other],
  targetAudience: array of enum[student, faculty, hod, college_admin],
  departmentIds: array (optional, for department-specific targeting),
  status: enum[draft, published, archived],
  authorId, collegeId, publishedAt, expiresAt
}
```

**Publish flow:** When a notice is published (`PATCH /api/notices/:id/publish`), the system:
1. Sets `status: "published"` and `publishedAt: now`.
2. Queries all active users in the college matching the target audience.
3. Filters by department if `departmentIds` are set.
4. Creates one `Notification` document per recipient.

---

#### `modules/notifications/`

```
Notification {
  recipientId, noticeId, title, message,
  type: enum[notice, complaint, system],
  isRead, readAt, collegeId
}
```

Routes:
- `GET /api/notifications` — recipient's notifications, sorted newest first.
- `PATCH /api/notifications/:id/read` — mark single as read (atomic, only if currently unread).
- `PATCH /api/notifications/mark-all-read` — bulk mark all as read.

---

#### `modules/ai/`

This is the most complex module. See [Section 11](#11-ai-system--how-it-works) for the full flow.

| File | Responsibility |
|---|---|
| `ai.model.js` | `AIChat` — stores conversation history (array of `{role, content}` messages per user per college) |
| `ai.knowledge.model.js` | `AIKnowledge` — stores uploaded documents with their extracted text and embedded chunks |
| `ai.controller.js` | HTTP handlers: `chatWithAI`, `getMyChats`, `getMyChatById`, `deleteMyChat` |
| `ai.knowledge.controller.js` | HTTP handlers: `uploadKnowledgeDocument`, `getKnowledgeDocuments`, `deleteKnowledgeDocument` |
| `ai.routes.js` | Mounts all AI routes under `/api/ai`, configures multer (10 MB, PDF/DOCX only) |
| `ai.service.js` | Builds the prompt (with knowledge/research context), calls Ollama `/api/chat`, returns `{response, model}` |
| `ai.chat.service.js` | MongoDB CRUD for chat sessions: create, get user chats, get by ID, save messages, edit message, delete |
| `ai.document.service.js` | Extracts text from PDF/DOCX, chunks it, generates embeddings for each chunk, saves to `AIKnowledge` |
| `ai.chunk.service.js` | Splits text into 1000-character chunks with 150-character overlap, breaking at word boundaries |
| `ai.embedding.service.js` | Calls Ollama `/api/embed` with `nomic-embed-text` model, returns a float array |
| `ai.retrieval.service.js` | Loads all active college documents, computes cosine similarity against query embedding, returns top-5 chunks (threshold ≥ 0.35) |
| `ai.intent.service.js` | Keyword matching against three lists to decide: `general`, `college`, or `research` |
| `ai.research.service.js` | Calls Tavily `/search`, validates URLs, returns up to 5 source objects |

---

### 7.5 Utils

#### `utils/tenant.utils.js` — `buildTenantFilter(req, extraFilters)`
Throws if `req.tenantId` is missing or invalid. Returns `{ ...extraFilters, collegeId: req.tenantId }`. Every controller that queries tenant-scoped data calls this.

#### `utils/email.utils.js`
Creates a nodemailer transporter connected to Gmail SMTP (port 465, SSL). Exports `sendVerificationEmail(email, name, otp)` which sends an HTML email with the 6-digit OTP.

---

### 7.6 Scripts & Seeders

#### `scripts/createSuperAdmin.js`
Run once to create the platform super admin. Reads `SUPER_ADMIN_NAME`, `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD` from `.env`. Requires password ≥ 12 characters. Run with:
```bash
node src/scripts/createSuperAdmin.js
```

#### `scripts/resetSuperAdminPassword.js`
Resets the super admin's password via CLI.

#### `scripts/verifySuperAdmin.js`
Checks if the super admin account exists and prints its details.

#### `seeders/createAdmin.js`
Seeds a sample college admin for development.

---

## 8. Frontend — Detailed File Reference

### 8.1 App Pages

#### `app/page.js` — Login Page
- Split-panel design: branding panel (left) + login form (right).
- On successful login, reads `user.role` and routes to the appropriate dashboard:
  - `student` → `/dashboard`
  - `faculty` → `/faculty/dashboard`
  - `hod` → `/hod/dashboard`
  - `college_admin` → `/admin`
  - `platform_super_admin` → `/super-admin`

#### Student Dashboard (`/dashboard/*`)
| Page | Description |
|---|---|
| `page.js` | Displays complaint stats (total, pending, in-progress, resolved), recent complaints list, published notices, notification bell with dropdown |
| `submit-complaint/page.js` | Form to submit a new complaint (title, description, category) |
| `my-complaints/page.js` | Table of all own complaints with status badges |
| `my-complaints/[id]/page.js` | Detailed view of a single complaint |
| `notices/page.js` | Published notices targeting the student's role |
| `ai-chat/page.js` | Full AI chat UI: sidebar with chat history, main message area, smart text input (auto-growing textarea, Enter to send, Shift+Enter for newline, global Ctrl+V paste), copy/edit actions on messages, source citations for research responses |

#### Admin Dashboard (`/admin/*`)
| Page | Description |
|---|---|
| `page.js` | Stats cards, complaint status chart, recent complaints table, quick action buttons |
| `complaints/page.js` | Full complaint management: filters (status, priority, category), pagination, assign to faculty modal, status/priority updates |
| `departments/page.js` | Create departments, assign HODs |
| `faculty/page.js` | Faculty list, create/edit/status update |
| `knowledge/page.js` | Upload PDF/DOCX for AI knowledge base, list uploaded documents, delete |
| `notices/page.js` | Create, publish, manage notices with audience targeting |
| `students/page.js` | Student list with search and filters |
| `students/[id]/page.js` | Student detail view |

#### HOD Dashboard (`/hod/*`)
| Page | Description |
|---|---|
| `dashboard/page.js` | Department-scoped complaint stats |
| `complaints/page.js` | Department complaints + assign to faculty |
| `faculty/page.js` | Department faculty list |
| `notices/page.js` | Create and manage department notices |
| `reports/page.js` | Department-level reports |

#### Faculty Dashboard (`/faculty/*`)
| Page | Description |
|---|---|
| `dashboard/page.js` | Assigned complaint summary |
| `complaints/page.js` | Assigned complaints list, update to in_progress or resolved with remarks |
| `notices/page.js` | Published notices |

#### Super Admin Dashboard (`/super-admin/*`)
| Page | Description |
|---|---|
| `page.js` | Platform overview: total/active/inactive/suspended colleges, status bar chart, quick actions |
| `colleges/page.js` | College list with status filter |
| `colleges/[id]/page.js` | College detail / edit form |
| `admins/page.js` | College admin list |
| `admins/[id]/page.js` | Admin detail / edit form |
| `add-college/page.js` | Register new college form |
| `add-admin/page.js` | Create college admin form |

---

### 8.2 Components

#### `components/layout/Sidebar.js`
- Collapsible sidebar (82 px collapsed, 260 px expanded).
- Mobile: slides in/out with overlay.
- Desktop: toggle with chevron button.
- Menu items use Lucide icons with active state highlighting.

#### `components/layout/Topbar.js`
Top navigation with page title and user info.

#### `components/dashboard/StatsCards.js`
Reusable grid of metric cards (icon, number, label, description).

#### `components/dashboard/ComplaintsChart.js`
Bar/pie chart of complaint statuses using Recharts.

#### `components/dashboard/RecentComplaints.js`
Table component for recent complaint rows with status badge colouring.

---

### 8.3 Services

Each service wraps `api.js` (Axios instance) with typed methods:

| Service | Key Methods |
|---|---|
| `aiService.js` | `sendMessage({prompt, chatId?})`, `getMyChats()`, `getChatById(id)`, `deleteChat(id)` |
| `complaintService.js` | `createComplaint`, `getMyComplaints`, `getComplaintById`, `getAllComplaints`, `getComplaintStats`, `updateComplaintStatus`, `updateComplaintPriority` |
| `departmentService.js` | Department CRUD calls |
| `notificationService.js` | `getNotifications()`, `markAsRead(id)`, `markAllAsRead()` |
| `studentService.js` | Student CRUD calls |

---

### 8.4 Lib

#### `lib/api.js`
Axios instance configured with:
- `baseURL: process.env.NEXT_PUBLIC_API_URL`
- `withCredentials: true` (sends the HTTP-only cookie cross-origin)

**Request interceptor:**
- For state-mutating methods (POST, PUT, PATCH, DELETE), fetches or reuses a cached CSRF token.
- Skips CSRF on `/auth/login` and `/auth/register` (public routes).
- Injects the token as `x-csrf-token` header.
- Uses a promise deduplication pattern so concurrent requests don't trigger multiple CSRF token fetches.

**Response interceptor:**
- Clears the cached CSRF token after login/logout so the next request fetches a fresh one.

---

## 9. Database Models

### User
```
_id, name, email (unique), passwordHash, role, collegeId, departmentId,
status, isEmailVerified, emailVerificationOtpHash, emailVerificationOtpExpiresAt, isDeleted
timestamps: createdAt, updatedAt
```

### College
```
_id, name, code (unique), email, phone, address, status, isDeleted
timestamps
```

### Department
```
_id, name, code, collegeId, description, hodId, status
Unique index: (collegeId, code)
timestamps
```

### Complaint
```
_id, title, description, category, priority, status,
studentId, collegeId, departmentId, assignedTo, assignedBy, assignedAt, resolutionRemarks
Compound indexes: (collegeId, status, createdAt), (collegeId, assignedTo, status, createdAt), (collegeId, departmentId, status)
timestamps
```

### Notice
```
_id, title, content, category, targetAudience[], departmentIds[], status,
authorId, collegeId, publishedAt, expiresAt
Compound index: (collegeId, status, publishedAt)
timestamps
```

### Notification
```
_id, recipientId, noticeId, title, message, type, isRead, readAt, collegeId
Compound index: (collegeId, recipientId, isRead, createdAt)
timestamps
```

### AIChat
```
_id, userId, collegeId, title,
messages: [{ role: "user"|"assistant", content, timestamps }]
Compound index: (userId, collegeId, updatedAt)
timestamps
```

### AIKnowledge
```
_id, collegeId, title, originalName, mimeType, content (full text), status,
chunks: [{ content, embedding: [Number], chunkIndex }]
uploadedBy
Compound index: (collegeId, status, createdAt)
timestamps
```

---

## 10. API Endpoints Reference

### Auth — `/api/auth`
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/register` | — | Register as student |
| POST | `/login` | — | Login, sets JWT cookie |
| GET | `/me` | ✓ | Get current user |
| GET | `/csrf-token` | ✓ | Get CSRF token |
| POST | `/verify-email` | ✓ + CSRF | Verify email OTP |
| POST | `/resend-verification-otp` | ✓ + CSRF | Resend OTP |
| POST | `/logout` | ✓ + CSRF | Clear cookie |

### Colleges — `/api/colleges` (super admin only)
| Method | Path | Description |
|---|---|---|
| GET | `/` | List all colleges |
| GET | `/:id` | College by ID |
| POST | `/` | Create college |
| PATCH | `/:id` | Update college |
| PATCH | `/:id/status` | Update status |
| DELETE | `/:id` | Soft delete |

### Admins — `/api/admins` (super admin only)
| Method | Path | Description |
|---|---|---|
| GET | `/` | List all college admins |
| GET | `/:id` | Admin by ID |
| POST | `/` | Create college admin |
| PATCH | `/:id` | Update admin |
| PATCH | `/:id/status` | Update status |
| DELETE | `/:id` | Soft delete |

### Departments — `/api/departments` (college admin only)
| Method | Path | Description |
|---|---|---|
| GET | `/` | List college departments |
| POST | `/` | Create department |
| POST | `/:id/hod` | Create and assign HOD |
| PATCH | `/:id` | Update department |
| PATCH | `/:id/status` | Update status |

### Students — `/api/students` (college admin only)
| Method | Path | Description |
|---|---|---|
| GET | `/` | List students (search, paginate) |
| GET | `/:id` | Student by ID |
| POST | `/` | Create student |
| PATCH | `/:id` | Update student |
| DELETE | `/:id` | Soft delete |

### Users/Faculty — `/api/users`
| Method | Path | Role | Description |
|---|---|---|---|
| POST | `/faculty` | hod | Create faculty in own dept |
| GET | `/admin/faculty` | college_admin | List all faculty |
| POST | `/admin/faculty` | college_admin | Create faculty |
| PATCH | `/admin/faculty/:id` | college_admin | Update faculty |
| PATCH | `/admin/faculty/:id/status` | college_admin | Update status |

### Complaints — `/api/complaints`
(See route matrix in Section 7.4)

### Notices — `/api/notices`
| Method | Path | Role | Description |
|---|---|---|---|
| GET | `/` | all college roles | Published notices |
| GET | `/hod` | hod | HOD dept notices |
| GET | `/all` | college_admin | All college notices |
| POST | `/` | college_admin, hod | Create notice (draft) |
| PATCH | `/:id/publish` | college_admin, hod | Publish notice |

### Notifications — `/api/notifications`
| Method | Path | Description |
|---|---|---|
| GET | `/` | Get own notifications |
| PATCH | `/:id/read` | Mark one as read |
| PATCH | `/mark-all-read` | Mark all as read |

### AI — `/api/ai`
| Method | Path | Role | Description |
|---|---|---|---|
| POST | `/chat` | all college users | Send message, get AI response |
| GET | `/chats` | all college users | List own chat sessions |
| GET | `/chats/:chatId` | all college users | Get single chat with messages |
| DELETE | `/chats/:chatId` | all college users | Delete chat session |
| GET | `/knowledge` | college_admin | List knowledge documents |
| POST | `/knowledge` | college_admin | Upload PDF/DOCX |
| DELETE | `/knowledge/:documentId` | college_admin | Delete document |

---

## 11. AI System — How It Works

### Step 1: Intent Detection (`ai.intent.service.js`)

Before any AI call, `detectAIIntent(prompt)` checks the prompt against three keyword lists:

- **General override keywords** (e.g. "write a python program", "solve this math") → `"general"` (bypasses college/research)
- **Research keywords** (e.g. "research report", "literature review", "latest developments") → `"research"`
- **College keywords** (e.g. "assignment", "syllabus", "notice", "HOD", "campuscare") → `"college"`
- Fallback → `"general"`

### Step 2: Context Retrieval

**College mode:**
1. Generate an embedding of the user's prompt via Ollama `nomic-embed-text`.
2. Load all `active` AIKnowledge documents for the college.
3. Compute cosine similarity between the prompt embedding and every stored chunk embedding.
4. Return the top-5 chunks with similarity ≥ 0.35.

**Research mode:**
1. Call Tavily `/search` with `search_depth: "basic"`, up to 5 results.
2. Validate each result has a valid HTTPS URL.
3. Return up to 5 source objects `{title, url, content (≤1500 chars)}`.

**General mode:** No context retrieval.

### Step 3: Prompt Construction (`ai.service.js`)

The system prompt (`SYSTEM_PROMPT`) defines three modes and strict rules:
- **Mode 1 (General):** Use LLM knowledge only, never invent college references.
- **Mode 2 (College Knowledge):** Use only the provided document references, never invent facts.
- **Mode 3 (Research):** Use only the provided web sources, cite with `[1]`, `[2]`, include a References section, never invent data.

The user message is wrapped in a structured instruction block appropriate to the detected mode, injecting the context.

### Step 4: Inference (`ai.service.js` → Ollama)

Request to `Ollama /api/chat`:
```json
{
  "model": "llama3.2:3b",
  "messages": [system, ...history (last 4), userMessage],
  "stream": false,
  "keep_alive": "10m",
  "options": {
    "num_ctx": 4096,
    "num_predict": 900,
    "temperature": 0.2,
    "top_p": 0.8
  }
}
```

5-minute request timeout. Research and general queries clear conversation history to prevent context bleed.

### Step 5: Saving

The response is saved to `AIChat` (creates a new chat if no `chatId` was supplied, adds messages to existing chat otherwise). Max 200 messages per chat.

### Document Upload Pipeline

```
Admin uploads PDF/DOCX
  → multer stores in memory (buffer)
  → pdf-parse or mammoth extracts plain text
  → normalizeDocumentText() (clean whitespace, normalise line endings)
  → splitTextIntoChunks() (1000 chars, 150 overlap, word-boundary split)
  → for each chunk: generateEmbedding() via Ollama nomic-embed-text
  → save AIKnowledge document with all embedded chunks (status: "active")
```

---

## 12. Authentication & Security Flow

### Login
1. `POST /api/auth/login` with `{email, password}`.
2. Backend verifies password, generates JWT (HS256, 1-day expiry).
3. JWT is set as an **HTTP-only, SameSite=lax** cookie — JavaScript cannot read it.
4. Frontend stores nothing in localStorage.

### Subsequent Requests
1. Browser automatically sends the cookie.
2. `authenticateUser` verifies JWT + fetches live DB record on every request.
3. CSRF protection is enforced on all state-mutating routes.

### CSRF Protection
1. After login, frontend calls `GET /api/auth/csrf-token`.
2. `csrf-csrf` generates a double-submit token bound to the JWT cookie value.
3. Frontend stores this token in memory (not localStorage/cookie).
4. Every POST/PATCH/DELETE includes the token in the `x-csrf-token` header.
5. The middleware validates the token matches the cookie's binding.

### Password Security
- bcryptjs with 12 salt rounds.
- Passwords are never logged or returned in responses.
- `passwordHash` field is always excluded from queries unless explicitly selected with `+passwordHash`.

### Tenant Security
- `req.tenantId` is set server-side from the authenticated user's DB record.
- It cannot be overridden by any client input.
- `buildTenantFilter()` enforces the tenant boundary at every query.

---

## 13. Complaint Lifecycle

```
Student submits complaint (status: "pending")
         │
         ▼
College Admin reviews complaint
  ├── Can update priority (low / medium / high / urgent)
  ├── Can assign to faculty (sets assignedTo, departmentId, assignedAt)
  │       └── HOD can also assign within their own department
  └── Can update status directly
         │
         ▼
Faculty sees complaint in assigned list (status changes to "in_progress")
  └── Faculty updates status to "resolved" with resolutionRemarks
         │
         ▼
College Admin can override to "rejected" if needed
```

**Status transitions:**
- Student → `pending`
- Admin/HOD → `in_progress`, `resolved`, `rejected`
- Faculty → `in_progress`, `resolved` (cannot set `rejected`)
- Faculty cannot update `rejected` or already-`resolved` complaints

---

## 14. Notice & Notification Flow

```
College Admin or HOD creates a Notice (status: "draft")
         │
         ▼
They publish it (PATCH /:id/publish)
         │
  system sets publishedAt, status: "published"
         │
  queries all active users in the college
  matching targetAudience roles AND (if set) departmentIds
         │
  creates one Notification document per matching user
         │
         ▼
Students/Faculty see notification bell badge
  Clicking the bell fetches /api/notifications
  User can mark individual or all as read
```

---

## 15. Environment Variables

### Backend (`.env`)

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port (default: 5000) |
| `MONGO_URI` | Yes | MongoDB connection string |
| `FRONTEND_URL` | Yes (prod) | Allowed CORS origin |
| `JWT_SECRET` | Yes | Min 32 chars — JWT signing secret |
| `JWT_EXPIRES_IN` | No | JWT expiry (default: `1d`) |
| `CSRF_SECRET` | Yes | Min 32 chars — CSRF double-submit secret |
| `EMAIL_USER` | Yes | Gmail address for OTP emails |
| `EMAIL_APP_PASSWORD` | Yes | Gmail app password (not account password) |
| `OLLAMA_URL` | No | Ollama API base URL (default: `http://127.0.0.1:11434`) |
| `AI_MODEL` | No | Ollama chat model (default: `llama3.2:3b`) |
| `EMBEDDING_MODEL` | No | Ollama embedding model (default: `nomic-embed-text`) |
| `TAVILY_API_KEY` | Yes (research) | Tavily web search API key |
| `SUPER_ADMIN_NAME` | Script only | Used by `createSuperAdmin.js` |
| `SUPER_ADMIN_EMAIL` | Script only | Used by `createSuperAdmin.js` |
| `SUPER_ADMIN_PASSWORD` | Script only | Used by `createSuperAdmin.js` (min 12 chars) |

### Frontend (`.env.local`)

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API base URL e.g. `http://localhost:5000/api` |

---

## 16. Running the Project Locally

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- [Ollama](https://ollama.com) installed and running locally
- Tavily API key (for research features)

### 1. Pull Ollama Models
```bash
ollama pull llama3.2:3b
ollama pull nomic-embed-text
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Fill in all required variables in .env

npm install
npm run dev        # nodemon, port 5000
```

### 3. Create the Platform Super Admin (once)
```bash
# Add to backend .env:
# SUPER_ADMIN_NAME=Your Name
# SUPER_ADMIN_EMAIL=admin@example.com
# SUPER_ADMIN_PASSWORD=strongpassword123

node src/scripts/createSuperAdmin.js
```

### 4. Frontend Setup
```bash
cd frontend
# Create .env.local:
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local

npm install
npm run dev        # Next.js, port 3000
```

### 5. First-Time Platform Setup (via UI)
1. Log in as Super Admin at `http://localhost:3000`.
2. Go to `/super-admin` → Register a College.
3. Go to `/super-admin/add-admin` → Create a College Admin for that college.
4. Log in as College Admin.
5. Create Departments and assign HODs.
6. Create Faculty through Admin portal.
7. Students can self-register at the login page.

### Development Scripts
```bash
# Backend
npm run dev      # Start with nodemon
npm run start    # Start without nodemon

# Frontend
npm run dev      # Next.js dev server with Turbopack
npm run build    # Production build
npm run lint     # ESLint
```

---

*Last updated: reflecting the current codebase state. Update this document whenever a new module, model field, or API endpoint is added.*

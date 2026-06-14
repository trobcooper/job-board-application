# TalentSync | Full-Stack Job Board Platform

TalentSync is a modern, high-performance, and secure recruitment platform linking elite software engineers with startup teams and modern enterprises. This software package was built using **React with Vite**, **Express.js**, and is fully prepared to use **MongoDB with Mongoose** or a secure local file-based database fallback for out-of-the-box deployment without requiring external database setups.

---

## 📂 Project Directory Structure

Our codebase conforms to dry, clean, modular Model-View-Controller (MVC) guidelines on the backend and modern reusable React hooks/contexts on the frontend.

```text
├── data/                            # Local JSON database storage (Seeded fallback on boot)
│   ├── users.json
│   ├── jobs.json
│   └── applications.json
├── server/                          # backend Service Directory
│   ├── controllers/                 # MVC Controllers handling business logic
│   │   ├── authController.ts        # Registrations, Logins, Profile Updates & Stats
│   │   ├── jobController.ts         # Job Post creation, updates, and searches
│   │   └── applicationController.ts # Candidacy submissions and status pipelines
│   ├── middleware/                  # Request guards and authentication
│   │   └── authMiddleware.ts        # Role-based custom request restrictor
│   ├── models/                      # MongoDB Schemas and Fallback Drivers
│   │   └── db.ts                    # Dynamic driver check & model configurations
│   └── routes/                      # Route declarations mapping to controllers
│       ├── authRoutes.ts
│       ├── jobRoutes.ts
│       └── applicationRoutes.ts
├── src/                             # Frontend React Applet
│   ├── components/                  # Reusable state and visual components
│   │   ├── Navbar.tsx               # Responsive, role-aware navigation bar
│   │   ├── Footer.tsx               # Stable corporate information section
│   │   ├── JobCard.tsx              # Interactive job grid items with roles controls
│   │   └── ProtectedRoute.tsx       # Security wrapper checking credentials & RBAC roles
│   ├── context/                     # Global React States Contexts
│   │   └── AuthContext.tsx          # JWT session syncing & localStorage caching
│   ├── pages/                       # Screen routes and dashboards
│   │   ├── Home.tsx                 # Job search listings, filters & paginations
│   │   ├── Login.tsx                # Seeker & Recruiter sign-in forms
│   │   ├── Register.tsx             # Unified role sign-up screens
│   │   ├── JobDetails.tsx           # Position specifications & candidate apply triggers
│   │   ├── Profile.tsx              # Dynamic fields editor (Experience, Skills, Socials)
│   │   ├── Dashboard.tsx            # Analytics bento grids & applied job boards
│   │   ├── PostJob.tsx              # Recruiter job posting & updater form
│   │   ├── ManageJobs.tsx           # Employer's active listing grid
│   │   └── ApplicantsList.tsx       # Incoming applicant logs with pipeline selectors
│   ├── App.tsx                      # HashRouter configuration & layout wrapping
│   ├── index.css                    # Global fonts and typography configs
│   ├── main.tsx                     # React core renderer bootstrap
│   └── types.ts                     # Strict TypeScript interfaces sharing
├── .env.example                     # Sample environmental variables blueprint
├── package.json                     # build declarations and dependent assemblies
├── server.ts                        # Master entry point (Express + Vite middlewares)
└── tsconfig.json                    # TypeScript compiler configurations
```

---

## 💾 MongoDB Database Collections Design

The application utilizes database relationships matching mongoose-schema setups:

### 1. Users Collection (`Users`)
* Tracks candidate portfolios and recruiter configurations.
```typescript
{
  _id: string;              // Primary Key
  name: string;             // User's Full Name
  email: string;            // Unique email (lowercase)
  password?: string;        // Hashed password (Bcryptjs)
  role: 'job_seeker' | 'recruiter' | 'admin';
  skills: string[];         // Tech tags (e.g., ["React", "Go"])
  resumeUrl?: string;       // Direct Resume file link (PDF format)
  profileDetails?: {
    title?: string;         // Headline (e.g., "Full Stack Architect")
    bio?: string;           // Brief bio
    experience?: string;    // Experience logs
    education?: string;     // University degrees
    github?: string;        // GitHub repository portfolio
    linkedin?: string;      // LinkedIn verification profile
    phone?: string;         // Contact number
  };
}
```

### 2. Jobs Collection (`Jobs`)
* Holds employer vacancy specifications.
```typescript
{
  _id: string;              // Primary Key
  title: string;            // Position title (e.g., "Senior React Lead")
  company: string;          // Name of the hiring agency
  description: string;      // Detailed markdown/text requirements
  location: string;         // e.g., "Remote, US" or "London / Hybrid"
  salary: string;           // e.g., "$120k - $150k" or "Competitive"
  skillsRequired: string[]; // e.g., ["Next.js", "Docker"]
  experienceRequired: string; // e.g., "0-2 Years", "3-5 Years" or "5+ Years"
  category: string;         // e.g., "Frontend", "Backend", "Design"
  recruiterId: string;      // Users document ref (Role: recruiter)
  createdDate: string;      // ISO Timestamp on creation
}
```

### 3. Applications Collection (`Applications`)
* Unites Seeker profiling with specific vacancies, supporting status progressions.
```typescript
{
  _id: string;              // Primary Key
  userId: string;           // Users document ref (Role: job_seeker)
  jobId: string;            // Jobs document ref
  status: 'Pending' | 'Shortlisted' | 'Rejected' | 'Selected';
  appliedDate: string;      // ISO Creation Timestamp
}
```

---

## 🌐 Complete REST API Specifications

All endpoints are prefixed under `/api` and utilize standard HTTP semantic verbs.

### 🔑 AUTHENTICATION & PROFILES
| Method | Endpoint | Request Payload | Security Access | Description |
|---|---|---|---|---|
| **POST** | `/api/auth/register` | `{ name, email, password, role }` | Public | Registers a new seeker/recruiter account. Returns JWT. |
| **POST** | `/api/auth/login` | `{ email, password }` | Public | Authenticators user credentials. Returns JWT. |
| **GET** | `/api/auth/profile` | *None* | Seeker/Recruiter JWT | Retrieves the current user profile configuration. |
| **PUT** | `/api/auth/profile` | `{ name, skills, resumeUrl, profileDetails }` | Seeker/Recruiter JWT | Merges profile inputs on the active account. |
| **GET** | `/api/auth/analytics` | *None* | Seeker/Recruiter JWT | Retrieves status counts, charts vectors, and job metrics. |

### 💼 JOB MANAGEMENT
| Method | Endpoint | Request Payload | Security Access | Description |
|---|---|---|---|---|
| **GET** | `/api/jobs` | Query: `{ search, category, experience, sort, page, limit }` | Public | Lists all vacancies with filters, sorting & pagination. |
| **GET** | `/api/jobs/:id` | *None* | Public | Fetches detailed description for a single vacancy post. |
| **POST** | `/api/jobs` | `{ title, company, description, location, salary, skillsRequired, experienceRequired, category }` | Recruiter/Admin JWT | Publishes a new open-vacancy specification sheet. |
| **PUT** | `/api/jobs/:id` | `{ title, company, description ... }` | Recruiter (Owner) JWT | Edits parameters on an existing job posting. |
| **DELETE** | `/api/jobs/:id` | *None* | Recruiter (Owner) JWT | Removes a vacancy post and candidate logs permanently. |

### 📁 APPLICATIONS TRACKING
| Method | Endpoint | Request Payload | Security Access | Description |
|---|---|---|---|---|
| **POST** | `/api/applications` | `{ jobId }` | Job Seeker JWT | Submits a candidate profile onto a specific job. |
| **GET** | `/api/applications/my` | *None* | Job Seeker JWT | Lists all applications submitted by the current seeker. |
| **GET** | `/api/applications/job/:jobId` | *None* | Recruiter (Owner) JWT | Lists all candidates and CV files applying for a job. |
| **PUT** | `/api/applications/:id/status` | `{ status }` | Recruiter (Owner) JWT | Advanced candidate status (Selected, Rejected, etc.). |

---

## 🛠️ Local Setup & Installation

### Prerequisite Environment
- Node.js (version 18 or above of LTS)
- NPM or Yarn package managers

### 1. Configure Secrets (`.env`)
Create a `.env` file in the root directory mimicking `.env.example`:
```env
PORT=3000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/talent-sync
JWT_SECRET=TalentSyncSuperSecretKey2026!
```

### 2. Install Packages
Run the dependency resolver to set up Express and React node modules:
```bash
npm install
```

### 3. Run Development Server
Boot up Vite and the Express server concurrently in Dev Mode:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the live dashboard.

### 4. Compile Build Bundles
Compress the React SPA and bundle the Express backend Node server into a high-performance production CJS runtime file:
```bash
npm run build
```

---

## 🚀 Cloud Deployment Manual

### 1. Frontend SPA Deployment on Vercel
Vercel is optimized out-of-the-box for React/Vite SPAs.

1. Install Vercel CLI globally (`npm i -g vercel`) or deploy via Vercel GitHub integration.
2. Ensure your build outputs are located in `dist/`.
3. Configure the **Vercel Routing Overrides** to support React SPA Routing (`index.html` fallback) by creating a `vercel.json` file in the root:
```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "https://talentsync-backend.onrender.com/api/$1" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```
*(Point the destination URL towards your rendered backend API)*.

### 2. Backend Server Deployment on Render
Render is perfect for Node.js/Express full-stack web applications.

1. Create a new **Web Service** on Render and connect your GitHub repository.
2. Select **Runtime**: `Node`.
3. Configure **Build Command**:
```bash
npm install && npm run build
```
4. Configure **Start Command**:
```bash
npm run start
```
5. Choose appropriate regional placements and scale configurations.
6. Under **Environment Variables**, configure:
   - `NODE_ENV=production`
   - `JWT_SECRET=your_long_production_secret_hash_value`
   - `MONGODB_URI=your_live_atlas_database_connection_string`
7. Complete provisioning. Render will yield a live HTTPS API URL (e.g., `https://talentsync-backend.onrender.com`).

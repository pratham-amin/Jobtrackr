<div align="center">

# JobTrackr

### AI-powered job application tracker

Track applications, follow-ups and AI-assisted preparation in one dashboard.

[**Live demo**](https://jobtrackr-pratham-s.vercel.app/) · [Report a bug](https://github.com/pratham-amin/Jobtrackr/issues)

![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=flat-square&logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS_4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)

![JobTrackr Dashboard](screenshots/home.png)

</div>

## Try it

**Live:** https://jobtrackr-pratham-s.vercel.app/


## Why I built this

A job search means juggling dozens of applications, follow-ups and tailored documents across spreadsheets and browser tabs. JobTrackr brings application tracking and AI-assisted preparation into one place.

## Features

**Application management**
- Add, edit and delete applications with company, role, description, date and job link
- Track status (Applied, Interview, Offer and more)
- Search, filter by status and sort
- Dashboard with statistics and charts
- CSV export

**AI career assistant (Google Gemini)**

| Tool | What it does |
|---|---|
| Cover Letter Generator | Writes a cover letter for a specific role and company |
| Resume Analyzer | Reviews a resume and scores its match against a job description |
| Resume Optimizer | Applies accepted suggestions to improve resume content |
| Career Development Planner | Identifies skill gaps and builds a roadmap |
| Interview Preparation | Generates practice questions and tips |
| Follow-up Assistant | Drafts follow-up emails you can edit, copy and send |

**Follow-up management**
- Follow-up dates calculated automatically
- Upcoming reminders and email history with search and filters

**Accounts and security**
- Registration with email OTP verification
- bcrypt password hashing
- JWT authentication in HTTP-only cookies
- Profile editing and password change

**Experience**
- Responsive layout with dark and light themes
- Notification preferences

## Screenshots

<details>
<summary><b>View all screenshots</b></summary>

| | |
|---|---|
| **Home**<br>![Home](screenshots/home.png) | **Dashboard**<br>![Dashboard](screenshots/dashboard.png) <br>!
| **AI Career Assistant**<br>![AI Assistant](screenshots/Ai.png) | **Application Management**<br>![Applications](screenshots/Appman.png) |
| **Application Details**<br>![Details](screenshots/detail.png) | **Resume Analyzer**<br>![Resume Analyzer](screenshots/resume.png) |
| **Cover Letter Generator**<br>![Cover Letter](screenshots/cover.png) | **Career Development**<br>![Career](screenshots/career.png) |
| **Interview Preparation**<br>![Interview](screenshots/interview.png) | **Follow-up Assistant**<br>![Follow-up](screenshots/email.png) |
| **Profile and Settings**<br>![Profile](screenshots/profile.png) | **Login and Register**<br>![Login](screenshots/login.png) |

</details>

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router 7, Recharts, Lucide React |
| Backend | Node.js, Express 5, TypeScript, JWT, bcrypt, Multer, Nodemailer |
| Database | PostgreSQL (Neon) |
| AI | Google GenAI (Gemini) |
| Email | Nodemailer with Gmail SMTP |
| Testing | Vitest, React Testing Library, Jest, Supertest |

## Architecture

```mermaid
flowchart LR
    U[User] --> F[React + TypeScript frontend]
    F -- "HTTP + HTTP-only cookie" --> B[Express API]
    B --> D[(PostgreSQL / Neon)]
    B --> A[Google Gemini API]
    B --> E[Email service]
```

The frontend never talks to the AI service or the database directly. All requests go through the Express API, which keeps API keys and credentials on the server.

## Design decisions

- **JWT in HTTP-only cookies:** the token isn't readable by JavaScript, which reduces the impact of XSS compared with storing it in localStorage.
- **PostgreSQL:** applications, follow-ups and users are relational data, so a relational database is a natural fit.
- **AI calls on the backend:** keeps the Gemini key out of the browser and lets the server validate input and handle errors.
- **Email OTP at registration:** confirms that users own the address they sign up with.

[Edit this section so each point matches your real reasoning.]

## Getting started

### Prerequisites
- Node.js v22.13.1
- npm
- A PostgreSQL database (Neon or local)
- A Google Gemini API key
- Gmail SMTP credentials for email features

### 1. Clone

```bash
git clone https://github.com/pratham-amin/Jobtrackr.git
cd Jobtrackr
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env   # then fill in your values
```

`backend/.env`:

```env
PORT=5000
FRONTEND_URL=http://localhost:5173
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_secret
GEMINI_API_KEY=your_gemini_api_key
[ADD YOUR EMAIL VARIABLES HERE]
```

Set up the database by running `[schema.sql or migration command]`, then start the server:

```bash
npm run dev    # http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev    # http://localhost:5173
```


## Production build

```bash
# frontend
cd frontend && npm run build

# backend
cd backend && npm run build && npm start
```

## Testing

```bash
# frontend
cd frontend
npm run test:run
npm run test:coverage

# backend
cd backend
npm test
```

Results from my last run on 5 Dec 2026:

| Suite | Result |
|---|---|
| Backend | 9 suites, 164 tests passing |
| Frontend coverage | 88.17% statements, 82.48% branches, 83.87% functions, 88.59% lines |

## Security

- Passwords hashed with bcrypt
- JWT authentication in HTTP-only cookies
- Protected API routes and server-side request validation
- Secrets loaded from environment variables
- Resume uploads restricted to supported file types

## Privacy

Uploaded resumes and job descriptions are sent to Google's Gemini API to generate AI output. [State what you store in the database and for how long.] Don't upload documents you wouldn't want processed by a third-party service.

## Limitations and future improvements

| Limitation | Planned improvement |
|---|---|
| AI output can be inaccurate, so users need to review it. | Add more context to prompts and let users edit results before saving. |
| AI features depend on the Gemini API (availability, usage limits, cost). | Move AI calls behind a service layer so the provider can be swapped, and cache repeated requests. |
| Resume analysis accepts PDF and DOCX files up to 5 MB. | Support more formats and make the size limit configurable. |
| Applications are entered manually. | Add a browser extension to save a job from the page you're viewing. |
| OTP and follow-up emails depend on one email provider. | Add retries and a fallback provider. |

**Next features:** calendar integration for interviews and follow-ups, deeper analytics (response rate, time between stages), and job recommendations based on resume content.

## Author

**Pratham Sathish**, Master of IT student at Deakin University, Melbourne

[Portfolio](https://portfolio-pratham-amin.vercel.app/) · [LinkedIn](https://linkedin.com/in/pratham-sathish) · sprathamamin23@gmail.com
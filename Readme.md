# JobTrackr – AI-Powered Job Application Tracker

<p align="center">
  <strong>Manage your job search. Improve your applications. Build your career with AI.</strong>
</p>

<p align="center">
  A full-stack job application management platform with AI-powered career assistance.
</p>

---

## Overview

JobTrackr is a full-stack web application designed to simplify and organise the job search process.

It provides users with a centralised platform to manage job applications, monitor application progress, improve resumes, generate personalised cover letters, prepare for interviews and communicate with recruiters using AI-powered assistance.

Instead of relying on multiple tools to organise a job search, users can access essential application management and career development features from one dashboard.

## Key Features

### 1. Job Application Management

- Add, edit and delete job applications.
- Track application statuses such as Applied, Interview and Offer.
- Store company names, job titles, descriptions, application dates and job links.
- Search applications by relevant details.
- Filter applications by status.
- Sort applications for easier management.
- View application statistics through an interactive dashboard.
- Export application data to CSV.

### 2. AI-Powered Career Assistant

JobTrackr includes several AI-powered tools to support different stages of the job search.

| AI Tool | Description |
|---|---|
| AI Cover Letter Generator | Generate personalised cover letters based on the target role and company. |
| AI Resume Analyzer | Analyse resumes and identify weaknesses and improvement opportunities. |
| AI Resume Optimizer | Improve resume content using accepted AI suggestions and relevant job descriptions. |
| AI Career Development Planner | Identify skill gaps and generate personalised career roadmaps. |
| AI Interview Preparation | Generate interview questions and preparation tips. |
| AI Follow-up Assistant | Generate professional follow-up emails for applications and interviews. |

### 3. Follow-up Management

- Automatically calculate follow-up dates for job applications.
- Display upcoming follow-up reminders.
- Track follow-up email statuses.
- Generate personalised follow-up emails using AI.
- Edit and copy generated emails.
- Send follow-up emails.
- Maintain follow-up email history.
- Search and filter previous follow-up emails.

### 4. Authentication and Account Management

- User registration and login.
- Email OTP verification.
- Secure password hashing.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Profile information management.
- Password change functionality.
- Logout functionality.

### 5. User Experience

- Responsive user interface.
- Dark and light theme support.
- Notification preferences.
- Application dashboard with statistics.
- Interactive navigation and settings.
- Clear feedback for user actions and errors.

---

## Screenshots

The following screenshots demonstrate the main features of JobTrackr.

### Home

The landing page of JobTrackr, introducing the platform’s key features and AI-powered tools designed to simplify job application tracking and career development.

![JobTrackr Home](screenshots/home.png)
<br/>

![JobTrackr Home](screenshots/home1.png)

### Dashboard

The central workspace for viewing application statistics, managing job applications and tracking upcoming follow-ups.

![JobTrackr Dashboard](screenshots/dashboard.png)
<br/>

![JobTrackr Dashboard](screenshots/dashboard1.png)

### AI Career Assistant

Access AI-powered tools for cover letters, resume analysis, career development, interview preparation and recruiter follow-ups.

![JobTrackr AI Career Assistant](screenshots/Ai.png)

### Application Management

Add, update and manage job applications while monitoring their progress.

![JobTrackr Application Management](screenshots/Appman.png)

### Application Details

View individual application information, including company details, job descriptions and application history.

![JobTrackr Application Details](screenshots/detail.png)

### AI Resume Analyzer

Analyse resumes, review job description match scores and identify areas for improvement.

![JobTrackr Resume Analyzer](screenshots/resume.png)

### AI Cover Letter Generator

Generate personalised cover letters for specific companies and job opportunities.

![JobTrackr Cover Letter Generator](screenshots/cover.png)

### Career Development Planner

Explore skill gaps and personalised career development roadmaps.

![JobTrackr Career Development](screenshots/career.png)

### Interview Preparation

Practise interview questions and receive AI-generated preparation guidance.

![JobTrackr Interview Preparation](screenshots/interview.png)

### Follow-up Assistant

Generate, edit and send professional recruiter follow-up emails.

![JobTrackr Follow-up Assistant](screenshots/email.png)

### Profile and Settings

Manage account information, security settings and notification preferences.

![JobTrackr Profile](screenshots/profile.png)

---

## Technology Stack

JobTrackr uses a modern full-stack architecture.

### Frontend

- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- React Router 7
- Lucide React
- Recharts
- React Testing Library
- Vitest

### Backend

- Node.js
- Express.js 5
- TypeScript
- PostgreSQL
- Neon Database
- JWT
- bcrypt
- Cookie Parser
- Multer
- Nodemailer

### AI and Integrations

- Google GenAI
- Gmail SMTP through Nodemailer
- Resend integration (where configured)

### Development and Testing

- Git and GitHub
- npm
- Jest
- Supertest
- Babel
- ESLint
- Vitest Coverage V8

---

## System Architecture

JobTrackr follows a client-server architecture.

```text
             USER
               |
               v
       REACT FRONTEND
       React + TypeScript
          Vite + Tailwind
               |
               | HTTP Requests
               | Authentication Cookies
               v
       EXPRESS BACKEND
       Node.js + TypeScript
               |
       +-------+--------+
       |       |        |
       v       v        v
   PostgreSQL  AI API   Email Service
    (Neon)   (Gemini)  (Nodemailer)
       |       |        |
       +-------+--------+
               |
               v
        API RESPONSES
               |
               v
        REACT FRONTEND
               |
               v
          USER INTERFACE
```

### Architecture Components

| Component | Responsibility |
|---|---|
| React Frontend | User interface and client-side interactions. |
| Express Backend | API endpoints, business logic and request handling. |
| PostgreSQL | Persistent storage for users, applications and follow-up history. |
| Google GenAI | AI-powered career assistance and content generation. |
| Email Service | Account verification and follow-up email functionality. |
| JWT Authentication | User authentication and session management. |

---

## Project Structure

```text
Jobtrackr/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── test/
│   │   ├── utils/
│   │   ├── config/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   ├── __tests__/
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
│
├── screenshots/
│   ├── dashboard.png
│   ├── ai-assistant.png
│   ├── application-management.png
│   ├── application-details.png
│   ├── resume-analyzer.png
│   ├── cover-letter.png
│   ├── career-development.png
│   ├── interview-preparation.png
│   ├── follow-up-assistant.png
│   └── profile.png
│
├── README.md
└── .gitignore
```

*The structure above is representative. Adjust it if your actual repository uses different filenames or directories.*

---

## Getting Started

Follow these instructions to run JobTrackr locally.

### Prerequisites

Install the following:

- Node.js (compatible with your installed Vite version)
- npm
- Git
- PostgreSQL database or a Neon PostgreSQL account
- Google Gemini API key
- Email SMTP credentials if using email functionality

### 1. Clone the Repository

```bash
git clone https://github.com/pratham-amin/Jobtrackr.git
cd Jobtrackr
```

### 2. Backend Installation

Navigate to the backend directory:

```bash
cd backend
npm install
```

### 3. Backend Environment Configuration

Create a `.env` file inside the `backend` directory.

Add the environment variables required by your backend configuration.

Example configuration:

```env
PORT=5000
FRONTEND_URL=http://localhost:5173
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_jwt_secret
GEMINI_API_KEY=your_google_genai_api_key
```

Configure any additional email credentials and service keys required by your actual implementation.

**Important:** The variable names above are examples based on the project configuration discussed. Verify them against your backend environment configuration before running the application.

Never commit your actual `.env` file or expose API keys and database credentials.

### 4. Database Configuration

JobTrackr uses PostgreSQL for persistent data storage.

1. Create a PostgreSQL database or Neon database project.
2. Obtain the database connection string.
3. Add the connection string to your backend `.env` file.
4. Configure the required database tables and columns.
5. Ensure the backend can connect to the database.

Use the database schema and migrations or SQL setup scripts maintained in your repository.

### 5. Start the Backend

From the `backend` directory:

```bash
npm run dev
```

The backend development server normally runs at:

```text
http://localhost:5000
```

### 6. Frontend Installation

Open a separate terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Configure the frontend API URL to point to your backend server, using the configuration expected by your frontend code.

### 7. Start the Frontend

```bash
npm run dev
```

The frontend development server normally runs at:

```text
http://localhost:5173
```

Open the frontend URL in your browser to use JobTrackr.

---

## Production Build

### Frontend Build

Navigate to the frontend directory:

```bash
cd frontend
npm run build
```

This runs the TypeScript project build and generates the production frontend assets.

### Backend Build

The backend TypeScript configuration outputs compiled files to the `dist` directory.

Ensure the backend `package.json` contains:

```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "jest --runInBand"
  }
}
```

Build the backend:

```bash
cd backend
npm run build
```

Start the production backend:

```bash
npm start
```

---

## Testing

JobTrackr includes automated frontend and backend tests to verify application functionality.

### Frontend Testing

The frontend uses Vitest and React Testing Library.

Run all frontend tests:

```bash
cd frontend
npm run test:run
```

Run tests with coverage:

```bash
npm run test:coverage
```

Run ESLint:

```bash
npm run lint
```

Build the frontend:

```bash
npm run build
```

### Backend Testing

The backend uses Jest for automated testing.

Run the backend test suite:

```bash
cd backend
npm test
```

### Recorded Backend Test Results

| Metric | Result |
|---|---:|
| Test suites passed | 9 |
| Tests passed | 164 |
| Failed tests | 0 |

### Recorded Frontend Coverage

| Coverage Metric | Result |
|---|---:|
| Statements | 88.17% |
| Branches | 82.48% |
| Functions | 83.87% |
| Lines | 88.59% |

*Coverage figures represent the recorded test run and may change as the project evolves.*

---

## Security

Security is an important consideration in JobTrackr.

Implemented security-related features include:

- Password hashing using bcrypt.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Backend request validation.
- Protected API routes.
- Environment-based configuration for sensitive credentials.
- File upload validation for supported resume formats.

### Security Best Practices

- Never commit `.env` files.
- Use strong, unique secrets for production.
- Restrict database access appropriately.
- Configure secure cookie settings for HTTPS deployments.
- Keep dependencies updated.
- Avoid logging passwords, tokens or other sensitive information.

---

## Future Enhancements

Potential future improvements include:

- Advanced job recommendation functionality.
- More detailed career analytics.
- Additional resume templates.
- Enhanced application insights.
- Further AI-powered career guidance.
- Expanded automated test coverage.
- Additional integrations with job platforms.

---

## Project Objective

The main objective of JobTrackr is to simplify the job search process by combining job application tracking and AI-powered career preparation into a single platform.

The application aims to help users:

- Stay organised throughout their job search.
- Monitor application progress.
- Improve resume quality.
- Prepare for job interviews.
- Communicate professionally with recruiters.
- Plan and develop their careers.

---

## Author

**Pratham Sathish**

Full-Stack Web Development Project

---

## Acknowledgements

- React and Vite for frontend development.
- Tailwind CSS for styling.
- Node.js and Express for backend development.
- Neon for PostgreSQL database hosting.
- Google GenAI for AI-powered capabilities.
- Open-source libraries and tools used throughout development.

---

<p align="center">
  <strong>JobTrackr</strong><br/>
  Organise your applications. Strengthen your profile. Move forward in your career.
</p>

import './config/env.js';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import pool from './config/db.js';

import express, {
  type Application,
  type Request,
  type Response,
  type NextFunction,
} from 'express';

import cors from 'cors';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/auth.js';
import applicationRoutes from './routes/applications.js';
import aiRoutes from './routes/aiRoutes.js';
import careerRoutes from './routes/careerRoutes.js';
import interviewRoutes from './routes/interviewroutes.js';
import mockInterviewRoutes from './routes/mockInterviewRoutes.js';
import followUpRoutes from './routes/followUp.js';

const app: Application = express();

if (process.env.VERCEL) {
  app.set('trust proxy', 1);
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
});

app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());



const allowedOrigin = new URL(
  process.env.FRONTEND_URL || 'http://localhost:5173'
).origin;

app.use((req, res, next) => {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];

  if (safeMethods.includes(req.method)) {
    next();
    return;
  }

  const requestOrigin = req.get('Origin');

  if (requestOrigin !== allowedOrigin) {
    res.status(403).json({
      error: 'Request origin not allowed.',
    });
    return;
  }

  next();
});

app.get('/test', (_req, res) => {
  res.json({ message: 'Backend is working!' });
});

app.use('/auth/login', authLimiter);
app.use('/auth/register', authLimiter);
app.use('/auth/verify-otp', authLimiter);
app.use('/auth/resend-otp', authLimiter);
app.use('/auth/change-password', authLimiter);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: 'Too many requests. Please try again later.',
  },
});

app.use('/auth', authRoutes);

// General API rate limiting
app.use('/applications', apiLimiter);
app.use('/ai', apiLimiter);
app.use('/career', apiLimiter);
app.use('/interview', apiLimiter);
app.use('/mock-interview', apiLimiter);
app.use('/follow-Up', apiLimiter);

app.use('/applications', applicationRoutes);
app.use('/ai', aiRoutes);
app.use('/career', careerRoutes);
app.use('/interview', interviewRoutes);
app.use('/mock-interview', mockInterviewRoutes);
app.use('/follow-Up', followUpRoutes);

app.use((
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error('Server error:', err.message);

  res.status(500).json({
    error: 'An unexpected server error occurred.',
  });
});

export default app;

// Start a local server only during local development
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;

  const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });

  const shutdown = async () => {
    console.log('Shutting down server...');

    server.close(async () => {
      try {
        await pool.end();
        console.log('Database connections closed.');
        process.exit(0);
      } catch (error) {
        console.error('Error closing database connections:', error);
        process.exit(1);
      }
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}
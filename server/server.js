import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { env, isGeminiConfigured } from './config/env.js';
import { connectDB, getDBStatus } from './config/db.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { seedDatabase } from './utils/seed.js';

import authRoutes from './routes/authRoutes.js';
import guestRoutes from './routes/guestRoutes.js';
import userRoutes from './routes/userRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import subjectRoutes from './routes/subjectRoutes.js';
import goalRoutes from './routes/goalRoutes.js';
import studyPlanRoutes from './routes/studyPlanRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';
import predictorRoutes from './routes/predictorRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import achievementRoutes from './routes/achievementRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Trust first reverse proxy (Render/Vercel) so express-rate-limit reads real client IPs
app.set('trust proxy', 1);

// Security & CORS
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
const allowedOrigins = [
  ...String(env.clientUrl || '')
    .split(',')
    .map((u) => u.trim().replace(/\/+$/, ''))
    .filter(Boolean),
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
];
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Body parsing
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Static uploads for profile avatars
app.use('/uploads', express.static(path.resolve(__dirname, 'uploads')));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'LearnLoop API',
    status: 'ok',
    database: getDBStatus(),
    geminiConfigured: isGeminiConfigured(),
    timestamp: new Date().toISOString(),
  });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/guest', guestRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/study-plans', studyPlanRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/predictor', predictorRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/achievements', achievementRoutes);

// 404 & Error Handling
app.use(notFound);
app.use(errorHandler);

async function startServer() {
  try {
    await connectDB();
    await seedDatabase({ silent: false });
  } catch (err) {
    console.warn(
      'Starting server without active MongoDB connection. Configure MONGODB_URI in server/.env to enable persistence.'
    );
  }

  app.listen(env.port, () => {
    console.log(`LearnLoop API listening on http://localhost:${env.port}`);
  });
}

startServer();

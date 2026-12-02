import express from 'express';
import cors from 'cors';
import { env, isProduction } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import medicineRoutes from './routes/medicineRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import verificationRoutes from './routes/verificationRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import { optionalAuthToken } from './middleware/auth.js';
import {
  errorHandler,
  notFoundHandler,
  jsonParseErrorHandler,
} from './middleware/errorHandler.js';

const app = express();

// CORS
const corsOptions = {
  origin: env.corsOrigins.length
    ? env.corsOrigins
    : isProduction
      ? false
      : true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));
app.use(jsonParseErrorHandler);
app.use(optionalAuthToken);

// Root health check
app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      service: 'MediGuard AI Server',
      status: 'ok',
      timestamp: new Date().toISOString(),
    },
  });
});

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      service: 'MediGuard AI Server',
      status: 'ok',
      timestamp: new Date().toISOString(),
    },
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/verify', verificationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/notifications', notificationRoutes);

// 404 + global error handler
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

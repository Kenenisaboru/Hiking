import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';

import { deviceIdMiddleware } from './middleware/deviceId.js';
import { standardLimiter } from './middleware/rateLimiters.js';
import { errorHandler } from './middleware/errorHandler.js';

import paymentRoutes from './routes/paymentRoutes.js';
import rsvpRoutes from './routes/rsvpRoutes.js';
import pollRoutes from './routes/pollRoutes.js';
import photoRoutes from './routes/photoRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';

export function createApp() {
  const app = express();

  // Security headers
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // Strict CORS configuration
  const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim());

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow mobile apps, curl, or same-origin (no origin header), or whitelisted origins
        if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
          return callback(null, true);
        }
        callback(new Error(`CORS blocked for origin: ${origin}`));
      },
      credentials: true,
      allowedHeaders: ['Content-Type', 'Authorization', 'x-device-id'],
      exposedHeaders: ['x-device-id'],
    })
  );

  // Compression & Body Parsers
  app.use(compression());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // Logging
  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('tiny'));
  }

  // Device ID & Global rate limiter
  app.use(deviceIdMiddleware);
  app.use('/api/', standardLimiter);

  // Healthcheck endpoint (for Render / Railway uptime pings)
  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      engine: 'PostgreSQL',
      timestamp: new Date().toISOString(),
    });
  });

  // Versioned API Routes (/api/v1)
  app.use('/api/v1/payments', paymentRoutes);
  app.use('/api/v1/rsvps', rsvpRoutes);
  app.use('/api/v1/polls', pollRoutes);
  app.use('/api/v1/photos', photoRoutes);
  app.use('/api/v1/admin', adminRoutes);
  app.use('/api/v1/settings', settingsRoutes);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: `Endpoint not found: ${req.method} ${req.originalUrl}`,
    });
  });

  // Central error handler (catches Postgres code 23505)
  app.use(errorHandler);

  return app;
}

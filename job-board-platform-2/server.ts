import 'dotenv/config';
import express from 'express';
import path from 'path';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';

import authRoutes from './server/routes/authRoutes';
import jobRoutes from './server/routes/jobRoutes';
import applicationRoutes from './server/routes/applicationRoutes';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Basic Middlewares
  app.use(cors());
  app.use(express.json());

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/jobs', jobRoutes);
  app.use('/api/applications', applicationRoutes);

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', serverTime: new Date() });
  });

  // Serve Frontend with Vite Middleware in Dev, statically in Prod
  if (process.env.NODE_ENV !== 'production') {
    console.log('⚡ Starting in DEVELOPMENT mode with Vite Middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('🚀 Starting in PRODUCTION mode with compiled assets...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Bind to 0.0.0.0 as required by Cloud Run containers
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🌍 Server successfully booted and welcoming traffic on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('❌ Failed to start the server:', err);
});

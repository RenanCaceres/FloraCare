import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env, getActiveProviders } from './config/env';
import { getDb, closeDb } from './db/connection';
import { seedDatabase } from './db/seed';
import { optionalPinAuth } from './middleware/auth';
import { startPushScheduler } from './services/notification.service';

import healthRoutes from './routes/health.routes';
import dashboardRoutes from './routes/dashboard.routes';
import roomsRoutes from './routes/rooms.routes';
import plantsRoutes from './routes/plants.routes';
import catalogRoutes from './routes/catalog.routes';
import identifyRoutes from './routes/identify.routes';
import devicesRoutes from './routes/devices.routes';

const app = express();

// Init SQLite & seed structured botanical KB
const db = getDb();
seedDatabase(db);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Public uploaded plant/diagnosis images for mobile app display
app.use('/uploads', express.static(env.resolvedUploadDir));

// Health check (always accessible, never leaks secrets)
app.use('/api/health', healthRoutes);

// Protected API routes (when APP_ACCESS_PIN is configured in .env)
app.use('/api/dashboard', optionalPinAuth, dashboardRoutes);
app.use('/api/rooms', optionalPinAuth, roomsRoutes);
app.use('/api/plants', optionalPinAuth, plantsRoutes);
app.use('/api/catalog', optionalPinAuth, catalogRoutes);
app.use('/api/botanical', optionalPinAuth, identifyRoutes);
app.use('/api/devices', optionalPinAuth, devicesRoutes);

// Global error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('❌ Erro na API:', err.message);
  res.status(400).json({ error: err.message || 'Erro interno no servidor.' });
});

const server = app.listen(env.PORT, env.HOST, () => {
  console.log(`\n🌿 FloraCare Home Server rodando em http://${env.HOST}:${env.PORT}`);
  console.log(`📦 Banco SQLite: ${env.resolvedDbPath}`);
  console.log(`🖼️  Pasta de fotos: ${env.resolvedUploadDir}`);
  console.log('🔌 Provedores ativos:', getActiveProviders());
  startPushScheduler();
});

process.on('SIGINT', () => {
  console.log('\n🛑 Encerrando FloraCare Server...');
  server.close(() => {
    closeDb();
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  server.close(() => {
    closeDb();
    process.exit(0);
  });
});

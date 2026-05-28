import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import dotenv from 'dotenv';
import { AgentOrchestrator } from '@ai-web-platform/core';
import { apiRouter } from './routes';
import { WebSocketHandler } from './websocket/WebSocketHandler';
import { errorHandler } from './middleware/errorHandler';
import { rateLimiter } from './middleware/rateLimiter';

dotenv.config();

const PORT = parseInt(process.env.PORT || '4000', 10);
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

const app = express();
const httpServer = createServer(app);

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
  },
  pingInterval: 25000,
  pingTimeout: 20000,
});

const orchestrator = new AgentOrchestrator({
  maxConcurrentAgents: 10,
  taskTimeout: 300000,
  maxRetries: 3,
  qualityThreshold: 85,
  maxIterations: 10,
  enableAutoRecovery: true,
  enableParallelExecution: true,
  enableHumanOverride: true,
  logLevel: 'info',
  vectorStoreConfig: {
    provider: 'memory',
    indexName: 'aigenix-memory',
    dimension: 1536,
  },
  redisConfig: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
  },
  llmConfig: {
    provider: 'openai',
    apiKey: process.env.OPENAI_API_KEY || '',
    model: 'gpt-4',
    maxTokens: 4096,
    temperature: 0.3,
    costLimit: 100,
  },
});

app.use(helmet());
app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(compression());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(rateLimiter);

app.use('/api/v1', apiRouter(orchestrator));

app.get('/health', (_req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    platform: 'Aigenix Studio',
    uptime: process.uptime(),
  });
});

app.use(errorHandler);

const wsHandler = new WebSocketHandler(io, orchestrator);

httpServer.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════════════════╗
  ║           Aigenix Studio Platform                   ║
  ║     Autonomous Multi-Agent AI Web Development        ║
  ╚══════════════════════════════════════════════════════╝
  `);
  console.log(`  Server running on http://localhost:${PORT}`);
  console.log(`  WebSocket server initialized`);
  console.log(`  CORS enabled for: ${CORS_ORIGIN}`);
  console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
});

process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  await orchestrator.shutdown();
  httpServer.close(() => process.exit(0));
});

process.on('SIGINT', async () => {
  console.log('SIGINT received. Shutting down gracefully...');
  await orchestrator.shutdown();
  httpServer.close(() => process.exit(0));
});

export { app, httpServer, io, orchestrator };

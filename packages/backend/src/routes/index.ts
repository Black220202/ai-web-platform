import { Router } from 'express';
import { AgentOrchestrator } from '@ai-web-platform/core';
import { projectRoutes } from './projectRoutes';
import { agentRoutes } from './agentRoutes';
import { taskRoutes } from './taskRoutes';
import { analyticsRoutes } from './analyticsRoutes';
import { deploymentRoutes } from './deploymentRoutes';

export function apiRouter(orchestrator: AgentOrchestrator): Router {
  const router = Router();

  router.use('/projects', projectRoutes(orchestrator));
  router.use('/agents', agentRoutes(orchestrator));
  router.use('/tasks', taskRoutes(orchestrator));
  router.use('/analytics', analyticsRoutes(orchestrator));
  router.use('/deployments', deploymentRoutes(orchestrator));

  return router;
}

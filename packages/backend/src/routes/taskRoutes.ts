import { Router, Request, Response } from 'express';
import { AgentOrchestrator } from '@ai-web-platform/core';

export function taskRoutes(orchestrator: AgentOrchestrator): Router {
  const router = Router();

  router.get('/', async (_req: Request, res: Response) => {
    try {
      const metrics = await orchestrator.getMetrics();
      res.json({
        totalProcessed: metrics.totalTasksProcessed,
        active: metrics.activeTasks,
        completed: metrics.completedTasks,
        failed: metrics.failedTasks,
        averageTime: metrics.averageProcessingTime,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  router.get('/:projectId', async (req: Request, res: Response) => {
    try {
      const tasks = await orchestrator.getTasksByProject(req.params.projectId);
      res.json(tasks);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}

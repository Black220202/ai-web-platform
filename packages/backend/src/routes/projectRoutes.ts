import { Router, Request, Response } from 'express';
import { AgentOrchestrator } from '@ai-web-platform/core';

export function projectRoutes(orchestrator: AgentOrchestrator): Router {
  const router = Router();

  router.post('/', async (req: Request, res: Response) => {
    try {
      const { name, description, userRequirements, techStack, userId } = req.body;

      if (!name || !userRequirements) {
        return res.status(400).json({ error: 'Name and userRequirements are required' });
      }

      const project = await orchestrator.createProject({
        name,
        description,
        userRequirements,
        techStack: techStack || ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
        userId: userId || 'anonymous',
      });

      orchestrator.startProject(project.id).catch((err) => {
        console.error(`Failed to start project ${project.id}:`, err);
      });

      res.status(201).json(project);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  router.get('/', async (_req: Request, res: Response) => {
    try {
      const metrics = await orchestrator.getMetrics();
      res.json({ metrics });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const project = await orchestrator.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }
      res.json(project);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  router.get('/:id/tasks', async (req: Request, res: Response) => {
    try {
      const tasks = await orchestrator.getTasksByProject(req.params.id);
      res.json(tasks);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  router.post('/:id/pause', async (req: Request, res: Response) => {
    try {
      await orchestrator.pauseProject(req.params.id);
      res.json({ message: 'Project paused' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  router.post('/:id/resume', async (req: Request, res: Response) => {
    try {
      await orchestrator.resumeProject(req.params.id);
      res.json({ message: 'Project resumed' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  router.post('/:id/intervene', async (req: Request, res: Response) => {
    try {
      const { instructions } = req.body;
      orchestrator.handleHumanIntervention(req.params.id, instructions);
      res.json({ message: 'Human intervention submitted' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}

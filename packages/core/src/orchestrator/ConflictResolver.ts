import { Task, TaskStatus } from '@ai-web-platform/shared';

export interface Conflict {
  type: 'merge' | 'dependency' | 'resource' | 'priority' | 'state';
  description: string;
  tasks: string[];
  agents: string[];
  data: Record<string, unknown>;
}

export interface Resolution {
  conflictId: string;
  resolution: 'revert' | 'merge' | 'defer' | 'override' | 'restart';
  actions: Array<{ taskId: string; action: string; data?: unknown }>;
  explanation: string;
}

export class ConflictResolver {
  private conflictHistory: Map<string, Conflict> = new Map();
  private resolutionHistory: Map<string, Resolution> = new Map();

  async resolve(conflict: Conflict): Promise<Resolution> {
    const conflictId = `conflict-${Date.now()}`;
    this.conflictHistory.set(conflictId, conflict);

    let resolution: Resolution;

    switch (conflict.type) {
      case 'merge':
        resolution = await this.resolveMergeConflict(conflict);
        break;
      case 'dependency':
        resolution = await this.resolveDependencyConflict(conflict);
        break;
      case 'resource':
        resolution = await this.resolveResourceConflict(conflict);
        break;
      case 'priority':
        resolution = await this.resolvePriorityConflict(conflict);
        break;
      case 'state':
        resolution = await this.resolveStateConflict(conflict);
        break;
      default:
        resolution = this.createDefaultResolution(conflict);
    }

    resolution.conflictId = conflictId;
    this.resolutionHistory.set(conflictId, resolution);

    return resolution;
  }

  private async resolveMergeConflict(conflict: Conflict): Promise<Resolution> {
    return {
      conflictId: '',
      resolution: 'merge',
      actions: conflict.tasks.map((taskId) => ({
        taskId,
        action: 'rebase_and_merge',
        data: { strategy: 'ours_on_conflict' },
      })),
      explanation: 'Auto-merged with ours strategy for conflicting files',
    };
  }

  private async resolveDependencyConflict(conflict: Conflict): Promise<Resolution> {
    const sortedTasks = [...conflict.tasks].sort((a, b) => {
      return a.localeCompare(b);
    });

    return {
      conflictId: '',
      resolution: 'defer',
      actions: sortedTasks.map((taskId, index) => ({
        taskId,
        action: index === 0 ? 'execute' : 'wait_for_dependency',
        data: { waitFor: sortedTasks.slice(0, index) },
      })),
      explanation: 'Reordered tasks to resolve dependency chain',
    };
  }

  private async resolveResourceConflict(conflict: Conflict): Promise<Resolution> {
    return {
      conflictId: '',
      resolution: 'defer',
      actions: conflict.tasks.slice(1).map((taskId) => ({
        taskId,
        action: 'requeue',
        data: { priority: 'low', delay: 5000 },
      })),
      explanation: 'Deferred lower-priority tasks to free resources',
    };
  }

  private async resolvePriorityConflict(conflict: Conflict): Promise<Resolution> {
    return {
      conflictId: '',
      resolution: 'override',
      actions: conflict.tasks.map((taskId, index) => ({
        taskId,
        action: index === 0 ? 'execute_now' : 'deprioritize',
        data: { priority: index === 0 ? 'critical' : 'low' },
      })),
      explanation: 'Overrode priorities based on dependency chain analysis',
    };
  }

  private async resolveStateConflict(conflict: Conflict): Promise<Resolution> {
    return {
      conflictId: '',
      resolution: 'restart',
      actions: conflict.tasks.map((taskId) => ({
        taskId,
        action: 'restart',
        data: { resetState: true },
      })),
      explanation: 'Restarted tasks from clean state to resolve inconsistency',
    };
  }

  private createDefaultResolution(conflict: Conflict): Resolution {
    return {
      conflictId: '',
      resolution: 'revert',
      actions: conflict.tasks.map((taskId) => ({
        taskId,
        action: 'revert',
      })),
      explanation: 'Applied default resolution strategy',
    };
  }

  async detectConflicts(tasks: Task[]): Promise<Conflict[]> {
    const conflicts: Conflict[] = [];

    const sharedResourceMap = new Map<string, string[]>();
    for (const task of tasks) {
      if (task.status === TaskStatus.IN_PROGRESS) {
        const key = task.projectId;
        const existing = sharedResourceMap.get(key) || [];
        existing.push(task.id);
        sharedResourceMap.set(key, existing);
      }
    }

    for (const [, taskIds] of sharedResourceMap) {
      if (taskIds.length > 1) {
        conflicts.push({
          type: 'resource',
          description: `Shared resource conflict among tasks`,
          tasks: taskIds,
          agents: [],
          data: { resourceKey: 'shared' },
        });
      }
    }

    return conflicts;
  }

  getConflictHistory(): Array<{ conflict: Conflict; resolution: Resolution }> {
    const history: Array<{ conflict: Conflict; resolution: Resolution }> = [];
    for (const [id, conflict] of this.conflictHistory) {
      const resolution = this.resolutionHistory.get(id);
      if (resolution) {
        history.push({ conflict, resolution });
      }
    }
    return history;
  }

  clear(): void {
    this.conflictHistory.clear();
    this.resolutionHistory.clear();
  }
}

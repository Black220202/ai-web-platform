import { Task, TaskStatus, TaskPriority } from '@ai-web-platform/shared';

export class TaskQueue {
  private tasks: Map<string, Task> = new Map();
  private queue: string[] = [];
  private processing: Set<string> = new Set();
  private priorityOrder: Record<TaskPriority, number> = {
    [TaskPriority.CRITICAL]: 0,
    [TaskPriority.HIGH]: 1,
    [TaskPriority.MEDIUM]: 2,
    [TaskPriority.LOW]: 3,
  };

  async enqueue(task: Task): Promise<void> {
    this.tasks.set(task.id, task);
    this.queue.push(task.id);
    this.sortQueue();
  }

  async dequeue(): Promise<Task | null> {
    while (this.queue.length > 0) {
      const taskId = this.queue.shift();
      if (!taskId) continue;
      const task = this.tasks.get(taskId);
      if (!task) continue;
      if (this.areDependenciesMet(task)) {
        this.processing.add(taskId);
        task.status = TaskStatus.IN_PROGRESS;
        return task;
      }
      this.queue.push(taskId);
    }
    return null;
  }

  async dequeueMultiple(count: number): Promise<Task[]> {
    const tasks: Task[] = [];
    for (let i = 0; i < count; i++) {
      const task = await this.dequeue();
      if (task) tasks.push(task);
      else break;
    }
    return tasks;
  }

  async complete(taskId: string): Promise<void> {
    const task = this.tasks.get(taskId);
    if (task) {
      task.status = TaskStatus.COMPLETED;
      task.completedAt = new Date().toISOString();
      this.processing.delete(taskId);
    }
  }

  async fail(taskId: string, error?: string): Promise<void> {
    const task = this.tasks.get(taskId);
    if (task) {
      task.status = TaskStatus.FAILED;
      if (error) {
        task.feedback = task.feedback || [];
        task.feedback.push(error);
      }
      this.processing.delete(taskId);
    }
  }

  async block(taskId: string, reason: string): Promise<void> {
    const task = this.tasks.get(taskId);
    if (task) {
      task.status = TaskStatus.BLOCKED;
      task.feedback = task.feedback || [];
      task.feedback.push(reason);
    }
  }

  async getPendingByProject(projectId: string): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter(
      (t) => t.projectId === projectId && 
        (t.status === TaskStatus.PENDING || t.status === TaskStatus.FAILED)
    );
  }

  getTask(taskId: string): Task | undefined {
    return this.tasks.get(taskId);
  }

  getProcessingTasks(): Task[] {
    return Array.from(this.processing)
      .map((id) => this.tasks.get(id))
      .filter((t): t is Task => t !== undefined);
  }

  getQueueLength(): number {
    return this.queue.length;
  }

  getProcessingCount(): number {
    return this.processing.size;
  }

  getAllTasks(): Task[] {
    return Array.from(this.tasks.values());
  }

  getTasksByStatus(status: TaskStatus): Task[] {
    return Array.from(this.tasks.values()).filter((t) => t.status === status);
  }

  private areDependenciesMet(task: Task): boolean {
    if (!task.dependencies || task.dependencies.length === 0) return true;
    return task.dependencies.every((depId) => {
      const depTask = this.tasks.get(depId);
      return depTask && depTask.status === TaskStatus.COMPLETED;
    });
  }

  private sortQueue(): void {
    this.queue.sort((a, b) => {
      const taskA = this.tasks.get(a);
      const taskB = this.tasks.get(b);
      if (!taskA || !taskB) return 0;

      const priorityDiff = this.priorityOrder[taskA.priority] - this.priorityOrder[taskB.priority];
      if (priorityDiff !== 0) return priorityDiff;

      return new Date(taskA.createdAt).getTime() - new Date(taskB.createdAt).getTime();
    });
  }

  updateTask(taskId: string, updates: Partial<Task>): void {
    const task = this.tasks.get(taskId);
    if (task) {
      Object.assign(task, updates);
      task.updatedAt = new Date().toISOString();
    }
  }

  removeTask(taskId: string): void {
    this.tasks.delete(taskId);
    this.queue = this.queue.filter((id) => id !== taskId);
    this.processing.delete(taskId);
  }

  clear(): void {
    this.tasks.clear();
    this.queue = [];
    this.processing.clear();
  }

  getStatistics(): {
    total: number;
    pending: number;
    processing: number;
    completed: number;
    failed: number;
    blocked: number;
  } {
    const all = this.getAllTasks();
    return {
      total: all.length,
      pending: all.filter((t) => t.status === TaskStatus.PENDING).length,
      processing: this.processing.size,
      completed: all.filter((t) => t.status === TaskStatus.COMPLETED).length,
      failed: all.filter((t) => t.status === TaskStatus.FAILED).length,
      blocked: all.filter((t) => t.status === TaskStatus.BLOCKED).length,
    };
  }
}

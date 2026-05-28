import { MemorySystem } from '../memory/MemorySystem';

export class ContextSynchronizer {
  private memorySystem: MemorySystem;
  private syncInterval: number = 30000;
  private intervals: Map<string, ReturnType<typeof setInterval>> = new Map();

  constructor(memorySystem: MemorySystem) {
    this.memorySystem = memorySystem;
  }

  async gatherContext(projectId: string, taskId: string, agentId: string): Promise<Record<string, unknown>> {
    const [projectContext, relevantMemories, agentMemory] = await Promise.all([
      this.memorySystem.getProjectContext(projectId),
      this.memorySystem.search(projectId, taskId, 10),
      this.memorySystem.getAgentMemory(agentId),
    ]);

    return {
      projectContext,
      relevantMemories,
      agentMemory,
      taskId,
      projectId,
      timestamp: new Date().toISOString(),
    };
  }

  async syncProjectState(projectId: string): Promise<void> {
    const state = await this.memorySystem.getProjectContext(projectId);
    await this.memorySystem.storeContext(projectId, 'sync_state', state, 'project');
  }

  startAutoSync(projectId: string): void {
    if (this.intervals.has(projectId)) return;

    const interval = setInterval(async () => {
      try {
        await this.syncProjectState(projectId);
      } catch (error) {
        console.error(`Sync failed for project ${projectId}:`, error);
      }
    }, this.syncInterval);

    this.intervals.set(projectId, interval);
  }

  stopAutoSync(projectId: string): void {
    const interval = this.intervals.get(projectId);
    if (interval) {
      clearInterval(interval);
      this.intervals.delete(projectId);
    }
  }

  async mergeContexts(contexts: Array<Record<string, unknown>>): Promise<Record<string, unknown>> {
    const merged: Record<string, unknown> = {};
    for (const ctx of contexts) {
      Object.assign(merged, ctx);
    }
    return merged;
  }

  async diffState(before: Record<string, unknown>, after: Record<string, unknown>): Promise<Record<string, { before: unknown; after: unknown }>> {
    const diff: Record<string, { before: unknown; after: unknown }> = {};
    const allKeys = new Set([...Object.keys(before), ...Object.keys(after)]);

    for (const key of allKeys) {
      if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
        diff[key] = { before: before[key], after: after[key] };
      }
    }

    return diff;
  }

  async propagateChange(projectId: string, change: Record<string, unknown>): Promise<void> {
    await this.memorySystem.store('propagate_change' as any);
    this.syncProjectState(projectId);
  }

  cleanup(): void {
    for (const [projectId] of this.intervals) {
      this.stopAutoSync(projectId);
    }
  }
}

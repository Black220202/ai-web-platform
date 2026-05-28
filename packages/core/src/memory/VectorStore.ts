export class VectorStore {
  private config: { provider: string; indexName: string; dimension: number };
  private indices: Map<string, any[]> = new Map();
  private memoryStore: Map<string, Map<string, any>> = new Map();

  constructor(config: { provider: string; indexName: string; dimension: number }) {
    this.config = config;
  }

  async createIndex(name: string, dimension: number): Promise<void> {
    if (!this.indices.has(name)) {
      this.indices.set(name, []);
      this.memoryStore.set(name, new Map());
    }
  }

  async upsert(indexName: string, vectors: Array<{
    id: string;
    values: number[];
    metadata: Record<string, any>;
  }>): Promise<void> {
    const store = this.memoryStore.get(indexName);
    if (!store) throw new Error(`Index ${indexName} not found`);

    for (const v of vectors) {
      store.set(v.id, { values: v.values, metadata: v.metadata });
    }
  }

  async query(
    indexName: string,
    queryVector: number[],
    topK: number = 10
  ): Promise<Array<{ id: string; score: number; metadata: Record<string, any> }>> {
    const store = this.memoryStore.get(indexName);
    if (!store) return [];

    const results: Array<{ id: string; score: number; metadata: Record<string, any> }> = [];

    for (const [id, data] of store.entries()) {
      const similarity = this.cosineSimilarity(queryVector, data.values);
      results.push({ id, score: similarity, metadata: data.metadata });
    }

    results.sort((a, b) => b.score - a.score);
    return results.slice(0, topK);
  }

  async deleteIndex(indexName: string): Promise<void> {
    this.indices.delete(indexName);
    this.memoryStore.delete(indexName);
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const dimension = this.config.dimension || 1536;
    const embedding: number[] = [];
    const hash = this.simpleHash(text);
    
    for (let i = 0; i < dimension; i++) {
      const seed = hash * (i + 1) * 2654435761;
      embedding.push(Math.sin(seed) * 0.5 + 0.5);
    }

    const magnitude = Math.sqrt(embedding.reduce((sum, v) => sum + v * v, 0));
    return embedding.map((v) => v / magnitude);
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    const denominator = Math.sqrt(normA) * Math.sqrt(normB);
    return denominator === 0 ? 0 : dotProduct / denominator;
  }

  private simpleHash(str: string): number {
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) + hash) + str.charCodeAt(i);
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  async cleanup(): Promise<void> {
    this.indices.clear();
    this.memoryStore.clear();
  }
}

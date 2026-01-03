import { CostData } from './types';

/**
 * Cost Tracker
 *
 * Tracks LLM usage costs across all providers
 */
export class CostTracker {
  private requests: CostData[] = [];

  /**
   * Track a new request
   */
  trackRequest(data: CostData): void {
    this.requests.push(data);
  }

  /**
   * Get cost statistics
   */
  getStats() {
    const totalCost = this.requests.reduce((sum, req) => sum + req.cost, 0);
    const totalInputTokens = this.requests.reduce((sum, req) => sum + req.inputTokens, 0);
    const totalOutputTokens = this.requests.reduce((sum, req) => sum + req.outputTokens, 0);

    const byProvider = this.requests.reduce(
      (acc, req) => {
        if (!acc[req.provider]) {
          acc[req.provider] = {
            count: 0,
            cost: 0,
            inputTokens: 0,
            outputTokens: 0,
          };
        }

        acc[req.provider].count++;
        acc[req.provider].cost += req.cost;
        acc[req.provider].inputTokens += req.inputTokens;
        acc[req.provider].outputTokens += req.outputTokens;

        return acc;
      },
      {} as Record<
        string,
        {
          count: number;
          cost: number;
          inputTokens: number;
          outputTokens: number;
        }
      >
    );

    return {
      totalRequests: this.requests.length,
      totalCost,
      totalInputTokens,
      totalOutputTokens,
      byProvider,
      averageCostPerRequest: this.requests.length > 0 ? totalCost / this.requests.length : 0,
    };
  }

  /**
   * Get recent requests
   */
  getRecentRequests(limit: number = 10): CostData[] {
    return this.requests.slice(-limit);
  }

  /**
   * Reset tracking
   */
  reset(): void {
    this.requests = [];
  }

  /**
   * Export data for analysis
   */
  exportData(): CostData[] {
    return [...this.requests];
  }
}

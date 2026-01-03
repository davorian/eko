import { LLMRequest, LLMResponse } from '@eko/types';

/**
 * Base interface for all LLM providers
 */
export interface LLMProvider {
  name: string;
  isAvailable(): Promise<boolean>;
  complete(request: LLMRequest): Promise<LLMResponse>;
  estimateCost(inputTokens: number, outputTokens: number): number;
}

/**
 * Provider configuration
 */
export interface ProviderConfig {
  apiKey?: string;
  baseUrl?: string;
  model: string;
  maxTokens?: number;
  temperature?: number;
}

/**
 * Cost tracking data
 */
export interface CostData {
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  cost: number;
  timestamp: Date;
}

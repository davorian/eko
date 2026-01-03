import { LLMRequest, LLMResponse } from '@eko/types';
import { LLMProvider, ProviderConfig } from '../types';

/**
 * Base abstract class for LLM providers
 */
export abstract class BaseLLMProvider implements LLMProvider {
  protected config: ProviderConfig;

  constructor(config: ProviderConfig) {
    this.config = config;
  }

  abstract get name(): string;
  abstract isAvailable(): Promise<boolean>;
  abstract complete(request: LLMRequest): Promise<LLMResponse>;
  abstract estimateCost(inputTokens: number, outputTokens: number): number;

  /**
   * Validate request before sending to provider
   */
  protected validateRequest(request: LLMRequest): void {
    if (!request.messages || request.messages.length === 0) {
      throw new Error('Request must contain at least one message');
    }
  }

  /**
   * Calculate tokens (rough estimate - can be overridden by provider)
   */
  protected estimateTokens(text: string): number {
    // Rough estimate: ~4 characters per token
    return Math.ceil(text.length / 4);
  }
}

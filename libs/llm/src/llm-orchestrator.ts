import { LLMRequest, LLMResponse } from '@eko/types';
import { LLMProvider as ILLMProvider } from './types';
import { AnthropicProvider } from './providers/anthropic';
import { OpenAIProvider } from './providers/openai';
import { OllamaProvider } from './providers/ollama';
import { CostTracker } from './cost-tracker';

/**
 * LLM Orchestrator
 *
 * Manages multiple LLM providers and handles:
 * - Provider selection and fallback
 * - Cost tracking
 * - Request routing
 */
export class LLMOrchestrator {
  private providers: Map<string, ILLMProvider> = new Map();
  private defaultProvider: string;
  private costTracker: CostTracker;

  constructor(defaultProvider: string = 'anthropic') {
    this.defaultProvider = defaultProvider;
    this.costTracker = new CostTracker();
  }

  /**
   * Register an LLM provider
   */
  registerProvider(name: string, provider: ILLMProvider): void {
    this.providers.set(name, provider);
  }

  /**
   * Initialize with common providers
   */
  static async create(config: {
    anthropicApiKey?: string;
    openaiApiKey?: string;
    ollamaBaseUrl?: string;
    defaultProvider?: string;
  }): Promise<LLMOrchestrator> {
    const orchestrator = new LLMOrchestrator(config.defaultProvider);

    // Register Anthropic (Claude Sonnet 4)
    if (config.anthropicApiKey) {
      orchestrator.registerProvider(
        'anthropic',
        new AnthropicProvider({
          apiKey: config.anthropicApiKey,
          model: 'claude-sonnet-4-20250514',
          maxTokens: 4096,
          temperature: 1.0,
        })
      );
    }

    // Register OpenAI (GPT-4o)
    if (config.openaiApiKey) {
      orchestrator.registerProvider(
        'openai',
        new OpenAIProvider({
          apiKey: config.openaiApiKey,
          model: 'gpt-4o',
          maxTokens: 4096,
          temperature: 1.0,
        })
      );
    }

    // Register Ollama (local Llama)
    orchestrator.registerProvider(
      'ollama',
      new OllamaProvider({
        baseUrl: config.ollamaBaseUrl,
        model: 'llama3.1:8b',
        maxTokens: 4096,
        temperature: 1.0,
      })
    );

    return orchestrator;
  }

  /**
   * Complete a request using specified or default provider
   */
  async complete(
    request: LLMRequest,
    options?: {
      provider?: string;
      fallbackProviders?: string[];
    }
  ): Promise<LLMResponse> {
    const providerName = options?.provider || this.defaultProvider;
    const fallbacks = options?.fallbackProviders || [];

    // Try primary provider
    const provider = this.providers.get(providerName);
    if (!provider) {
      throw new Error(`Provider '${providerName}' not registered`);
    }

    try {
      const available = await provider.isAvailable();
      if (!available) {
        throw new Error(`Provider '${providerName}' is not available`);
      }

      const response = await provider.complete(request);

      // Track cost
      this.costTracker.trackRequest({
        provider: providerName,
        model: response.model,
        inputTokens: response.usage.inputTokens,
        outputTokens: response.usage.outputTokens,
        cost: response.cost,
        timestamp: new Date(),
      });

      return response;
    } catch (error) {
      // Try fallback providers
      if (fallbacks.length > 0) {
        console.warn(`Primary provider ${providerName} failed, trying fallback...`);
        const [nextFallback, ...remainingFallbacks] = fallbacks;
        return this.complete(request, {
          provider: nextFallback,
          fallbackProviders: remainingFallbacks,
        });
      }

      throw error;
    }
  }

  /**
   * Get cost statistics
   */
  getCostStats() {
    return this.costTracker.getStats();
  }

  /**
   * Reset cost tracking
   */
  resetCostTracking(): void {
    this.costTracker.reset();
  }

  /**
   * Get list of available providers
   */
  async getAvailableProviders(): Promise<string[]> {
    const available: string[] = [];

    for (const [name, provider] of this.providers.entries()) {
      if (await provider.isAvailable()) {
        available.push(name);
      }
    }

    return available;
  }
}

import { LLMRequest, LLMResponse } from '@eko/types';
import { BaseLLMProvider } from './base';
import { ProviderConfig } from '../types';

/**
 * Ollama local LLM provider
 *
 * Runs models locally (Llama 3.1, Mistral, etc.)
 * API Docs: https://github.com/ollama/ollama/blob/main/docs/api.md
 */
export class OllamaProvider extends BaseLLMProvider {
  private static readonly DEFAULT_BASE_URL = 'http://localhost:11434';

  get name(): string {
    return 'ollama';
  }

  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch(`${this.getBaseUrl()}/api/tags`);
      return response.ok;
    } catch {
      return false;
    }
  }

  async complete(request: LLMRequest): Promise<LLMResponse> {
    this.validateRequest(request);

    const response = await fetch(`${this.getBaseUrl()}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: request.model || this.config.model,
        messages: request.messages,
        options: {
          temperature: request.temperature ?? this.config.temperature ?? 1.0,
          top_p: request.topP,
          num_predict: request.maxTokens || this.config.maxTokens || 4096,
        },
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    const data = await response.json();

    // Estimate tokens for Ollama (it doesn't provide exact counts)
    const inputTokens = this.estimateTokens(
      request.messages.map((m) => m.content).join(' ')
    );
    const outputTokens = this.estimateTokens(data.message.content);

    return {
      content: data.message.content,
      model: data.model,
      usage: {
        inputTokens,
        outputTokens,
      },
      cost: 0, // Local models are free
      finishReason: data.done ? 'stop' : 'length',
    };
  }

  estimateCost(_inputTokens: number, _outputTokens: number): number {
    // Local models are free to run
    return 0;
  }

  private getBaseUrl(): string {
    return this.config.baseUrl || OllamaProvider.DEFAULT_BASE_URL;
  }
}

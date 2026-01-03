import { LLMRequest, LLMResponse } from '@eko/types';
import { BaseLLMProvider } from './base';
import { ProviderConfig } from '../types';

/**
 * OpenAI GPT provider
 *
 * Supports GPT-4o and other OpenAI models
 * API Docs: https://platform.openai.com/docs/api-reference
 */
export class OpenAIProvider extends BaseLLMProvider {
  private static readonly API_BASE = 'https://api.openai.com/v1';
  private static readonly MODEL_COSTS = {
    'gpt-4o': {
      input: 2.5 / 1000000,  // $2.50 per million input tokens
      output: 10.0 / 1000000, // $10 per million output tokens
    },
    'gpt-4o-mini': {
      input: 0.15 / 1000000,
      output: 0.6 / 1000000,
    },
  };

  get name(): string {
    return 'openai';
  }

  async isAvailable(): Promise<boolean> {
    if (!this.config.apiKey) {
      return false;
    }

    try {
      const response = await fetch(`${OpenAIProvider.API_BASE}/models`, {
        headers: this.getHeaders(),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  async complete(request: LLMRequest): Promise<LLMResponse> {
    this.validateRequest(request);

    const response = await fetch(`${OpenAIProvider.API_BASE}/chat/completions`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        model: request.model || this.config.model,
        messages: request.messages,
        max_tokens: request.maxTokens || this.config.maxTokens || 4096,
        temperature: request.temperature ?? this.config.temperature ?? 1.0,
        top_p: request.topP,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message || response.statusText}`);
    }

    const data = await response.json();

    const usage = {
      inputTokens: data.usage.prompt_tokens,
      outputTokens: data.usage.completion_tokens,
    };

    return {
      content: data.choices[0].message.content,
      model: data.model,
      usage,
      cost: this.estimateCost(usage.inputTokens, usage.outputTokens),
      finishReason: data.choices[0].finish_reason === 'stop' ? 'stop' : 'length',
    };
  }

  estimateCost(inputTokens: number, outputTokens: number): number {
    const costs = OpenAIProvider.MODEL_COSTS[
      this.config.model as keyof typeof OpenAIProvider.MODEL_COSTS
    ] || OpenAIProvider.MODEL_COSTS['gpt-4o'];

    return inputTokens * costs.input + outputTokens * costs.output;
  }

  private getHeaders() {
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.config.apiKey}`,
    };
  }
}

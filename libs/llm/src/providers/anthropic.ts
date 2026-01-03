import { LLMRequest, LLMResponse } from '@eko/types';
import { BaseLLMProvider } from './base';
import { ProviderConfig } from '../types';

/**
 * Anthropic Claude provider
 *
 * Supports Claude models including Sonnet 4
 * API Docs: https://docs.anthropic.com/claude/reference/
 */
export class AnthropicProvider extends BaseLLMProvider {
  private static readonly API_BASE = 'https://api.anthropic.com/v1';
  private static readonly MODEL_COSTS = {
    'claude-sonnet-4-20250514': {
      input: 3.0 / 1000000,  // $3 per million input tokens
      output: 15.0 / 1000000, // $15 per million output tokens
    },
    'claude-3-5-sonnet-20241022': {
      input: 3.0 / 1000000,
      output: 15.0 / 1000000,
    },
  };

  get name(): string {
    return 'anthropic';
  }

  async isAvailable(): Promise<boolean> {
    if (!this.config.apiKey) {
      return false;
    }

    try {
      // Simple health check - try to get model info
      const response = await fetch(`${AnthropicProvider.API_BASE}/messages`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          model: this.config.model,
          max_tokens: 1,
          messages: [{ role: 'user', content: 'test' }],
        }),
      });

      return response.ok || response.status === 400; // 400 is ok for this test
    } catch {
      return false;
    }
  }

  async complete(request: LLMRequest): Promise<LLMResponse> {
    this.validateRequest(request);

    const response = await fetch(`${AnthropicProvider.API_BASE}/messages`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        model: request.model || this.config.model,
        max_tokens: request.maxTokens || this.config.maxTokens || 4096,
        temperature: request.temperature ?? this.config.temperature ?? 1.0,
        top_p: request.topP,
        messages: this.formatMessages(request.messages),
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Anthropic API error: ${error.error?.message || response.statusText}`);
    }

    const data = await response.json();

    const usage = {
      inputTokens: data.usage.input_tokens,
      outputTokens: data.usage.output_tokens,
    };

    return {
      content: data.content[0].text,
      model: data.model,
      usage,
      cost: this.estimateCost(usage.inputTokens, usage.outputTokens),
      finishReason: data.stop_reason === 'end_turn' ? 'stop' : 'length',
    };
  }

  estimateCost(inputTokens: number, outputTokens: number): number {
    const costs = AnthropicProvider.MODEL_COSTS[
      this.config.model as keyof typeof AnthropicProvider.MODEL_COSTS
    ] || AnthropicProvider.MODEL_COSTS['claude-sonnet-4-20250514'];

    return inputTokens * costs.input + outputTokens * costs.output;
  }

  private getHeaders() {
    return {
      'Content-Type': 'application/json',
      'x-api-key': this.config.apiKey || '',
      'anthropic-version': '2023-06-01',
    };
  }

  private formatMessages(messages: Array<{ role: string; content: string }>) {
    // Anthropic doesn't support 'system' role in messages array
    // System messages should be sent separately
    return messages
      .filter((msg) => msg.role !== 'system')
      .map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));
  }
}

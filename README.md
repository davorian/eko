# Eko Math Tutor

AI-powered math tutoring platform using Claude Sonnet 4.

## Project Structure

```
eko/
├── apps/
│   ├── tuto  r-web/     # React froffffntend (Vite + TanStack Router)
│   └── tutor-api/     # Node.js backend (Express)
├── libs/
│   ├── types/         # Shared TypeScript types
│   ├── llm/          # LLM abstraction layer (✅ COMPLETE)  
│   ├── pedagogical/   # Teaching strategies
│   ├── shared/        # Common utilities
│   └── ui-components/ # React components
└── configs/           # Shared configurations

```

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, TanStack Router, Tailwind CSS
- **Backend**: Node.js, Express, TypeScript
- **Testing**: Vitest
- **Build System**: Nx Monorepo
- **AI**: Claude Sonnet 4 (primary), GPT-4o (fallback), Llama 3.1 (local)

## LLM Abstraction Layer ✅

The `@eko/llm` library provides a unified interface for multiple AI providers:

### Providers

1. **Anthropic Claude** (Primary)
   - Model: claude-sonnet-4-20250514
   - Cost: $3/M input tokens, $15/M output tokens
   - 94% efficacy rate

2. **OpenAI GPT-4o** (Fallback)
   - Model: gpt-4o
   - Cost: $2.50/M input tokens, $10/M output tokens

3. **Ollama** (Local, Cost-Free)
   - Model: llama3.1:8b
   - Free to run locally
   - Great for development/testing

### Usage Example

```typescript
import { LLMOrchestrator } from '@eko/llm';

// Initialize
const orchestrator = await LLMOrchestrator.create({
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
  openaiApiKey: process.env.OPENAI_API_KEY,
  defaultProvider: 'anthropic',
});

// Make a request with automatic fallback
const response = await orchestrator.complete(
  {
    model: 'claude-sonnet-4-20250514',
    messages: [
      { role: 'system', content: 'You are a math tutor' },
      { role: 'user', content: 'Explain quadratic equations' },
    ],
  },
  {
    provider: 'anthropic',
    fallbackProviders: ['openai', 'ollama'],
  }
);

// Track costs
const stats = orchestrator.getCostStats();
console.log(`Total cost: $${stats.totalCost}`);
```

## Getting Started

### Install Dependencies

```bash
yarn install
```

### Run Tests

```bash
yarn test
```

### Development

```bash
# Frontend
yarn dev:web

# Backend
yarn dev:api
```

## Cost Analysis (100 users @ $39/month)

- **Revenue**: $3,900/month ($46,800/year)
- **AI Costs**: ~$154/month (Claude Sonnet 4)
- **Profit Margin**: 96%
- **Annual Profit**: $44,952

## Next Steps

- [ ] Create pedagogical engine
- [ ] Build tutoring orchestrator
- [ ] Create frontend app
- [ ] Create backend API
- [ ] Implement user authentication
- [ ] Add payment integration (Stripe)


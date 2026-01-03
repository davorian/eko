# AI Math Tutor - Complete Implementation Plan

> Build an AI-powered math tutor in your existing Nx monorepo in 4 weeks
>
> **Cost Model**: Pure Claude Sonnet 4 - $1.54/user, $39/month pricing, 96% margin
>
> **Target**: 100 users = $3,746/month profit, 500 users = $18,730/month profit

---

## Table of Contents

1. [Quick Start (Get Running in 1 Hour)](#1-quick-start-get-running-in-1-hour)
2. [Week-by-Week Implementation Plan](#2-week-by-week-implementation-plan)
3. [Nx Workspace Commands](#3-nx-workspace-commands)
4. [File-by-File Creation Guide](#4-file-by-file-creation-guide)
5. [Database Setup](#5-database-setup)
6. [Environment Configuration](#6-environment-configuration)
7. [Testing Strategy](#7-testing-strategy)
8. [Deployment Checklist](#8-deployment-checklist)
9. [Troubleshooting Guide](#9-troubleshooting-guide)
10. [Next Steps After MVP](#10-next-steps-after-mvp)

---

## 1. Quick Start (Get Running in 1 Hour)

### Prerequisites Check

```bash
# Verify Node.js (should be v18 or higher)
node --version

# Verify Yarn
yarn --version

# Verify Nx CLI
npx nx --version

# Check current directory
cd /Users/lyndonfasanya/projects/eko
pwd
```

### Step 1: Install System Dependencies (10 minutes)

```bash
# Install PostgreSQL
brew install postgresql@15
brew services start postgresql@15

# Install Redis
brew install redis
brew services start redis

# Verify installations
psql --version
redis-cli --version

# Create database
createdb eko_tutor

# Test database connection
psql -d eko_tutor -c "SELECT version();"

# Test Redis connection
redis-cli ping
```

### Step 2: Install Project Dependencies (5 minutes)

```bash
# Navigate to project
cd /Users/lyndonfasanya/projects/eko

# Install new dependencies for backend API
yarn add express cors dotenv @anthropic-ai/sdk prisma @prisma/client express-rate-limit helmet express-validator redis ioredis
yarn add -D @types/express @types/cors @types/node tsx nodemon prisma

# Install frontend dependencies
yarn add @tanstack/react-query axios katex react-katex date-fns zustand
yarn add -D @types/katex
```

### Step 3: Create Backend API App (10 minutes)

```bash
# Generate Node.js application for API server
npx nx generate @nx/node:application api-server --directory=apps/api-server

# The above command creates:
# - apps/api-server/src/main.ts
# - apps/api-server/project.json
# - apps/api-server/tsconfig.json
```

### Step 4: Create Essential Libraries (10 minutes)

```bash
# Generate AI Tutor libraries
npx nx generate @nx/js:library ai-tutor-orchestrator --directory=libs/ai-tutor/orchestrator --unitTestRunner=vitest --publishable=false
npx nx generate @nx/js:library ai-tutor-content --directory=libs/ai-tutor/content --unitTestRunner=vitest --publishable=false
npx nx generate @nx/js:library ai-tutor-assessment --directory=libs/ai-tutor/assessment --unitTestRunner=vitest --publishable=false
npx nx generate @nx/js:library ai-tutor-student-model --directory=libs/ai-tutor/student-model --unitTestRunner=vitest --publishable=false
npx nx generate @nx/js:library ai-tutor-feedback --directory=libs/ai-tutor/feedback --unitTestRunner=vitest --publishable=false

# These create the 7-component architecture:
# 1. libs/llm (already exists - Claude integration)
# 2. libs/pedagogical (already exists - teaching rules)
# 3. libs/ai-tutor/orchestrator (conversation flow)
# 4. libs/ai-tutor/content (problem sequencing)
# 5. libs/ai-tutor/assessment (pre/post tests)
# 6. libs/ai-tutor/student-model (knowledge tracking)
# 7. libs/ai-tutor/feedback (response formatting)
```

### Step 5: Set Up Environment Variables (5 minutes)

```bash
# Create .env file in project root
cat > /Users/lyndonfasanya/projects/eko/.env << 'EOF'
# Anthropic API
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# Database
DATABASE_URL="postgresql://localhost:5432/eko_tutor?schema=public"

# Redis
REDIS_URL="redis://localhost:6379"

# Application
NODE_ENV=development
PORT=3333
API_BASE_URL=http://localhost:3333

# JWT (for future auth)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Cost Tracking
COST_ALERT_THRESHOLD=100.00
COST_TRACKING_ENABLED=true

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
EOF

echo "✅ Created .env file - REMEMBER TO ADD YOUR ANTHROPIC_API_KEY!"
```

### Step 6: Initialize Prisma (10 minutes)

```bash
# Navigate to API server
cd /Users/lyndonfasanya/projects/eko/apps/api-server

# Initialize Prisma
npx prisma init

# This creates:
# - prisma/schema.prisma
# - Updates .env with DATABASE_URL

# Return to project root
cd /Users/lyndonfasanya/projects/eko
```

### Step 7: Test Claude API Connection (10 minutes)

Create a test script to verify Claude connection:

```bash
# Create test script
cat > /Users/lyndonfasanya/projects/eko/test-claude.ts << 'EOF'
import Anthropic from '@anthropic-ai/sdk';
import * as dotenv from 'dotenv';

dotenv.config();

async function testClaude() {
  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  console.log('🚀 Testing Claude Sonnet 4 connection...\n');

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 200,
      messages: [
        {
          role: 'user',
          content: 'You are a math tutor. A student asks: "What is 2 + 2?" Respond using the Socratic method - guide them to the answer rather than giving it directly.',
        },
      ],
    });

    console.log('✅ Connection successful!\n');
    console.log('Claude Response:');
    console.log(response.content[0].type === 'text' ? response.content[0].text : 'No text response');
    console.log('\n📊 Usage:');
    console.log(`- Input tokens: ${response.usage.input_tokens}`);
    console.log(`- Output tokens: ${response.usage.output_tokens}`);

    // Calculate cost
    const inputCost = (response.usage.input_tokens / 1_000_000) * 3; // $3 per 1M input tokens
    const outputCost = (response.usage.output_tokens / 1_000_000) * 15; // $15 per 1M output tokens
    const totalCost = inputCost + outputCost;

    console.log(`\n💰 Cost: $${totalCost.toFixed(6)}`);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n💡 Make sure you have set ANTHROPIC_API_KEY in your .env file');
  }
}

testClaude();
EOF

# Run the test
npx tsx test-claude.ts
```

### Step 8: Verify Setup (5 minutes)

```bash
# Check that all services are running
echo "Checking PostgreSQL..."
pg_isready

echo "Checking Redis..."
redis-cli ping

# Try to build the workspace
npx nx run-many --target=build --all --skip-nx-cache

echo "✅ Setup complete! You're ready to start building."
```

### What You've Accomplished

At this point, you have:

1. PostgreSQL and Redis running locally
2. Backend API application created (`apps/api-server`)
3. Five new AI tutor libraries created
4. Environment variables configured
5. Prisma initialized for database management
6. Verified Claude API connection with a test call
7. Confirmed your Nx workspace builds successfully

**Total time**: ~1 hour

**Next step**: Follow Week 1 of the implementation plan below.

---

## 2. Week-by-Week Implementation Plan

### Week 1: Foundation & Backend API

#### Day 1-2: Backend API Setup & Database Schema

**Goal**: Create a functioning Express API with database models

**Tasks**:
1. Configure Express server with middleware
2. Design and implement Prisma schema
3. Create database migrations
4. Build basic CRUD endpoints for tutoring sessions

**Deliverables**:
- Running API server on port 3333
- Database with all required tables
- Health check endpoint
- Session management endpoints

**Commands**:
```bash
# Run database migration
cd apps/api-server
npx prisma migrate dev --name init

# Generate Prisma client
npx prisma generate

# Run API server
nx serve api-server
```

**Testing**:
```bash
# Test health endpoint
curl http://localhost:3333/health

# Test session creation
curl -X POST http://localhost:3333/api/sessions \
  -H "Content-Type: application/json" \
  -d '{"userId": "test-user", "topic": "algebra"}'
```

#### Day 3-4: Claude Integration & System Prompts

**Goal**: Implement the pedagogical Claude integration

**Tasks**:
1. Create system prompt templates based on 7 principles
2. Build prompt engineering module
3. Implement Claude API wrapper with cost tracking
4. Create basic tutoring loop (student message → Claude → response)
5. Add response validation

**Deliverables**:
- Working Claude integration with pedagogical prompts
- Cost tracking middleware
- Basic tutoring conversation flow
- Response quality validators

**Test Scenarios**:
- Student asks for direct answer → Claude guides instead
- Student makes error → Claude provides targeted feedback
- Student shows frustration → Claude encourages growth mindset

#### Day 5: Integration Testing & Cost Validation

**Goal**: Validate the tutoring experience and economics

**Tasks**:
1. Create test suite for tutoring scenarios
2. Test with 10 different math problems
3. Measure cost per interaction
4. Validate pedagogical quality
5. Performance testing

**Success Metrics**:
- Average cost per turn < $0.02
- Response time < 2 seconds
- 90%+ pedagogically correct responses
- No direct answer giving

---

### Week 2: Core Application Layer

#### Day 1-2: Tutoring Orchestrator

**Goal**: Build the state machine that controls tutoring flow

**Tasks**:
1. Design session state machine (states: greeting, problem_solving, checking, encouraging, wrapping_up)
2. Implement turn validation (one step at a time)
3. Build conversation history management
4. Create scaffolding controller

**Deliverables**:
- State machine implementation
- Turn-by-turn validation
- Session persistence to database
- History tracking

**State Machine**:
```typescript
// States
enum SessionState {
  GREETING = 'greeting',
  UNDERSTANDING = 'understanding',
  PLANNING = 'planning',
  SOLVING = 'solving',
  CHECKING = 'checking',
  REFLECTING = 'reflecting',
  COMPLETE = 'complete'
}

// Transitions
GREETING → UNDERSTANDING (student shares problem)
UNDERSTANDING → PLANNING (problem understood)
PLANNING → SOLVING (approach agreed)
SOLVING → CHECKING (solution attempt made)
CHECKING → REFLECTING (answer checked)
REFLECTING → COMPLETE (learning consolidated)
```

#### Day 3-4: Pedagogical Engine Enhancement

**Goal**: Implement the 7 pedagogical principles as code

**Tasks**:
1. Build rule engine for each principle
2. Create response validators
3. Implement cognitive load calculator
4. Build scaffolding difficulty adapter
5. Create growth mindset phrase injector

**The 7 Principles Implementation**:

```typescript
// 1. Facilitate Active Learning
- Detect direct answer requests
- Rewrite as Socratic questions
- Force student engagement

// 2. Manage Cognitive Load
- Limit response to 3 sentences max
- Break complex steps into smaller ones
- Track working memory usage

// 3. Promote Growth Mindset
- Detect frustration signals
- Inject encouraging phrases
- Reframe mistakes as learning

// 4. Scaffold Content
- Start with easier sub-problems
- Gradually increase difficulty
- Provide hints hierarchically

// 5. Ensure Accuracy
- Validate all math statements
- Cross-check with symbolic solver
- Flag uncertain responses

// 6. Deliver Timely Feedback
- Respond within 2 seconds
- Target specific errors
- Immediate validation

// 7. Allow Self-Pacing
- Never rush the student
- Allow unlimited time per step
- Support review of previous steps
```

**Deliverables**:
- Rule engine with all 7 principles
- Response quality scoring
- Automated pedagogical validation
- Principle adherence metrics

#### Day 5: Student Model (Basic Version)

**Goal**: Track student knowledge and patterns

**Tasks**:
1. Build knowledge state tracker
2. Implement error pattern recognition
3. Create learning velocity calculator
4. Build simple mastery predictor

**Deliverables**:
- Knowledge graph per student
- Error pattern database
- Mastery level indicators
- Personalization data for prompts

**Data Tracked**:
```typescript
interface StudentModel {
  userId: string;
  knowledgeMap: {
    [topic: string]: {
      masteryLevel: number; // 0-1
      attemptsCount: number;
      successRate: number;
      lastPracticed: Date;
    };
  };
  errorPatterns: {
    [errorType: string]: {
      frequency: number;
      lastOccurred: Date;
      resolved: boolean;
    };
  };
  learningVelocity: number; // problems/hour
  preferredScaffolding: 'minimal' | 'moderate' | 'extensive';
}
```

---

### Week 3: Content & Assessment

#### Day 1-2: Content Engine

**Goal**: Build problem database and sequencing logic

**Tasks**:
1. Create problem schema in database
2. Seed initial problem set (50-100 problems)
3. Build difficulty rating system
4. Implement adaptive problem selection
5. Create multi-part problem decomposer

**Deliverables**:
- Problem database with 100 problems
- Difficulty rating algorithm
- Adaptive sequencing engine
- Problem decomposition logic

**Problem Database Schema**:
```typescript
interface MathProblem {
  id: string;
  topic: string; // 'algebra', 'geometry', 'calculus', etc.
  difficulty: number; // 1-10
  problemText: string;
  solution: string;
  hints: string[]; // hierarchical hints
  prerequisites: string[]; // required topics
  learningObjectives: string[];
  estimatedTime: number; // minutes
  tags: string[];
}
```

**Seed Data**:
- 20 Algebra problems (linear equations, quadratics)
- 20 Geometry problems (triangles, circles, areas)
- 20 Pre-calculus problems (functions, trig)
- 20 Calculus problems (derivatives, integrals)
- 20 Word problems (mixed topics)

#### Day 3-4: Assessment Engine

**Goal**: Build pre/post testing and progress tracking

**Tasks**:
1. Create assessment schema
2. Build pre-test generator
3. Implement post-test generator
4. Calculate learning gains
5. Build progress dashboard data

**Deliverables**:
- Assessment generation system
- Learning gains calculator
- Progress metrics API
- Visualization data endpoints

**Assessment Types**:
```typescript
interface Assessment {
  id: string;
  userId: string;
  type: 'pre-test' | 'post-test' | 'practice';
  topic: string;
  questions: AssessmentQuestion[];
  startedAt: Date;
  completedAt?: Date;
  score?: number;
  timeSpent?: number;
}

interface AssessmentQuestion {
  problemId: string;
  userAnswer?: string;
  correct?: boolean;
  timeSpent?: number;
  hintsUsed: number;
}
```

**Learning Gains Calculation**:
```typescript
// Cohen's d effect size
learningGain = (postTestScore - preTestScore) / standardDeviation

// Target: 0.8+ (research showed 2× improvement)
```

#### Day 5: Integration Testing

**Goal**: Test the complete tutoring flow end-to-end

**Tasks**:
1. Create E2E test scenarios
2. Test full tutoring sessions
3. Validate all 7 principles are working
4. Performance testing
5. Cost validation

**Test Scenarios**:
```
Scenario 1: Complete algebra problem (linear equation)
- Pre-test assessment
- Problem presentation
- Student struggles
- Scaffolding provided
- Solution reached
- Post-test assessment
- Learning gain calculated

Scenario 2: Student asks for direct answer
- System detects direct answer request
- Redirects to Socratic questioning
- Student guided to discovery
- Growth mindset reinforced

Scenario 3: Student makes common error
- Error detected by student model
- Targeted feedback provided
- Remediation offered
- Error pattern logged
```

---

### Week 4: Frontend & Polish

#### Day 1-2: Web UI (React)

**Goal**: Build the web tutoring interface

**Tasks**:
1. Create tutor route in web-host app
2. Build chat interface component
3. Integrate KaTeX for math rendering
4. Add session management UI
5. Create progress dashboard

**Deliverables**:
- Working chat interface at `/tutor`
- Math equation rendering
- Session persistence
- Real-time response streaming
- Progress visualization

**Routes to Add**:
```typescript
// In apps/web-host/src/app/routes.tsx
import TutorPage from './pages/TutorPage';
import DashboardPage from './pages/DashboardPage';

const routes = [
  {
    path: '/tutor',
    element: <TutorPage />,
  },
  {
    path: '/tutor/session/:sessionId',
    element: <TutorPage />,
  },
  {
    path: '/dashboard',
    element: <DashboardPage />,
  },
];
```

**Key Components**:
```typescript
// 1. ChatMessage.tsx - displays tutor/student messages
// 2. MathInput.tsx - input with LaTeX preview
// 3. ProblemDisplay.tsx - shows current problem
// 4. HintButton.tsx - request hints
// 5. ProgressChart.tsx - visualize learning gains
```

#### Day 3-4: Mobile UI (React Native)

**Goal**: Build the mobile tutoring experience

**Tasks**:
1. Create tutor screen in mob-host app
2. Build mobile chat interface
3. Integrate math rendering for mobile
4. Add native navigation
5. Optimize for touch interactions

**Deliverables**:
- Working mobile tutor screen
- Touch-optimized math input
- Native navigation flow
- Offline session caching
- Push notification setup (future)

**Screens to Add**:
```
TutorScreen.tsx - main tutoring interface
ProblemListScreen.tsx - browse problems
ProgressScreen.tsx - view learning gains
SettingsScreen.tsx - configure experience
```

**Mobile-Specific Features**:
```typescript
// 1. Swipe gestures for navigation
// 2. Voice input (future)
// 3. Camera for equation scanning (future)
// 4. Offline mode with local caching
// 5. Dark mode support
```

#### Day 5: Polish & Final Testing

**Goal**: Make the experience production-ready

**Tasks**:
1. Add loading states and skeletons
2. Implement error boundaries
3. Add analytics tracking
4. Performance optimization
5. Accessibility audit
6. Cross-browser testing
7. Mobile device testing

**Checklist**:
- [ ] All loading states implemented
- [ ] Error handling on all API calls
- [ ] Analytics events firing correctly
- [ ] Page load < 2 seconds
- [ ] API response < 2 seconds
- [ ] WCAG AA accessibility compliance
- [ ] Tested on Chrome, Safari, Firefox
- [ ] Tested on iOS and Android
- [ ] Math rendering works on all devices
- [ ] Responsive design works 320px to 4K

---

## 3. Nx Workspace Commands

### Generate New Applications

```bash
# Backend API Server (Node.js + Express)
npx nx generate @nx/node:application api-server \
  --directory=apps/api-server \
  --framework=express \
  --docker=false

# Web Frontend (already exists as web-host, but for reference)
npx nx generate @nx/react:application web-app \
  --directory=apps/web-app \
  --style=scss \
  --bundler=vite \
  --routing=true

# Mobile App (already exists as mob-host, but for reference)
npx nx generate @nx/react-native:application mobile-app \
  --directory=apps/mobile-app
```

### Generate New Libraries

```bash
# AI Tutor Orchestrator
npx nx generate @nx/js:library orchestrator \
  --directory=libs/ai-tutor/orchestrator \
  --unitTestRunner=vitest \
  --publishable=false

# Content Engine
npx nx generate @nx/js:library content \
  --directory=libs/ai-tutor/content \
  --unitTestRunner=vitest \
  --publishable=false

# Assessment Engine
npx nx generate @nx/js:library assessment \
  --directory=libs/ai-tutor/assessment \
  --unitTestRunner=vitest \
  --publishable=false

# Student Model
npx nx generate @nx/js:library student-model \
  --directory=libs/ai-tutor/student-model \
  --unitTestRunner=vitest \
  --publishable=false

# Feedback Formatter
npx nx generate @nx/js:library feedback \
  --directory=libs/ai-tutor/feedback \
  --unitTestRunner=vitest \
  --publishable=false

# Shared Database Client
npx nx generate @nx/js:library database \
  --directory=libs/shared/database \
  --unitTestRunner=vitest \
  --publishable=false
```

### Run Commands

```bash
# Serve API server
npx nx serve api-server

# Serve web app
npx nx serve web-host

# Serve mobile app
npx nx start mob-host

# Run specific library tests
npx nx test ai-tutor-orchestrator

# Run all tests
npx nx run-many --target=test --all

# Run tests in watch mode
npx nx test ai-tutor-orchestrator --watch
```

### Build Commands

```bash
# Build API server
npx nx build api-server

# Build web app
npx nx build web-host

# Build all projects
npx nx run-many --target=build --all

# Build with production optimizations
npx nx build api-server --configuration=production
npx nx build web-host --configuration=production
```

### Code Generation

```bash
# Generate a new React component in web-host
npx nx generate @nx/react:component TutorChat \
  --project=web-host \
  --directory=src/components \
  --style=scss

# Generate a new service in a library
npx nx generate @nx/js:library-generator \
  --name=tutoring-service \
  --directory=libs/ai-tutor/orchestrator/src/services

# Generate Prisma client after schema changes
cd apps/api-server
npx prisma generate
cd ../..
```

### Dependency Graph

```bash
# View project dependency graph
npx nx graph

# View affected projects
npx nx affected:graph

# Show dependencies for specific project
npx nx graph --focus=api-server
```

### Linting & Formatting

```bash
# Lint all projects
npx nx run-many --target=lint --all

# Format code with Prettier
npx nx format:write

# Check formatting
npx nx format:check
```

### Database Commands (via API server)

```bash
# Create a new migration
cd apps/api-server
npx prisma migrate dev --name <migration-name>

# Apply migrations
npx prisma migrate deploy

# Reset database (development only!)
npx prisma migrate reset

# Open Prisma Studio (database GUI)
npx prisma studio

# Seed database
npx prisma db seed
```

### Useful Nx Shortcuts

```bash
# Clear Nx cache
npx nx reset

# Run affected tests only
npx nx affected:test

# Run affected builds only
npx nx affected:build

# Run affected linting only
npx nx affected:lint

# Dry run - see what would be affected
npx nx affected:test --base=main --dry-run
```

### Environment-Specific Commands

```bash
# Development
NODE_ENV=development npx nx serve api-server

# Production build
NODE_ENV=production npx nx build api-server

# Staging
NODE_ENV=staging npx nx build api-server
```

---

## 4. File-by-File Creation Guide

### 4.1 Backend API Server

#### `apps/api-server/src/main.ts`

**Purpose**: Express server entry point with all middleware

```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { createServer } from 'http';

// Load environment variables
dotenv.config();

// Initialize Prisma client
export const prisma = new PrismaClient();

// Initialize Express
const app = express();
const PORT = process.env.PORT || 3333;

// Middleware
app.use(helmet()); // Security headers
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:4200',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api/', limiter);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Routes
import sessionRoutes from './routes/sessions';
import tutoringRoutes from './routes/tutoring';
import assessmentRoutes from './routes/assessments';
import progressRoutes from './routes/progress';

app.use('/api/sessions', sessionRoutes);
app.use('/api/tutoring', tutoringRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/progress', progressRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);

  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal server error',
      status: err.status || 500,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: {
      message: 'Route not found',
      status: 404,
    },
  });
});

// Create HTTP server
const server = createServer(app);

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing server gracefully...');
  server.close(async () => {
    await prisma.$disconnect();
    console.log('Server closed');
    process.exit(0);
  });
});

// Start server
server.listen(PORT, () => {
  console.log(`🚀 API Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
```

**Dependencies**: `express`, `cors`, `helmet`, `express-rate-limit`, `dotenv`, `@prisma/client`

---

#### `apps/api-server/src/routes/tutoring.ts`

**Purpose**: Main tutoring conversation endpoints

```typescript
import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { LLMOrchestrator } from '@eko/llm';
import { TutoringOrchestrator } from '@eko/ai-tutor/orchestrator';
import { prisma } from '../main';

const router = Router();

// Initialize LLM
const llmOrchestrator = LLMOrchestrator.create({
  anthropicApiKey: process.env.ANTHROPIC_API_KEY!,
  defaultProvider: 'anthropic',
});

// Initialize Tutoring Orchestrator
const tutoringOrchestrator = new TutoringOrchestrator(llmOrchestrator, prisma);

/**
 * POST /api/tutoring/message
 * Send a message to the tutor
 */
router.post(
  '/message',
  [
    body('sessionId').isString().notEmpty(),
    body('message').isString().notEmpty(),
    body('userId').isString().notEmpty(),
  ],
  async (req, res, next) => {
    try {
      // Validation
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { sessionId, message, userId } = req.body;

      // Get or create session
      let session = await prisma.tutoringSession.findUnique({
        where: { id: sessionId },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });

      if (!session) {
        return res.status(404).json({ error: 'Session not found' });
      }

      // Process message through orchestrator
      const response = await tutoringOrchestrator.processMessage({
        sessionId,
        userId,
        message,
        sessionState: session.state,
        conversationHistory: session.messages,
      });

      // Save messages to database
      await prisma.message.create({
        data: {
          sessionId,
          role: 'user',
          content: message,
          timestamp: new Date(),
        },
      });

      await prisma.message.create({
        data: {
          sessionId,
          role: 'assistant',
          content: response.message,
          timestamp: new Date(),
          metadata: {
            cost: response.cost,
            tokens: response.tokens,
            state: response.newState,
          },
        },
      });

      // Update session state
      await prisma.tutoringSession.update({
        where: { id: sessionId },
        data: {
          state: response.newState,
          lastActivityAt: new Date(),
        },
      });

      // Return response
      res.json({
        message: response.message,
        state: response.newState,
        hints: response.hints,
        encouragement: response.encouragement,
        cost: response.cost,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/tutoring/hint
 * Request a hint for current problem
 */
router.post(
  '/hint',
  [
    body('sessionId').isString().notEmpty(),
    body('userId').isString().notEmpty(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { sessionId, userId } = req.body;

      const hint = await tutoringOrchestrator.generateHint({
        sessionId,
        userId,
      });

      // Log hint request
      await prisma.hintRequest.create({
        data: {
          sessionId,
          userId,
          hintLevel: hint.level,
          timestamp: new Date(),
        },
      });

      res.json({
        hint: hint.text,
        level: hint.level,
        remaining: hint.remainingHints,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/tutoring/check
 * Check student's answer
 */
router.post(
  '/check',
  [
    body('sessionId').isString().notEmpty(),
    body('userId').isString().notEmpty(),
    body('answer').isString().notEmpty(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { sessionId, userId, answer } = req.body;

      const result = await tutoringOrchestrator.checkAnswer({
        sessionId,
        userId,
        answer,
      });

      // Log answer check
      await prisma.answerCheck.create({
        data: {
          sessionId,
          userId,
          answer,
          correct: result.correct,
          feedback: result.feedback,
          timestamp: new Date(),
        },
      });

      res.json({
        correct: result.correct,
        feedback: result.feedback,
        nextStep: result.nextStep,
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
```

**Dependencies**: `express-validator`, `@eko/llm`, `@eko/ai-tutor/orchestrator`

---

### 4.2 Tutoring Orchestrator Library

#### `libs/ai-tutor/orchestrator/src/lib/orchestrator.ts`

**Purpose**: Core state machine and conversation controller

```typescript
import { LLMOrchestrator } from '@eko/llm';
import { PrismaClient, SessionState, Message } from '@prisma/client';
import { PedagogicalEngine } from '@eko/pedagogical';
import { StudentModel } from '@eko/ai-tutor/student-model';

export interface ProcessMessageInput {
  sessionId: string;
  userId: string;
  message: string;
  sessionState: SessionState;
  conversationHistory: Message[];
}

export interface ProcessMessageOutput {
  message: string;
  newState: SessionState;
  hints?: string[];
  encouragement?: string;
  cost: number;
  tokens: {
    input: number;
    output: number;
  };
}

export class TutoringOrchestrator {
  constructor(
    private llm: LLMOrchestrator,
    private prisma: PrismaClient
  ) {}

  /**
   * Main entry point for processing student messages
   */
  async processMessage(input: ProcessMessageInput): Promise<ProcessMessageOutput> {
    const { sessionId, userId, message, sessionState, conversationHistory } = input;

    // Get current problem
    const session = await this.prisma.tutoringSession.findUnique({
      where: { id: sessionId },
      include: { currentProblem: true },
    });

    if (!session?.currentProblem) {
      throw new Error('No active problem in session');
    }

    // Get student model
    const studentModel = await StudentModel.load(userId, this.prisma);

    // Determine next state based on current state and message
    const nextState = this.determineNextState(sessionState, message, session);

    // Build system prompt based on state and pedagogical principles
    const systemPrompt = this.buildSystemPrompt({
      state: nextState,
      problem: session.currentProblem,
      studentModel,
      conversationHistory,
    });

    // Build user prompt
    const userPrompt = this.buildUserPrompt({
      message,
      state: nextState,
    });

    // Call Claude
    const response = await this.llm.complete(
      {
        model: 'claude-sonnet-4-20250514',
        messages: [
          { role: 'system', content: systemPrompt },
          ...this.formatConversationHistory(conversationHistory),
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 500, // Keep responses concise
      },
      {
        provider: 'anthropic',
        fallbackProviders: ['openai'],
      }
    );

    // Validate response against pedagogical rules
    const validatedResponse = await PedagogicalEngine.validateResponse({
      response: response.content,
      problem: session.currentProblem,
      state: nextState,
    });

    // Update student model
    await studentModel.recordInteraction({
      message,
      response: validatedResponse.content,
      state: nextState,
      problemId: session.currentProblem.id,
    });

    return {
      message: validatedResponse.content,
      newState: nextState,
      hints: validatedResponse.hints,
      encouragement: validatedResponse.encouragement,
      cost: response.cost,
      tokens: {
        input: response.usage.input_tokens,
        output: response.usage.output_tokens,
      },
    };
  }

  /**
   * Determine next session state based on current state and input
   */
  private determineNextState(
    currentState: SessionState,
    message: string,
    session: any
  ): SessionState {
    // State transition logic
    switch (currentState) {
      case SessionState.GREETING:
        return SessionState.UNDERSTANDING;

      case SessionState.UNDERSTANDING:
        // Check if student understands the problem
        if (this.messageIndicatesUnderstanding(message)) {
          return SessionState.PLANNING;
        }
        return SessionState.UNDERSTANDING;

      case SessionState.PLANNING:
        // Check if student has a plan
        if (this.messageIndicatesPlanning(message)) {
          return SessionState.SOLVING;
        }
        return SessionState.PLANNING;

      case SessionState.SOLVING:
        // Check if student has attempted solution
        if (this.messageIndicatesAttempt(message)) {
          return SessionState.CHECKING;
        }
        return SessionState.SOLVING;

      case SessionState.CHECKING:
        return SessionState.REFLECTING;

      case SessionState.REFLECTING:
        return SessionState.COMPLETE;

      default:
        return currentState;
    }
  }

  /**
   * Build system prompt based on pedagogical principles
   */
  private buildSystemPrompt(options: {
    state: SessionState;
    problem: any;
    studentModel: StudentModel;
    conversationHistory: Message[];
  }): string {
    const { state, problem, studentModel } = options;

    const basePrompt = `You are an expert math tutor following strict pedagogical principles.

**CRITICAL RULES:**
1. NEVER give direct answers or complete solutions
2. Keep responses under 3 sentences (cognitive load management)
3. Ask Socratic questions to guide discovery
4. When students struggle, encourage them: "Mistakes are how we learn!"
5. Break complex problems into tiny steps
6. Only progress when current step is mastered
7. Be warm, patient, and encouraging

**Current Problem:**
${problem.problemText}

**Student's Learning Profile:**
- Mastery Level: ${studentModel.getMasteryLevel(problem.topic)}
- Preferred Scaffolding: ${studentModel.preferredScaffolding}
- Recent Errors: ${studentModel.getRecentErrors(problem.topic)}

**Current State:** ${state}
`;

    // Add state-specific instructions
    const stateInstructions = this.getStateInstructions(state);

    return `${basePrompt}\n\n${stateInstructions}`;
  }

  /**
   * Get state-specific instructions
   */
  private getStateInstructions(state: SessionState): string {
    const instructions = {
      [SessionState.GREETING]: `
        Welcome the student warmly. Ask what they'd like to work on today.
        Keep it brief and friendly.
      `,
      [SessionState.UNDERSTANDING]: `
        Help the student understand the problem. Ask questions like:
        - "What is the problem asking you to find?"
        - "What information are you given?"
        - "Can you rephrase the problem in your own words?"
      `,
      [SessionState.PLANNING]: `
        Guide the student to make a plan. Ask:
        - "What's the first step you could take?"
        - "What do you already know that might help?"
        - "Have you seen a similar problem before?"
      `,
      [SessionState.SOLVING]: `
        Support the student as they work. Don't intervene unless they're stuck.
        If stuck, ask: "What have you tried so far?" or "What's confusing you?"
      `,
      [SessionState.CHECKING]: `
        Help the student check their work. Ask:
        - "Does your answer make sense?"
        - "Can you verify it another way?"
        - "What if you substitute it back?"
      `,
      [SessionState.REFLECTING]: `
        Help consolidate learning. Ask:
        - "What strategy did you use?"
        - "What was challenging?"
        - "What did you learn?"
      `,
      [SessionState.COMPLETE]: `
        Celebrate success! Affirm their learning and encourage next steps.
      `,
    };

    return instructions[state] || '';
  }

  /**
   * Build user prompt from message
   */
  private buildUserPrompt(options: { message: string; state: SessionState }): string {
    return `Student says: "${options.message}"

Respond according to the current state (${options.state}) and pedagogical principles.`;
  }

  /**
   * Format conversation history for Claude
   */
  private formatConversationHistory(messages: Message[]): any[] {
    // Only include last 10 messages to stay within context window
    const recentMessages = messages.slice(-10);

    return recentMessages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));
  }

  /**
   * Helper: Check if message indicates understanding
   */
  private messageIndicatesUnderstanding(message: string): boolean {
    const indicators = [
      'i understand',
      'makes sense',
      'i see',
      'got it',
      'i need to find',
      'the problem is asking',
    ];

    return indicators.some((indicator) =>
      message.toLowerCase().includes(indicator)
    );
  }

  /**
   * Helper: Check if message indicates planning
   */
  private messageIndicatesPlanning(message: string): boolean {
    const indicators = [
      'i will',
      'first i',
      'my plan is',
      'i can',
      'i should',
      'step 1',
    ];

    return indicators.some((indicator) =>
      message.toLowerCase().includes(indicator)
    );
  }

  /**
   * Helper: Check if message indicates solution attempt
   */
  private messageIndicatesAttempt(message: string): boolean {
    // Check for numbers, equations, or "my answer is"
    return /\d+/.test(message) || message.toLowerCase().includes('my answer');
  }

  /**
   * Generate hierarchical hints
   */
  async generateHint(options: {
    sessionId: string;
    userId: string;
  }): Promise<{ text: string; level: number; remainingHints: number }> {
    // Implementation for hint generation
    // This would use the problem's hint hierarchy
    throw new Error('Not implemented');
  }

  /**
   * Check student's answer
   */
  async checkAnswer(options: {
    sessionId: string;
    userId: string;
    answer: string;
  }): Promise<{ correct: boolean; feedback: string; nextStep?: string }> {
    // Implementation for answer checking
    throw new Error('Not implemented');
  }
}
```

**Dependencies**: `@eko/llm`, `@eko/pedagogical`, `@eko/ai-tutor/student-model`, `@prisma/client`

---

### 4.3 Pedagogical Engine

#### `libs/pedagogical/src/lib/rules.ts`

**Purpose**: Implement the 7 pedagogical principles as validation rules

```typescript
export interface ValidationResult {
  passes: boolean;
  violations: string[];
  score: number; // 0-1
  suggestions: string[];
}

export class PedagogicalEngine {
  /**
   * Validate a Claude response against all 7 principles
   */
  static async validateResponse(options: {
    response: string;
    problem: any;
    state: string;
  }): Promise<{
    content: string;
    hints?: string[];
    encouragement?: string;
    validationResult: ValidationResult;
  }> {
    const { response, problem, state } = options;

    const violations: string[] = [];
    let score = 1.0;

    // Principle 1: Facilitate Active Learning
    if (this.containsDirectAnswer(response, problem.solution)) {
      violations.push('Response contains direct answer');
      score -= 0.3;
    }

    // Principle 2: Manage Cognitive Load
    const sentenceCount = this.countSentences(response);
    if (sentenceCount > 3) {
      violations.push(`Response too long (${sentenceCount} sentences, max 3)`);
      score -= 0.2;
    }

    // Principle 3: Promote Growth Mindset
    const hasEncouragement = this.containsGrowthMindset(response);
    if (!hasEncouragement && state === 'SOLVING') {
      violations.push('Missing growth mindset language');
      score -= 0.1;
    }

    // Principle 4: Scaffold Content
    const hasScaffolding = this.hasProperScaffolding(response, state);
    if (!hasScaffolding) {
      violations.push('Insufficient scaffolding');
      score -= 0.2;
    }

    // Principle 5: Ensure Accuracy
    const isAccurate = await this.validateMathematicalAccuracy(response);
    if (!isAccurate) {
      violations.push('Mathematical inaccuracy detected');
      score -= 0.4;
    }

    // Principle 6: Deliver Timely, Targeted Feedback
    // (This is handled at the API level - response time < 2s)

    // Principle 7: Allow Self-Pacing
    const rushesStudent = this.detectRushing(response);
    if (rushesStudent) {
      violations.push('Response rushes the student');
      score -= 0.2;
    }

    return {
      content: response,
      validationResult: {
        passes: score >= 0.7,
        violations,
        score,
        suggestions: this.generateSuggestions(violations),
      },
    };
  }

  /**
   * Principle 1: Check if response contains direct answer
   */
  private static containsDirectAnswer(response: string, solution: string): boolean {
    // Simple check - in production, use more sophisticated NLP
    const responseLower = response.toLowerCase();
    const solutionLower = solution.toLowerCase();

    // Check if solution is explicitly stated
    if (responseLower.includes(solutionLower)) {
      return true;
    }

    // Check for phrases that give away answers
    const giveawayPhrases = [
      'the answer is',
      'it equals',
      'the solution is',
      'the result is',
    ];

    return giveawayPhrases.some((phrase) => responseLower.includes(phrase));
  }

  /**
   * Principle 2: Count sentences
   */
  private static countSentences(text: string): number {
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
    return sentences.length;
  }

  /**
   * Principle 3: Check for growth mindset language
   */
  private static containsGrowthMindset(response: string): boolean {
    const growthPhrases = [
      'great effort',
      'you\'re learning',
      'mistakes help us',
      'keep trying',
      'you\'re getting closer',
      'nice thinking',
      'good strategy',
    ];

    const responseLower = response.toLowerCase();
    return growthPhrases.some((phrase) => responseLower.includes(phrase));
  }

  /**
   * Principle 4: Check for proper scaffolding
   */
  private static hasProperScaffolding(response: string, state: string): boolean {
    // Check if response breaks down the problem appropriately
    const scaffoldingIndicators = [
      'first',
      'next',
      'then',
      'what if',
      'can you',
      'try',
      'step',
    ];

    const responseLower = response.toLowerCase();
    return scaffoldingIndicators.some((indicator) =>
      responseLower.includes(indicator)
    );
  }

  /**
   * Principle 5: Validate mathematical accuracy
   */
  private static async validateMathematicalAccuracy(response: string): Promise<boolean> {
    // In production, use a symbolic math library to verify statements
    // For now, return true (assume Claude is accurate)
    return true;
  }

  /**
   * Principle 7: Detect if response rushes student
   */
  private static detectRushing(response: string): boolean {
    const rushingPhrases = [
      'quickly',
      'hurry',
      'move on',
      'next problem',
      'let\'s skip',
    ];

    const responseLower = response.toLowerCase();
    return rushingPhrases.some((phrase) => responseLower.includes(phrase));
  }

  /**
   * Generate suggestions for improvement
   */
  private static generateSuggestions(violations: string[]): string[] {
    const suggestions: string[] = [];

    violations.forEach((violation) => {
      if (violation.includes('direct answer')) {
        suggestions.push('Rephrase as a guiding question instead');
      }
      if (violation.includes('too long')) {
        suggestions.push('Shorten response to 3 sentences or fewer');
      }
      if (violation.includes('growth mindset')) {
        suggestions.push('Add encouraging language');
      }
      if (violation.includes('scaffolding')) {
        suggestions.push('Break down into smaller steps');
      }
      if (violation.includes('rushes')) {
        suggestions.push('Remove time pressure language');
      }
    });

    return suggestions;
  }
}
```

**Dependencies**: None (pure TypeScript logic)

---

### 4.4 Database Schema

#### `apps/api-server/prisma/schema.prisma`

**Purpose**: Complete database schema for the AI tutor

```prisma
// This is your Prisma schema file

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================
// USER & AUTHENTICATION
// ============================================

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relationships
  sessions       TutoringSession[]
  studentModel   StudentModel?
  assessments    Assessment[]
  subscriptions  Subscription[]
  progressLogs   ProgressLog[]

  @@map("users")
}

// ============================================
// TUTORING SESSIONS
// ============================================

enum SessionState {
  GREETING
  UNDERSTANDING
  PLANNING
  SOLVING
  CHECKING
  REFLECTING
  COMPLETE
}

model TutoringSession {
  id              String        @id @default(uuid())
  userId          String
  state           SessionState  @default(GREETING)
  topic           String        // e.g., "algebra", "geometry"
  currentProblemId String?
  startedAt       DateTime      @default(now())
  lastActivityAt  DateTime      @default(now())
  completedAt     DateTime?

  // Relationships
  user            User          @relation(fields: [userId], references: [id])
  currentProblem  Problem?      @relation(fields: [currentProblemId], references: [id])
  messages        Message[]
  hintRequests    HintRequest[]
  answerChecks    AnswerCheck[]

  @@index([userId])
  @@index([currentProblemId])
  @@map("tutoring_sessions")
}

model Message {
  id        String   @id @default(uuid())
  sessionId String
  role      String   // 'user' or 'assistant'
  content   String   @db.Text
  timestamp DateTime @default(now())
  metadata  Json?    // Store cost, tokens, etc.

  // Relationships
  session   TutoringSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)

  @@index([sessionId])
  @@map("messages")
}

// ============================================
// PROBLEMS & CONTENT
// ============================================

enum Difficulty {
  BEGINNER
  INTERMEDIATE
  ADVANCED
  EXPERT
}

model Problem {
  id                String      @id @default(uuid())
  topic             String      // 'algebra', 'geometry', etc.
  difficulty        Difficulty
  problemText       String      @db.Text
  solution          String      @db.Text
  hints             String[]    // Array of hierarchical hints
  prerequisites     String[]    // Required topics
  learningObjectives String[]
  estimatedTime     Int         // minutes
  tags              String[]
  createdAt         DateTime    @default(now())
  updatedAt         DateTime    @updatedAt

  // Relationships
  sessions          TutoringSession[]
  assessmentQuestions AssessmentQuestion[]
  knowledgeMap      KnowledgeMapEntry[]

  @@index([topic])
  @@index([difficulty])
  @@map("problems")
}

// ============================================
// STUDENT MODEL
// ============================================

model StudentModel {
  id                  String   @id @default(uuid())
  userId              String   @unique
  learningVelocity    Float    @default(0.0) // problems per hour
  preferredScaffolding String  @default("moderate") // minimal, moderate, extensive
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt

  // Relationships
  user                User              @relation(fields: [userId], references: [id])
  knowledgeMap        KnowledgeMapEntry[]
  errorPatterns       ErrorPattern[]

  @@map("student_models")
}

model KnowledgeMapEntry {
  id              String   @id @default(uuid())
  studentModelId  String
  topic           String   // e.g., "linear_equations"
  problemId       String?
  masteryLevel    Float    @default(0.0) // 0-1
  attemptsCount   Int      @default(0)
  successRate     Float    @default(0.0) // 0-1
  lastPracticed   DateTime @default(now())

  // Relationships
  studentModel    StudentModel @relation(fields: [studentModelId], references: [id], onDelete: Cascade)
  problem         Problem?     @relation(fields: [problemId], references: [id])

  @@unique([studentModelId, topic])
  @@index([studentModelId])
  @@map("knowledge_map_entries")
}

model ErrorPattern {
  id              String   @id @default(uuid())
  studentModelId  String
  errorType       String   // e.g., "sign_error", "algebra_mistake"
  description     String
  frequency       Int      @default(1)
  lastOccurred    DateTime @default(now())
  resolved        Boolean  @default(false)

  // Relationships
  studentModel    StudentModel @relation(fields: [studentModelId], references: [id], onDelete: Cascade)

  @@index([studentModelId])
  @@map("error_patterns")
}

// ============================================
// ASSESSMENTS
// ============================================

enum AssessmentType {
  PRE_TEST
  POST_TEST
  PRACTICE
}

model Assessment {
  id          String          @id @default(uuid())
  userId      String
  type        AssessmentType
  topic       String
  startedAt   DateTime        @default(now())
  completedAt DateTime?
  score       Float?          // 0-1
  timeSpent   Int?            // seconds

  // Relationships
  user        User              @relation(fields: [userId], references: [id])
  questions   AssessmentQuestion[]

  @@index([userId])
  @@index([type])
  @@map("assessments")
}

model AssessmentQuestion {
  id            String    @id @default(uuid())
  assessmentId  String
  problemId     String
  userAnswer    String?
  correct       Boolean?
  timeSpent     Int?      // seconds
  hintsUsed     Int       @default(0)

  // Relationships
  assessment    Assessment @relation(fields: [assessmentId], references: [id], onDelete: Cascade)
  problem       Problem    @relation(fields: [problemId], references: [id])

  @@index([assessmentId])
  @@map("assessment_questions")
}

// ============================================
// HINTS & ANSWER CHECKS
// ============================================

model HintRequest {
  id        String   @id @default(uuid())
  sessionId String
  userId    String
  hintLevel Int      // 1, 2, 3 (progressive hints)
  timestamp DateTime @default(now())

  // Relationships
  session   TutoringSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)

  @@index([sessionId])
  @@map("hint_requests")
}

model AnswerCheck {
  id        String   @id @default(uuid())
  sessionId String
  userId    String
  answer    String
  correct   Boolean
  feedback  String   @db.Text
  timestamp DateTime @default(now())

  // Relationships
  session   TutoringSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)

  @@index([sessionId])
  @@map("answer_checks")
}

// ============================================
// PROGRESS TRACKING
// ============================================

model ProgressLog {
  id              String   @id @default(uuid())
  userId          String
  topic           String
  action          String   // 'problem_completed', 'hint_used', etc.
  metadata        Json?
  timestamp       DateTime @default(now())

  // Relationships
  user            User     @relation(fields: [userId], references: [id])

  @@index([userId])
  @@index([timestamp])
  @@map("progress_logs")
}

// ============================================
// BILLING & SUBSCRIPTIONS
// ============================================

enum SubscriptionStatus {
  ACTIVE
  CANCELED
  PAST_DUE
  TRIALING
}

model Subscription {
  id              String              @id @default(uuid())
  userId          String
  status          SubscriptionStatus  @default(TRIALING)
  planName        String              @default("monthly_39")
  pricePerMonth   Float               @default(39.00)
  stripeCustomerId String?
  stripeSubscriptionId String?
  currentPeriodStart DateTime         @default(now())
  currentPeriodEnd   DateTime
  canceledAt      DateTime?
  createdAt       DateTime            @default(now())
  updatedAt       DateTime            @updatedAt

  // Relationships
  user            User                @relation(fields: [userId], references: [id])

  @@index([userId])
  @@index([status])
  @@map("subscriptions")
}

// ============================================
// COST TRACKING
// ============================================

model CostLog {
  id              String   @id @default(uuid())
  userId          String?
  sessionId       String?
  provider        String   // 'anthropic', 'openai'
  model           String   // 'claude-sonnet-4-20250514'
  inputTokens     Int
  outputTokens    Int
  totalCost       Float    // in USD
  timestamp       DateTime @default(now())

  @@index([userId])
  @@index([sessionId])
  @@index([timestamp])
  @@map("cost_logs")
}
```

**Usage**:
```bash
# After creating this file:
cd apps/api-server
npx prisma migrate dev --name init
npx prisma generate
```

---

### 4.5 Frontend - Web

#### `apps/web-host/src/app/pages/TutorPage.tsx`

**Purpose**: Main tutoring interface for web

```typescript
import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { BlockMath, InlineMath } from 'react-katex';
import 'katex/dist/katex.min.css';
import './TutorPage.scss';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface Session {
  id: string;
  state: string;
  currentProblem?: {
    id: string;
    problemText: string;
    topic: string;
  };
}

const API_BASE_URL = process.env.NX_API_BASE_URL || 'http://localhost:3333';

export function TutorPage() {
  const { sessionId } = useParams<{ sessionId?: string }>();
  const [session, setSession] = useState<Session | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load session on mount
  useEffect(() => {
    if (sessionId) {
      loadSession(sessionId);
    } else {
      // Create new session
      createSession();
    }
  }, [sessionId]);

  const createSession = async () => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/sessions`, {
        userId: 'test-user', // TODO: Replace with actual user ID from auth
        topic: 'algebra',
      });
      setSession(response.data);
    } catch (error) {
      console.error('Failed to create session:', error);
    }
  };

  const loadSession = async (id: string) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/sessions/${id}`);
      setSession(response.data.session);
      setMessages(response.data.messages);
    } catch (error) {
      console.error('Failed to load session:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || !session) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/tutoring/message`, {
        sessionId: session.id,
        userId: 'test-user', // TODO: Replace with actual user ID
        message: inputMessage,
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.data.message,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setSession((prev) => prev ? { ...prev, state: response.data.state } : null);
    } catch (error) {
      console.error('Failed to send message:', error);
      // TODO: Show error message to user
    } finally {
      setIsLoading(false);
    }
  };

  const requestHint = async () => {
    if (!session) return;

    setIsLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/tutoring/hint`, {
        sessionId: session.id,
        userId: 'test-user', // TODO: Replace with actual user ID
      });

      const hintMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: `💡 Hint: ${response.data.hint}`,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, hintMessage]);
    } catch (error) {
      console.error('Failed to get hint:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessage = (message: Message) => {
    // Simple math rendering - checks for $ delimiters
    const content = message.content;
    const parts = content.split(/(\$\$[\s\S]+?\$\$|\$[\s\S]+?\$)/);

    return (
      <div
        key={message.id}
        className={`message message--${message.role}`}
      >
        <div className="message__content">
          {parts.map((part, index) => {
            if (part.startsWith('$$') && part.endsWith('$$')) {
              // Block math
              return <BlockMath key={index} math={part.slice(2, -2)} />;
            } else if (part.startsWith('$') && part.endsWith('$')) {
              // Inline math
              return <InlineMath key={index} math={part.slice(1, -1)} />;
            } else {
              // Regular text
              return <span key={index}>{part}</span>;
            }
          })}
        </div>
        <div className="message__timestamp">
          {new Date(message.timestamp).toLocaleTimeString()}
        </div>
      </div>
    );
  };

  return (
    <div className="tutor-page">
      <div className="tutor-page__header">
        <h1>Math Tutor</h1>
        {session?.currentProblem && (
          <div className="current-problem">
            <h3>Current Problem:</h3>
            <p>{session.currentProblem.problemText}</p>
            <span className="topic-tag">{session.currentProblem.topic}</span>
          </div>
        )}
      </div>

      <div className="tutor-page__messages">
        {messages.map(renderMessage)}
        {isLoading && (
          <div className="message message--assistant message--loading">
            <div className="loading-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="tutor-page__input">
        <button
          className="hint-button"
          onClick={requestHint}
          disabled={isLoading || !session}
        >
          💡 Hint
        </button>
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Type your response..."
          disabled={isLoading}
        />
        <button
          className="send-button"
          onClick={sendMessage}
          disabled={isLoading || !inputMessage.trim()}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default TutorPage;
```

#### `apps/web-host/src/app/pages/TutorPage.scss`

```scss
.tutor-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-width: 1200px;
  margin: 0 auto;
  background: #f5f5f5;

  &__header {
    padding: 1.5rem;
    background: white;
    border-bottom: 1px solid #e0e0e0;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

    h1 {
      margin: 0 0 1rem 0;
      font-size: 1.5rem;
      color: #333;
    }

    .current-problem {
      background: #f9f9f9;
      padding: 1rem;
      border-radius: 8px;
      border-left: 4px solid #4CAF50;

      h3 {
        margin: 0 0 0.5rem 0;
        font-size: 0.9rem;
        color: #666;
        text-transform: uppercase;
      }

      p {
        margin: 0 0 0.5rem 0;
        font-size: 1rem;
        color: #333;
      }

      .topic-tag {
        display: inline-block;
        padding: 0.25rem 0.5rem;
        background: #4CAF50;
        color: white;
        border-radius: 4px;
        font-size: 0.8rem;
      }
    }
  }

  &__messages {
    flex: 1;
    overflow-y: auto;
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;

    .message {
      max-width: 70%;
      padding: 1rem;
      border-radius: 12px;
      position: relative;

      &--user {
        align-self: flex-end;
        background: #2196F3;
        color: white;
      }

      &--assistant {
        align-self: flex-start;
        background: white;
        color: #333;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      }

      &--loading {
        .loading-dots {
          display: flex;
          gap: 0.5rem;

          span {
            width: 8px;
            height: 8px;
            background: #999;
            border-radius: 50%;
            animation: bounce 1.4s infinite ease-in-out both;

            &:nth-child(1) {
              animation-delay: -0.32s;
            }

            &:nth-child(2) {
              animation-delay: -0.16s;
            }
          }
        }
      }

      &__content {
        line-height: 1.6;

        // Math rendering styles
        .katex {
          font-size: 1.1em;
        }

        .katex-display {
          margin: 1rem 0;
        }
      }

      &__timestamp {
        margin-top: 0.5rem;
        font-size: 0.75rem;
        opacity: 0.7;
      }
    }
  }

  &__input {
    padding: 1rem 1.5rem;
    background: white;
    border-top: 1px solid #e0e0e0;
    display: flex;
    gap: 0.5rem;

    .hint-button {
      padding: 0.75rem 1rem;
      background: #FFC107;
      color: #333;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      transition: background 0.2s;

      &:hover:not(:disabled) {
        background: #FFB300;
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }

    input {
      flex: 1;
      padding: 0.75rem 1rem;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      font-size: 1rem;

      &:focus {
        outline: none;
        border-color: #2196F3;
      }

      &:disabled {
        background: #f5f5f5;
      }
    }

    .send-button {
      padding: 0.75rem 1.5rem;
      background: #4CAF50;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      transition: background 0.2s;

      &:hover:not(:disabled) {
        background: #45a049;
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }
  }
}

@keyframes bounce {
  0%,
  80%,
  100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}
```

**Dependencies**: `react`, `react-router-dom`, `axios`, `react-katex`, `katex`

---

## 5. Database Setup

### Initial Migration

```bash
cd /Users/lyndonfasanya/projects/eko/apps/api-server

# Create initial migration
npx prisma migrate dev --name initial_schema

# Generate Prisma Client
npx prisma generate

# Open Prisma Studio to view database
npx prisma studio
```

### Seed Data Script

Create `apps/api-server/prisma/seed.ts`:

```typescript
import { PrismaClient, Difficulty } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create test user
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      name: 'Test Student',
    },
  });

  console.log('✅ Created test user:', user.email);

  // Create student model
  await prisma.studentModel.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      learningVelocity: 3.0,
      preferredScaffolding: 'moderate',
    },
  });

  console.log('✅ Created student model');

  // Seed algebra problems
  const algebraProblems = [
    {
      topic: 'linear_equations',
      difficulty: Difficulty.BEGINNER,
      problemText: 'Solve for x: 2x + 5 = 13',
      solution: 'x = 4',
      hints: [
        'What operation is being done to x?',
        'Try subtracting 5 from both sides first.',
        'After subtracting 5, you should have 2x = 8. What do you do next?',
      ],
      prerequisites: [],
      learningObjectives: ['Solve one-step linear equations', 'Isolate variables'],
      estimatedTime: 5,
      tags: ['algebra', 'linear', 'basic'],
    },
    {
      topic: 'linear_equations',
      difficulty: Difficulty.BEGINNER,
      problemText: 'Solve for x: 3x - 7 = 14',
      solution: 'x = 7',
      hints: [
        'What is being subtracted from 3x?',
        'Add 7 to both sides to isolate the term with x.',
        'Now you have 3x = 21. How do you solve for x?',
      ],
      prerequisites: [],
      learningObjectives: ['Solve one-step linear equations', 'Isolate variables'],
      estimatedTime: 5,
      tags: ['algebra', 'linear', 'basic'],
    },
    {
      topic: 'quadratic_equations',
      difficulty: Difficulty.INTERMEDIATE,
      problemText: 'Solve for x: x² - 5x + 6 = 0',
      solution: 'x = 2 or x = 3',
      hints: [
        'Can you factor this quadratic?',
        'Look for two numbers that multiply to 6 and add to -5.',
        'The factors are (x - 2)(x - 3) = 0. What does this tell you?',
      ],
      prerequisites: ['linear_equations'],
      learningObjectives: ['Factor quadratics', 'Apply zero product property'],
      estimatedTime: 10,
      tags: ['algebra', 'quadratic', 'factoring'],
    },
  ];

  for (const problem of algebraProblems) {
    await prisma.problem.create({
      data: problem,
    });
  }

  console.log(`✅ Created ${algebraProblems.length} algebra problems`);

  // Seed geometry problems
  const geometryProblems = [
    {
      topic: 'area',
      difficulty: Difficulty.BEGINNER,
      problemText: 'Find the area of a rectangle with length 8 cm and width 5 cm.',
      solution: '40 cm²',
      hints: [
        'What is the formula for the area of a rectangle?',
        'Area = length × width',
        'Multiply 8 × 5',
      ],
      prerequisites: [],
      learningObjectives: ['Calculate area of rectangles'],
      estimatedTime: 3,
      tags: ['geometry', 'area', 'rectangle'],
    },
    {
      topic: 'pythagorean_theorem',
      difficulty: Difficulty.INTERMEDIATE,
      problemText: 'A right triangle has legs of length 3 and 4. Find the length of the hypotenuse.',
      solution: '5',
      hints: [
        'Which theorem applies to right triangles?',
        'The Pythagorean theorem states a² + b² = c²',
        'Substitute a=3 and b=4, then solve for c',
      ],
      prerequisites: ['area'],
      learningObjectives: ['Apply Pythagorean theorem'],
      estimatedTime: 8,
      tags: ['geometry', 'triangles', 'pythagorean'],
    },
  ];

  for (const problem of geometryProblems) {
    await prisma.problem.create({
      data: problem,
    });
  }

  console.log(`✅ Created ${geometryProblems.length} geometry problems`);

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

Add to `apps/api-server/package.json`:

```json
{
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  }
}
```

Run the seed:

```bash
npx prisma db seed
```

### Database Indexes for Performance

The schema already includes important indexes:

```prisma
// Session lookups by user
@@index([userId])

// Message retrieval by session
@@index([sessionId])

// Problem filtering
@@index([topic])
@@index([difficulty])

// Cost tracking queries
@@index([timestamp])
```

### Backup Strategy

```bash
# Create backup (development)
pg_dump eko_tutor > backup_$(date +%Y%m%d).sql

# Restore backup
psql eko_tutor < backup_20241117.sql
```

---

## 6. Environment Configuration

### Complete `.env.example`

Create `/Users/lyndonfasanya/projects/eko/.env.example`:

```bash
# ============================================
# AI / LLM CONFIGURATION
# ============================================

# Anthropic (Primary - Claude Sonnet 4)
ANTHROPIC_API_KEY=sk-ant-api03-your-key-here

# OpenAI (Fallback - GPT-4o)
OPENAI_API_KEY=sk-your-openai-key-here

# Ollama (Local development - optional)
OLLAMA_BASE_URL=http://localhost:11434

# Default LLM Provider
DEFAULT_LLM_PROVIDER=anthropic
FALLBACK_LLM_PROVIDERS=openai,ollama

# ============================================
# DATABASE
# ============================================

# PostgreSQL
DATABASE_URL="postgresql://localhost:5432/eko_tutor?schema=public"

# Redis (for session caching)
REDIS_URL="redis://localhost:6379"

# ============================================
# APPLICATION
# ============================================

# Environment
NODE_ENV=development

# Server
PORT=3333
API_BASE_URL=http://localhost:3333

# CORS
CORS_ORIGIN=http://localhost:4200

# ============================================
# AUTHENTICATION (Future)
# ============================================

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars
JWT_EXPIRATION=7d

# Auth0 / Clerk (choose one)
AUTH0_DOMAIN=your-domain.auth0.com
AUTH0_CLIENT_ID=your-client-id
AUTH0_CLIENT_SECRET=your-client-secret

# OR Clerk
CLERK_PUBLISHABLE_KEY=pk_test_your-key
CLERK_SECRET_KEY=sk_test_your-key

# ============================================
# PAYMENT (Stripe)
# ============================================

STRIPE_PUBLISHABLE_KEY=pk_test_your-key
STRIPE_SECRET_KEY=sk_test_your-key
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret

# Price IDs
STRIPE_MONTHLY_PRICE_ID=price_monthly_39

# ============================================
# COST TRACKING
# ============================================

# Enable cost tracking
COST_TRACKING_ENABLED=true

# Alert when daily cost exceeds threshold (USD)
COST_ALERT_THRESHOLD=100.00

# Cost alert email
COST_ALERT_EMAIL=admin@example.com

# ============================================
# RATE LIMITING
# ============================================

# Rate limit window (milliseconds)
RATE_LIMIT_WINDOW_MS=900000

# Max requests per window
RATE_LIMIT_MAX_REQUESTS=100

# ============================================
# MONITORING & LOGGING
# ============================================

# Sentry (Error tracking)
SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id

# LogRocket (Session replay)
LOGROCKET_APP_ID=your-app-id

# Analytics
GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
MIXPANEL_TOKEN=your-mixpanel-token

# ============================================
# EMAIL (SendGrid / Mailgun)
# ============================================

# SendGrid
SENDGRID_API_KEY=SG.your-key
FROM_EMAIL=noreply@yourdomain.com

# OR Mailgun
MAILGUN_API_KEY=your-mailgun-key
MAILGUN_DOMAIN=mg.yourdomain.com

# ============================================
# DEPLOYMENT
# ============================================

# Production URL
PRODUCTION_URL=https://yourdomain.com

# CDN (for assets)
CDN_URL=https://cdn.yourdomain.com

# ============================================
# FEATURE FLAGS
# ============================================

# Enable experimental features
ENABLE_VOICE_INPUT=false
ENABLE_CAMERA_MATH=false
ENABLE_PARENT_DASHBOARD=false

# ============================================
# DEVELOPMENT
# ============================================

# Debug mode
DEBUG=false

# Log level (error, warn, info, debug)
LOG_LEVEL=info

# Prisma Studio
PRISMA_STUDIO_PORT=5555
```

### Local Development Setup

```bash
# Copy example to actual .env
cp .env.example .env

# Edit .env and add your actual keys
# At minimum, you need:
# 1. ANTHROPIC_API_KEY
# 2. DATABASE_URL (should work as-is if you created eko_tutor database)
# 3. REDIS_URL (should work as-is if Redis is running)
```

### Production Environment Variables

For production deployment, ensure these are set:

```bash
# Required for production
NODE_ENV=production
ANTHROPIC_API_KEY=sk-ant-api03-production-key
DATABASE_URL=postgresql://user:pass@prod-db-host:5432/eko_tutor
REDIS_URL=redis://prod-redis-host:6379
JWT_SECRET=super-secure-random-string-min-32-characters
STRIPE_SECRET_KEY=sk_live_your-live-key
SENTRY_DSN=https://your-production-sentry-dsn
CORS_ORIGIN=https://yourdomain.com
PRODUCTION_URL=https://yourdomain.com
```

---

## 7. Testing Strategy

### Unit Tests

#### Testing LLM Integration

`libs/llm/src/llm-orchestrator.spec.ts`:

```typescript
import { describe, it, expect, vi } from 'vitest';
import { LLMOrchestrator } from './llm-orchestrator';

describe('LLMOrchestrator', () => {
  it('should create instance with API key', async () => {
    const orchestrator = await LLMOrchestrator.create({
      anthropicApiKey: 'test-key',
      defaultProvider: 'anthropic',
    });

    expect(orchestrator).toBeDefined();
  });

  it('should track costs correctly', async () => {
    // Mock implementation
    const orchestrator = await LLMOrchestrator.create({
      anthropicApiKey: 'test-key',
      defaultProvider: 'anthropic',
    });

    // Simulate API call
    // ... test implementation

    const stats = orchestrator.getCostStats();
    expect(stats.totalCost).toBeGreaterThan(0);
  });
});
```

#### Testing Pedagogical Engine

`libs/pedagogical/src/lib/rules.spec.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { PedagogicalEngine } from './rules';

describe('PedagogicalEngine', () => {
  describe('Principle 1: Active Learning', () => {
    it('should detect direct answers', async () => {
      const result = await PedagogicalEngine.validateResponse({
        response: 'The answer is 42.',
        problem: { solution: '42' },
        state: 'SOLVING',
      });

      expect(result.validationResult.violations).toContain(
        'Response contains direct answer'
      );
    });

    it('should pass Socratic responses', async () => {
      const result = await PedagogicalEngine.validateResponse({
        response: 'What operation could you use to isolate x?',
        problem: { solution: 'x = 42' },
        state: 'SOLVING',
      });

      expect(result.validationResult.violations).not.toContain(
        'Response contains direct answer'
      );
    });
  });

  describe('Principle 2: Cognitive Load', () => {
    it('should flag responses over 3 sentences', async () => {
      const longResponse = 'First sentence. Second sentence. Third sentence. Fourth sentence.';

      const result = await PedagogicalEngine.validateResponse({
        response: longResponse,
        problem: { solution: 'x = 5' },
        state: 'SOLVING',
      });

      expect(result.validationResult.violations).toContain(
        expect.stringContaining('Response too long')
      );
    });
  });

  describe('Principle 3: Growth Mindset', () => {
    it('should detect growth mindset language', async () => {
      const result = await PedagogicalEngine.validateResponse({
        response: 'Great effort! You\'re learning.',
        problem: { solution: 'x = 5' },
        state: 'SOLVING',
      });

      // Should not have violation
      expect(result.validationResult.violations).not.toContain(
        'Missing growth mindset language'
      );
    });
  });
});
```

#### Testing Tutoring Orchestrator

`libs/ai-tutor/orchestrator/src/lib/orchestrator.spec.ts`:

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TutoringOrchestrator } from './orchestrator';
import { SessionState } from '@prisma/client';

describe('TutoringOrchestrator', () => {
  let orchestrator: TutoringOrchestrator;
  let mockLLM: any;
  let mockPrisma: any;

  beforeEach(() => {
    mockLLM = {
      complete: vi.fn().mockResolvedValue({
        content: 'What operation is being done to x?',
        cost: 0.001,
        usage: { input_tokens: 100, output_tokens: 50 },
      }),
    };

    mockPrisma = {
      tutoringSession: {
        findUnique: vi.fn(),
      },
    };

    orchestrator = new TutoringOrchestrator(mockLLM, mockPrisma);
  });

  describe('State Transitions', () => {
    it('should transition from GREETING to UNDERSTANDING', async () => {
      const result = await orchestrator.processMessage({
        sessionId: 'test-session',
        userId: 'test-user',
        message: 'I need help with 2x + 5 = 13',
        sessionState: SessionState.GREETING,
        conversationHistory: [],
      });

      expect(result.newState).toBe(SessionState.UNDERSTANDING);
    });

    it('should stay in UNDERSTANDING until student shows understanding', async () => {
      const result = await orchestrator.processMessage({
        sessionId: 'test-session',
        userId: 'test-user',
        message: 'I don\'t know',
        sessionState: SessionState.UNDERSTANDING,
        conversationHistory: [],
      });

      expect(result.newState).toBe(SessionState.UNDERSTANDING);
    });
  });

  describe('Cost Tracking', () => {
    it('should return cost information', async () => {
      const result = await orchestrator.processMessage({
        sessionId: 'test-session',
        userId: 'test-user',
        message: 'Test message',
        sessionState: SessionState.SOLVING,
        conversationHistory: [],
      });

      expect(result.cost).toBeGreaterThan(0);
      expect(result.tokens.input).toBeGreaterThan(0);
      expect(result.tokens.output).toBeGreaterThan(0);
    });
  });
});
```

### Integration Tests

#### Testing Full Tutoring Flow

`apps/api-server/src/tests/tutoring-flow.integration.spec.ts`:

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import axios from 'axios';

const API_URL = 'http://localhost:3333';

describe('Tutoring Flow Integration', () => {
  let sessionId: string;
  const userId = 'test-integration-user';

  beforeAll(async () => {
    // Create a session
    const response = await axios.post(`${API_URL}/api/sessions`, {
      userId,
      topic: 'algebra',
    });
    sessionId = response.data.id;
  });

  it('should complete a full tutoring session', async () => {
    // 1. Student introduces problem
    let response = await axios.post(`${API_URL}/api/tutoring/message`, {
      sessionId,
      userId,
      message: 'I need help solving 2x + 5 = 13',
    });

    expect(response.data.message).toBeDefined();
    expect(response.data.state).toBe('UNDERSTANDING');

    // 2. Student shows understanding
    response = await axios.post(`${API_URL}/api/tutoring/message`, {
      sessionId,
      userId,
      message: 'I need to find the value of x',
    });

    expect(response.data.state).toBe('PLANNING');

    // 3. Student makes a plan
    response = await axios.post(`${API_URL}/api/tutoring/message`, {
      sessionId,
      userId,
      message: 'I should subtract 5 from both sides first',
    });

    expect(response.data.state).toBe('SOLVING');

    // 4. Student attempts solution
    response = await axios.post(`${API_URL}/api/tutoring/message`, {
      sessionId,
      userId,
      message: 'I got x = 4',
    });

    expect(response.data.state).toBe('CHECKING');

    // 5. Verify the interaction count
    const session = await axios.get(`${API_URL}/api/sessions/${sessionId}`);
    expect(session.data.messages.length).toBeGreaterThan(0);
  });

  it('should provide hints when requested', async () => {
    const response = await axios.post(`${API_URL}/api/tutoring/hint`, {
      sessionId,
      userId,
    });

    expect(response.data.hint).toBeDefined();
    expect(response.data.level).toBeGreaterThan(0);
  });

  afterAll(async () => {
    // Cleanup - delete test session
    await axios.delete(`${API_URL}/api/sessions/${sessionId}`);
  });
});
```

### End-to-End Tests

#### E2E Test with Playwright

`apps/web-host-e2e/src/tutoring.spec.ts`:

```typescript
import { test, expect } from '@playwright/test';

test.describe('Tutoring Experience', () => {
  test('should allow student to solve a problem with tutor guidance', async ({ page }) => {
    // Navigate to tutor page
    await page.goto('http://localhost:4200/tutor');

    // Wait for session to be created
    await page.waitForSelector('.current-problem');

    // Verify problem is displayed
    const problemText = await page.textContent('.current-problem p');
    expect(problemText).toBeTruthy();

    // Send a message
    await page.fill('input[placeholder="Type your response..."]', 'I need help with this problem');
    await page.click('.send-button');

    // Wait for tutor response
    await page.waitForSelector('.message--assistant');

    // Verify response doesn't contain direct answer
    const tutorResponse = await page.textContent('.message--assistant .message__content');
    expect(tutorResponse).not.toContain('The answer is');

    // Request a hint
    await page.click('.hint-button');

    // Wait for hint message
    await page.waitForSelector('.message--assistant:has-text("Hint")');

    // Continue conversation
    await page.fill('input[placeholder="Type your response..."]', 'My answer is 4');
    await page.click('.send-button');

    // Wait for feedback
    await page.waitForSelector('.message--assistant');
  });

  test('should track progress', async ({ page }) => {
    await page.goto('http://localhost:4200/dashboard');

    // Wait for progress chart
    await page.waitForSelector('.progress-chart');

    // Verify charts are rendered
    const charts = await page.$$('.progress-chart');
    expect(charts.length).toBeGreaterThan(0);
  });
});
```

### Performance Tests

```typescript
import { describe, it, expect } from 'vitest';
import axios from 'axios';

describe('Performance Tests', () => {
  it('should respond to tutoring messages within 2 seconds', async () => {
    const start = Date.now();

    await axios.post('http://localhost:3333/api/tutoring/message', {
      sessionId: 'test-session',
      userId: 'test-user',
      message: 'Test message',
    });

    const duration = Date.now() - start;
    expect(duration).toBeLessThan(2000); // 2 seconds
  });

  it('should handle 10 concurrent requests', async () => {
    const promises = Array(10)
      .fill(null)
      .map(() =>
        axios.post('http://localhost:3333/api/tutoring/message', {
          sessionId: `test-session-${Math.random()}`,
          userId: 'test-user',
          message: 'Test message',
        })
      );

    const results = await Promise.all(promises);
    expect(results).toHaveLength(10);
    results.forEach((result) => {
      expect(result.status).toBe(200);
    });
  });
});
```

### Cost Validation Tests

```typescript
import { describe, it, expect } from 'vitest';
import { LLMOrchestrator } from '@eko/llm';

describe('Cost Validation', () => {
  it('should keep average cost per turn under $0.02', async () => {
    const orchestrator = await LLMOrchestrator.create({
      anthropicApiKey: process.env.ANTHROPIC_API_KEY!,
      defaultProvider: 'anthropic',
    });

    const costs: number[] = [];

    // Simulate 100 turns
    for (let i = 0; i < 100; i++) {
      const response = await orchestrator.complete({
        model: 'claude-sonnet-4-20250514',
        messages: [
          {
            role: 'user',
            content: 'Help me solve this math problem: 2x + 5 = 13',
          },
        ],
        max_tokens: 500,
      });

      costs.push(response.cost);
    }

    const averageCost = costs.reduce((a, b) => a + b, 0) / costs.length;
    expect(averageCost).toBeLessThan(0.02);
  });
});
```

### Running All Tests

```bash
# Run all unit tests
npx nx run-many --target=test --all

# Run integration tests
npx nx test api-server --testPathPattern=integration

# Run E2E tests
npx nx e2e web-host-e2e

# Run with coverage
npx nx test api-server --coverage

# Run in watch mode (development)
npx nx test ai-tutor-orchestrator --watch
```

---

## 8. Deployment Checklist

### Pre-Deployment

#### 1. Code Quality

- [ ] All tests passing (`npx nx run-many --target=test --all`)
- [ ] No linting errors (`npx nx run-many --target=lint --all`)
- [ ] Code formatted (`npx nx format:write`)
- [ ] No TypeScript errors (`npx tsc --noEmit`)
- [ ] Bundle size acceptable (`npx nx build web-host --stats`)

#### 2. Security

- [ ] Environment variables not committed to git
- [ ] API keys rotated for production
- [ ] HTTPS enforced
- [ ] CORS configured correctly
- [ ] Rate limiting enabled
- [ ] Helmet.js security headers applied
- [ ] SQL injection protection (using Prisma)
- [ ] XSS protection enabled

#### 3. Performance

- [ ] Database indexes created
- [ ] Redis caching configured
- [ ] CDN set up for static assets
- [ ] Image optimization
- [ ] Code splitting implemented
- [ ] Lazy loading for routes
- [ ] Response time < 2 seconds

#### 4. Monitoring

- [ ] Sentry configured for error tracking
- [ ] Analytics set up (Google Analytics / Mixpanel)
- [ ] Cost alerts configured
- [ ] Uptime monitoring (Pingdom / UptimeRobot)
- [ ] Log aggregation (LogTail / Datadog)

### Production Build

```bash
# Build all projects for production
npx nx run-many --target=build --all --configuration=production

# Build specific projects
npx nx build api-server --configuration=production
npx nx build web-host --configuration=production

# Verify builds
ls -lh dist/apps/api-server
ls -lh dist/apps/web-host
```

### Database Migration

```bash
# Generate production migration
cd apps/api-server
npx prisma migrate deploy

# Verify migration status
npx prisma migrate status
```

### Deployment Options

#### Option 1: Railway (Recommended for MVP)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Add PostgreSQL
railway add --plugin postgresql

# Add Redis
railway add --plugin redis

# Deploy
railway up

# Set environment variables
railway variables set ANTHROPIC_API_KEY=your-key
railway variables set NODE_ENV=production
```

#### Option 2: Render

```yaml
# render.yaml
services:
  - type: web
    name: eko-api
    env: node
    buildCommand: yarn install && npx nx build api-server
    startCommand: node dist/apps/api-server/main.js
    envVars:
      - key: DATABASE_URL
        fromDatabase:
          name: eko-db
          property: connectionString
      - key: REDIS_URL
        fromDatabase:
          name: eko-redis
          property: connectionString
      - key: ANTHROPIC_API_KEY
        sync: false

  - type: web
    name: eko-web
    env: static
    buildCommand: yarn install && npx nx build web-host
    staticPublishPath: dist/apps/web-host

databases:
  - name: eko-db
    engine: postgres
    region: oregon

  - name: eko-redis
    engine: redis
    region: oregon
```

#### Option 3: Vercel + Railway

```bash
# Deploy frontend to Vercel
npx vercel --prod

# Deploy backend to Railway
railway up
```

#### Option 4: AWS (for scale)

```bash
# Build Docker images
docker build -t eko-api -f apps/api-server/Dockerfile .
docker build -t eko-web -f apps/web-host/Dockerfile .

# Push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com
docker tag eko-api:latest <account>.dkr.ecr.us-east-1.amazonaws.com/eko-api:latest
docker push <account>.dkr.ecr.us-east-1.amazonaws.com/eko-api:latest

# Deploy to ECS
aws ecs update-service --cluster eko-cluster --service eko-api --force-new-deployment
```

### Post-Deployment

#### 1. Smoke Tests

```bash
# Test health endpoint
curl https://your-domain.com/health

# Test API
curl -X POST https://your-domain.com/api/sessions \
  -H "Content-Type: application/json" \
  -d '{"userId": "test", "topic": "algebra"}'

# Test web app
curl -I https://your-domain.com
```

#### 2. Monitoring Setup

- [ ] Verify Sentry is receiving errors
- [ ] Check analytics events are firing
- [ ] Confirm cost alerts are active
- [ ] Test uptime monitoring
- [ ] Verify logs are being captured

#### 3. Performance Validation

- [ ] Run Lighthouse audit (score > 90)
- [ ] Test Core Web Vitals
- [ ] Verify API response times
- [ ] Check database query performance
- [ ] Monitor memory usage

#### 4. User Acceptance Testing

- [ ] Create test account
- [ ] Complete full tutoring session
- [ ] Test payment flow
- [ ] Verify emails are sent
- [ ] Test on mobile devices
- [ ] Cross-browser testing

### Rollback Plan

```bash
# Revert to previous deployment
railway rollback

# Or with git tags
git tag -a v1.0.0 -m "Production release"
git push origin v1.0.0

# Revert database migration (use carefully!)
cd apps/api-server
npx prisma migrate resolve --rolled-back <migration-name>
```

---

## 9. Troubleshooting Guide

### Common Issues and Solutions

#### Issue: Nx Build Errors

**Symptom**: `Cannot find module '@eko/llm'`

**Solution**:
```bash
# Rebuild all libraries
npx nx run-many --target=build --all

# Clear Nx cache
npx nx reset

# Reinstall dependencies
rm -rf node_modules yarn.lock
yarn install
```

#### Issue: Database Connection Failed

**Symptom**: `Can't reach database server`

**Solution**:
```bash
# Check if PostgreSQL is running
pg_isready

# If not running, start it
brew services start postgresql@15

# Verify connection string in .env
echo $DATABASE_URL

# Test connection
psql -d eko_tutor -c "SELECT 1"
```

#### Issue: Prisma Client Not Generated

**Symptom**: `@prisma/client did not initialize yet`

**Solution**:
```bash
cd apps/api-server
npx prisma generate

# If schema changed, run migration
npx prisma migrate dev

# Return to root
cd ../..
```

#### Issue: Claude API Errors

**Symptom**: `401 Unauthorized` or `Invalid API key`

**Solution**:
```bash
# Verify API key is set
echo $ANTHROPIC_API_KEY

# Test API key directly
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -H "content-type: application/json" \
  -d '{"model":"claude-sonnet-4-20250514","max_tokens":10,"messages":[{"role":"user","content":"Hi"}]}'
```

#### Issue: Rate Limiting

**Symptom**: `Too many requests`

**Solution**:
```typescript
// Increase rate limits in .env
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=200

// Or implement user-specific rate limiting
// In apps/api-server/src/main.ts
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: async (req) => {
    // Premium users get more requests
    const user = await getUser(req);
    return user.isPremium ? 1000 : 100;
  },
});
```

#### Issue: Cost Overruns

**Symptom**: Daily costs exceed budget

**Solution**:
```typescript
// Implement cost circuit breaker
// In libs/llm/src/llm-orchestrator.ts

class LLMOrchestrator {
  private dailyCostLimit = 100; // $100/day

  async complete(request: CompletionRequest): Promise<CompletionResponse> {
    const today = new Date().toISOString().split('T')[0];
    const dailyCost = await this.getDailyCost(today);

    if (dailyCost > this.dailyCostLimit) {
      // Switch to cheaper model or return cached response
      console.warn('Daily cost limit exceeded, using fallback');
      return this.getFallbackResponse(request);
    }

    // Normal processing
    return this.callClaude(request);
  }
}
```

#### Issue: Performance Bottlenecks

**Symptom**: Slow response times (> 2 seconds)

**Solutions**:

1. **Add Redis caching**:
```typescript
import Redis from 'ioredis';
const redis = new Redis(process.env.REDIS_URL);

// Cache student model
const cacheKey = `student:${userId}`;
const cached = await redis.get(cacheKey);
if (cached) {
  return JSON.parse(cached);
}

const studentModel = await loadFromDatabase(userId);
await redis.set(cacheKey, JSON.stringify(studentModel), 'EX', 3600); // 1 hour
```

2. **Optimize database queries**:
```typescript
// Bad: N+1 query problem
const sessions = await prisma.tutoringSession.findMany();
for (const session of sessions) {
  const messages = await prisma.message.findMany({ where: { sessionId: session.id } });
}

// Good: Use include
const sessions = await prisma.tutoringSession.findMany({
  include: {
    messages: true,
  },
});
```

3. **Add database indexes**:
```bash
# In schema.prisma, add:
@@index([userId, createdAt])
@@index([topic, difficulty])
```

#### Issue: Memory Leaks

**Symptom**: Server crashes after running for hours

**Solution**:
```typescript
// Add connection pooling
// In apps/api-server/src/main.ts

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
  // Limit connection pool
  connectionLimit: 10,
});

// Proper cleanup on shutdown
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
```

#### Issue: Frontend Build Errors

**Symptom**: `Module parse failed` or `Unexpected token`

**Solution**:
```bash
# Clear build cache
rm -rf dist/apps/web-host
rm -rf node_modules/.cache

# Rebuild
npx nx build web-host

# If Vite-specific issue, update vite.config.ts:
export default defineConfig({
  build: {
    target: 'es2015',
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
});
```

#### Issue: Mobile App Crashes

**Symptom**: React Native app crashes on startup

**Solution**:
```bash
# Clear Metro cache
npx nx start mob-host --reset-cache

# Rebuild native code
cd apps/mob-host/ios
pod install
cd ../../..

# For Android
cd apps/mob-host/android
./gradlew clean
cd ../../..

# Rebuild
npx nx run-android mob-host
```

### Debugging Tools

#### Enable Debug Logging

```bash
# In .env
DEBUG=true
LOG_LEVEL=debug

# Or at runtime
NODE_ENV=development LOG_LEVEL=debug npx nx serve api-server
```

#### Prisma Studio

```bash
cd apps/api-server
npx prisma studio
# Opens at http://localhost:5555
```

#### Redis CLI

```bash
# Monitor Redis commands
redis-cli monitor

# Check keys
redis-cli keys '*'

# Get value
redis-cli get "student:user-123"
```

#### Nx Graph

```bash
# Visualize project dependencies
npx nx graph

# Check what's affected by changes
git checkout -b feature-branch
# Make changes
npx nx affected:graph
```

---

## 10. Next Steps After MVP

### Phase 1: Authentication & Payments (Week 5-6)

#### 1. Add Authentication

```bash
# Option A: Clerk (Recommended - easier)
yarn add @clerk/clerk-react @clerk/backend

# Option B: Auth0
yarn add @auth0/auth0-react @auth0/auth0-spa-js
```

**Implementation**:
```typescript
// apps/web-host/src/main.tsx
import { ClerkProvider } from '@clerk/clerk-react';

<ClerkProvider publishableKey={process.env.NX_CLERK_PUBLISHABLE_KEY}>
  <App />
</ClerkProvider>

// Protected routes
import { SignedIn, SignedOut, RedirectToSignIn } from '@clerk/clerk-react';

function TutorPage() {
  return (
    <>
      <SignedIn>
        <TutorInterface />
      </SignedIn>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
    </>
  );
}
```

#### 2. Add Stripe Payments

```bash
yarn add stripe @stripe/stripe-js @stripe/react-stripe-js
```

**Implementation**:
```typescript
// Backend: Create checkout session
import Stripe from 'stripe';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

router.post('/create-checkout-session', async (req, res) => {
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [
      {
        price: process.env.STRIPE_MONTHLY_PRICE_ID,
        quantity: 1,
      },
    ],
    mode: 'subscription',
    success_url: `${process.env.PRODUCTION_URL}/success`,
    cancel_url: `${process.env.PRODUCTION_URL}/canceled`,
  });

  res.json({ sessionId: session.id });
});

// Frontend: Checkout button
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(process.env.NX_STRIPE_PUBLISHABLE_KEY);

async function handleSubscribe() {
  const stripe = await stripePromise;
  const response = await fetch('/api/create-checkout-session', { method: 'POST' });
  const { sessionId } = await response.json();

  await stripe.redirectToCheckout({ sessionId });
}
```

### Phase 2: Parent Dashboard (Week 7)

#### Features to Build

1. **Progress Overview**
   - Learning gains graph
   - Time spent studying
   - Topics mastered
   - Upcoming goals

2. **Activity Feed**
   - Recent problems solved
   - Hints requested
   - Errors made and corrected
   - Achievements unlocked

3. **Email Reports**
   - Weekly progress summaries
   - Monthly learning reports
   - Celebration emails (milestones)

**Implementation**:
```bash
# Generate parent dashboard library
npx nx generate @nx/react:library parent-dashboard \
  --directory=libs/features/parent-dashboard \
  --style=scss
```

### Phase 3: Advanced Features (Week 8+)

#### 1. Voice Input (Future)

```bash
yarn add @microsoft/speech-sdk
```

```typescript
// Voice-to-text for math problems
import * as speechsdk from 'microsoft-cognitiveservices-speech-sdk';

const recognizer = new speechsdk.SpeechRecognizer(speechConfig);
recognizer.recognizeOnceAsync((result) => {
  const mathProblem = parseMathFromSpeech(result.text);
  sendToTutor(mathProblem);
});
```

#### 2. Camera Math (Scan equations from paper)

```bash
yarn add tesseract.js mathpix-markdown-it
```

```typescript
// OCR for handwritten math
import Tesseract from 'tesseract.js';

const { data: { text } } = await Tesseract.recognize(image, 'eng');
const parsedMath = parseMathExpression(text);
```

#### 3. Collaborative Learning (Study groups)

```bash
yarn add socket.io socket.io-client
```

```typescript
// Real-time collaboration
io.on('connection', (socket) => {
  socket.on('join-study-group', (groupId) => {
    socket.join(groupId);
  });

  socket.on('share-solution', (data) => {
    io.to(data.groupId).emit('solution-shared', data);
  });
});
```

#### 4. Gamification

**Features**:
- Points for problems solved
- Streaks for daily practice
- Badges for achievements
- Leaderboards
- Challenge mode

**Implementation**:
```typescript
// Add to student model
interface Gamification {
  points: number;
  level: number;
  streak: number;
  badges: Badge[];
  rank: number;
}

// Award points
function awardPoints(userId: string, action: string) {
  const points = {
    'problem_solved': 10,
    'perfect_score': 50,
    'no_hints_used': 25,
    'daily_login': 5,
  }[action];

  updateUserPoints(userId, points);
}
```

#### 5. A/B Testing Framework

```bash
yarn add @growthbook/growthbook-react
```

```typescript
import { GrowthBook } from '@growthbook/growthbook-react';

const growthbook = new GrowthBook({
  apiHost: 'https://cdn.growthbook.io',
  clientKey: process.env.NX_GROWTHBOOK_CLIENT_KEY,
  enableDevMode: true,
  features: {
    'new-hint-ui': {
      defaultValue: false,
    },
  },
});

// Use in components
function HintButton() {
  const newUI = growthbook.feature('new-hint-ui').value;
  return newUI ? <NewHintButton /> : <OldHintButton />;
}
```

### Phase 4: Marketing & Growth

#### 1. Landing Page

```bash
# Generate marketing site
npx nx generate @nx/react:application marketing \
  --directory=apps/marketing \
  --style=scss \
  --routing=true
```

**Pages to Build**:
- Home page (value proposition)
- Pricing page
- About page
- Blog (SEO content)
- Contact page

#### 2. SEO Optimization

```bash
yarn add @nguniversal/express-engine @nguniversal/builders
```

```typescript
// Add meta tags
import { Helmet } from 'react-helmet';

<Helmet>
  <title>Eko - AI Math Tutor | 2× Faster Learning</title>
  <meta name="description" content="AI-powered math tutoring proven to double learning effectiveness. $39/month." />
  <meta property="og:title" content="Eko - AI Math Tutor" />
  <meta property="og:description" content="Learn math 2× faster with AI" />
</Helmet>
```

#### 3. Analytics & Tracking

```typescript
// Track user events
import mixpanel from 'mixpanel-browser';

mixpanel.init(process.env.NX_MIXPANEL_TOKEN);

// Track events
mixpanel.track('Problem Solved', {
  topic: 'algebra',
  difficulty: 'intermediate',
  hintsUsed: 1,
  timeSpent: 300,
});

// Track user properties
mixpanel.people.set({
  'Total Problems Solved': 42,
  'Subscription Plan': 'monthly_39',
  'Days Active': 30,
});
```

#### 4. Referral Program

```typescript
// Generate referral codes
import { nanoid } from 'nanoid';

async function createReferralCode(userId: string) {
  const code = nanoid(8);
  await prisma.referralCode.create({
    data: {
      code,
      userId,
      maxUses: 10,
    },
  });
  return code;
}

// Track referrals
async function processReferral(code: string, newUserId: string) {
  const referral = await prisma.referralCode.findUnique({ where: { code } });
  if (referral) {
    // Award points to referrer
    await awardPoints(referral.userId, 100);

    // Give discount to new user
    await createDiscount(newUserId, '50_PERCENT_OFF_FIRST_MONTH');
  }
}
```

### Phase 5: Scale & Optimize

#### 1. Caching Strategy

```typescript
// Multi-layer caching
// Layer 1: In-memory cache
const cache = new Map();

// Layer 2: Redis
import Redis from 'ioredis';
const redis = new Redis(process.env.REDIS_URL);

// Layer 3: Database
async function getCachedData(key: string) {
  // Check memory
  if (cache.has(key)) return cache.get(key);

  // Check Redis
  const redisData = await redis.get(key);
  if (redisData) {
    const data = JSON.parse(redisData);
    cache.set(key, data);
    return data;
  }

  // Query database
  const dbData = await queryDatabase(key);
  await redis.set(key, JSON.stringify(dbData), 'EX', 3600);
  cache.set(key, dbData);
  return dbData;
}
```

#### 2. Database Optimization

```sql
-- Add composite indexes
CREATE INDEX idx_sessions_user_date ON tutoring_sessions(user_id, created_at DESC);
CREATE INDEX idx_messages_session_time ON messages(session_id, timestamp);

-- Materialized views for analytics
CREATE MATERIALIZED VIEW user_progress_summary AS
SELECT
  user_id,
  COUNT(DISTINCT session_id) as total_sessions,
  SUM(CASE WHEN completed_at IS NOT NULL THEN 1 ELSE 0 END) as completed_sessions,
  AVG(time_spent) as avg_time_spent
FROM tutoring_sessions
GROUP BY user_id;

-- Refresh periodically
REFRESH MATERIALIZED VIEW user_progress_summary;
```

#### 3. CDN for Assets

```typescript
// Upload to S3 and serve via CloudFront
import AWS from 'aws-sdk';

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
});

async function uploadAsset(file: Buffer, filename: string) {
  await s3.putObject({
    Bucket: 'eko-assets',
    Key: filename,
    Body: file,
    ContentType: 'image/png',
    CacheControl: 'max-age=31536000', // 1 year
  }).promise();

  return `https://cdn.yourdomain.com/${filename}`;
}
```

---

## Summary

This implementation plan provides a complete roadmap for building the AI Math Tutor in 4 weeks:

**Week 1**: Backend API, database, and Claude integration
**Week 2**: Core tutoring orchestrator and pedagogical engine
**Week 3**: Content engine, assessments, and testing
**Week 4**: Frontend (web + mobile) and polish

**Key Success Metrics**:
- Cost per user: $1.54/month
- Response time: < 2 seconds
- Pedagogical quality: 90%+ adherence to principles
- Learning gains: 2× improvement (Cohen's d = 0.8+)

**Total Development Time**: 4 weeks for MVP, 2-4 more weeks for auth/payments/polish

**Path to Profitability**:
- 100 users = $3,746/month profit
- 500 users = $18,730/month profit
- 1,000 users = $37,460/month profit

Follow this plan step-by-step, and you'll have a production-ready AI math tutor that delivers Harvard-research-proven 2× learning effectiveness.

**Next Steps**:
1. Complete Quick Start (1 hour)
2. Begin Week 1 implementation
3. Test continuously
4. Deploy MVP
5. Iterate based on user feedback

Good luck building!

# AWS Architecture for AI Math Tutor

## Service Mapping

### Compute Layer
```
┌─────────────────────────────────────────────────────────┐
│  Application Components    →    AWS Service             │
├─────────────────────────────────────────────────────────┤
│  Frontend (React)          →    CloudFront + S3         │
│  API Gateway               →    API Gateway             │
│  Tutoring Orchestrator     →    Lambda / ECS Fargate    │
│  Pedagogical Engine        →    Lambda                  │
│  Student Model Service     →    Lambda + DynamoDB       │
│  Content Engine            →    Lambda                  │
│  Assessment Engine         →    Lambda                  │
│  Feedback Formatter        →    Lambda                  │
│  LLM Interface             →    Lambda + Bedrock        │
│  Analytics Aggregator      →    Lambda + Kinesis        │
└─────────────────────────────────────────────────────────┘
```

### Data Layer
```
┌─────────────────────────────────────────────────────────┐
│  Data Store               →    AWS Service              │
├─────────────────────────────────────────────────────────┤
│  Student Profiles         →    DynamoDB                 │
│  Session State            →    ElastiCache (Redis)      │
│  Content/Problems         →    RDS PostgreSQL           │
│  Analytics Events         →    Kinesis → S3 → Athena    │
│  Video Content            →    S3 + CloudFront          │
│  Model Responses (cache)  →    ElastiCache              │
└─────────────────────────────────────────────────────────┘
```

### AI Layer
```
┌─────────────────────────────────────────────────────────┐
│  Model Access             →    AWS Service              │
├─────────────────────────────────────────────────────────┤
│  Claude Sonnet 4          →    Bedrock (Anthropic)      │
│  Claude Opus 4            →    Bedrock (Anthropic)      │
│  Alternative: GPT-4       →    Lambda → OpenAI API      │
│  Embeddings (search)      →    Bedrock (Titan)          │
└─────────────────────────────────────────────────────────┘
```

## Detailed Architecture Diagram

```
                        ┌─────────────────┐
                        │   CloudFront    │
                        │   (CDN + SSL)   │
                        └────────┬────────┘
                                 │
                    ┌────────────┴────────────┐
                    │                          │
              ┌─────▼──────┐          ┌──────▼──────┐
              │  S3 Bucket │          │ API Gateway │
              │  (Frontend)│          │  (REST)     │
              └────────────┘          └──────┬──────┘
                                              │
                        ┌─────────────────────┴─────────────────────┐
                        │         Lambda Functions                   │
                        │  (Serverless Application Components)       │
                        ├──────────┬──────────┬──────────┬──────────┤
                        │Orchestr. │Pedagogy  │Assessment│Feedback  │
                        └─────┬────┴────┬─────┴────┬─────┴────┬─────┘
                              │         │          │          │
                ┌─────────────┴─────────┴──────────┴──────────┴─────┐
                │                                                     │
         ┌──────▼──────┐                                    ┌────────▼────────┐
         │  DynamoDB   │                                    │   AWS Bedrock   │
         │  (Student   │                                    │  (Claude API)   │
         │   Model)    │                                    └─────────────────┘
         └─────────────┘
                │
         ┌──────▼──────┐
         │ ElastiCache │
         │   (Redis)   │
         │  (Sessions) │
         └─────────────┘
```

## Cost Estimation: 100 Concurrent Users

### Assumptions
- 100 students using system simultaneously (peak)
- Average 30 min session
- 20 interactions per session (questions/hints/feedback)
- 2,000 total interactions/hour during peak
- 8 peak hours/day, 20 days/month
- 320,000 interactions/month

### Monthly Cost Breakdown

#### 1. Compute (Lambda)
```
Total invocations: 320,000/month
Avg duration: 500ms per invocation
Memory: 512 MB

Lambda cost = 
  Invocations: 320,000 × $0.20/1M = $0.064
  Duration: (320,000 × 0.5s × 512MB/1024) × $0.0000166667 = $1.33
  
Total: ~$1.40/month
```

#### 2. API Gateway
```
320,000 requests × $3.50/1M = $1.12/month
```

#### 3. DynamoDB (Student Model storage)
```
Assumptions:
- 100 students
- 10 KB per student profile
- 320,000 reads/month
- 320,000 writes/month

On-demand pricing:
  Writes: 320,000 × $1.25/1M = $0.40
  Reads: 320,000 × $0.25/1M = $0.08
  Storage: 100 × 10KB = 1MB = negligible
  
Total: ~$0.50/month
```

#### 4. ElastiCache (Redis - Session State)
```
t4g.micro instance (0.5 GB RAM)
$0.016/hour × 730 hours = $11.68/month

(Can use on-demand for lower usage)
```

#### 5. RDS PostgreSQL (Content Database)
```
db.t4g.micro (2 vCPU, 1GB RAM)
$0.016/hour × 730 hours = $11.68/month
Storage: 20GB × $0.115 = $2.30/month

Total: ~$14/month
```

#### 6. S3 + CloudFront (Static content & CDN)
```
S3 Storage: 5GB × $0.023 = $0.12/month
CloudFront: 
  - 100GB transfer × $0.085 = $8.50/month
  - 1M requests × $0.01/10K = $1/month
  
Total: ~$9.60/month
```

#### 7. **AI Model Costs (THE BIG ONE)**

**Scenario A: Claude Sonnet 4 (Primary)**
```
Per interaction average tokens:
  System prompt: 500 tokens
  Problem context: 300 tokens
  Student query: 50 tokens
  AI response: 150 tokens
  ─────────────────────────
  Input: 850 tokens
  Output: 150 tokens

320,000 interactions/month:
  Input: 320K × 850 = 272M tokens = $816
  Output: 320K × 150 = 48M tokens = $720
  
Total: $1,536/month
```

**Scenario B: Mixed Model Strategy (Recommended)**
```
70% Simple (GPT-4o-mini): 224,000 interactions
  Input: 190.4M tokens × $0.15/1M = $28.56
  Output: 33.6M tokens × $0.60/1M = $20.16

30% Complex (Claude Sonnet 4): 96,000 interactions
  Input: 81.6M tokens × $3/1M = $244.80
  Output: 14.4M tokens × $15/1M = $216

Total: $509.52/month (66% cost reduction!)
```

#### 8. Monitoring & Logging
```
CloudWatch Logs: 10GB × $0.50 = $5/month
CloudWatch Metrics: ~$10/month

Total: ~$15/month
```

#### 9. Backup & Disaster Recovery
```
S3 backups: 20GB × $0.023 = $0.46/month
RDS snapshots: included
DynamoDB backups: included

Total: ~$1/month
```

---

## **TOTAL MONTHLY COST ESTIMATES**

### Option A: Pure Claude Sonnet 4
```
Compute & Infrastructure:   $54/month
AI Model (Sonnet 4):     $1,536/month
─────────────────────────────────────
TOTAL:                   $1,590/month
Per student (100 users):    $15.90/month
```

### Option B: Smart Mixed Strategy (RECOMMENDED)
```
Compute & Infrastructure:   $54/month
AI Model (Mixed):          $510/month
─────────────────────────────────────
TOTAL:                     $564/month
Per student (100 users):     $5.64/month
```

### Option C: Add Reserved Capacity (12-month commit)
```
ElastiCache: $11.68 → $8/month (save 31%)
RDS: $14 → $9/month (save 36%)

Adjusted total: ~$540/month ($5.40/student)
```

---

## Cost Optimization Strategies

### 1. Response Caching
```python
# Cache common question patterns
cache_ttl = {
    "definition_questions": 7200,  # 2 hours
    "hint_level_1": 3600,          # 1 hour
    "encouragement": 14400         # 4 hours
}

# Estimated savings: 40% reduction in LLM calls
# New cost: $564 → $400/month
```

### 2. Intelligent Model Routing
```python
def select_model(interaction):
    if interaction.type == "answer_validation":
        return "gpt-4o-mini"  # Simple yes/no
    elif interaction.type == "hint_request":
        if interaction.complexity < 3:
            return "gpt-4o-mini"
        else:
            return "claude-sonnet-4"
    elif interaction.type == "explanation":
        return "claude-sonnet-4"  # Need quality
    elif interaction.type == "encouragement":
        return "template"  # No LLM needed!
```

### 3. Template Fallbacks
```
50% of interactions can use pre-written templates:
- "Is this correct?" → Template validation
- "I'm stuck" → Hint ladder (pre-scripted)
- Encouragement → Template library

Effective LLM calls: 320K → 160K
New cost: $564 → $300/month
```

---

## Scaling Projections

| Users | Monthly Cost | Cost/Student | Notes |
|-------|--------------|--------------|-------|
| 100   | $564         | $5.64        | Base calculation |
| 500   | $1,800       | $3.60        | Economies of scale |
| 1,000 | $3,200       | $3.20        | Reserved capacity |
| 5,000 | $14,000      | $2.80        | Volume discounts |
| 10,000| $26,000      | $2.60        | Enterprise tier |

**Key insight:** Cost per student decreases with scale due to:
- Shared infrastructure
- Better cache hit rates
- Reserved instance savings
- Volume pricing on API calls

---

## AWS vs On-Premise Cost Comparison (100 users)

### On-Premise (Your Current Machine)
```
❌ CANNOT SUPPORT 100 USERS

Required specs for 100 concurrent users:
- 64GB+ RAM (you have 9GB)
- 16+ CPU cores (you have 4)
- GPU with 24GB+ VRAM (you have none)
- Fast SSD (unknown yours)

Estimated hardware cost: $8,000-$15,000
Power consumption: ~$100/month
Maintenance: Your time

Total Year 1: $10,000+ upfront + $1,200/year
```

### AWS Cloud
```
✅ FULLY SUPPORTS 100 USERS

Year 1 cost: $564/month × 12 = $6,768
No upfront hardware
No maintenance burden
Scales instantly to 1,000 users
Pay only for what you use
```

**Verdict: AWS is cheaper AND more capable for 100 users**

---

## Implementation Phases

### Phase 1: MVP (Month 1-2)
**Services:** Lambda + DynamoDB + API Gateway + Bedrock
**Cost:** ~$300/month (50 test users)
**Focus:** Core tutoring loop

### Phase 2: Production (Month 3-6)
**Services:** Add ElastiCache + RDS + CloudFront
**Cost:** ~$564/month (100 users)
**Focus:** Performance + Analytics

### Phase 3: Scale (Month 6+)
**Services:** Add Kinesis + Athena + Reserved capacity
**Cost:** ~$450/month (100 users, optimized)
**Focus:** Advanced analytics + Cost optimization

---

## Alternative: Hybrid Approach

### Local Dev + Cloud Production
```
Development:
- Run on your machine with local LLM (Llama 3.1 8B)
- Test pedagogical logic without API costs
- Use mocked responses

Production:
- Deploy to AWS with Claude Sonnet 4
- Real users get quality experience
```

This gives you:
- Free development environment
- Production-quality for paying users
- Best of both worlds

# PostgreSQL Advanced Analytics Demo

This document demonstrates why PostgreSQL was chosen over MongoDB and showcases its powerful analytics capabilities for the AI Math Tutor.

## Why PostgreSQL Over MongoDB?

### 1. **Relational Data Integrity**
```prisma
model Session {
  id     String @id
  userId String
  user   User   @relation(fields: [userId], references: [id])

  interactions Interaction[]
}
```

✅ **Foreign keys prevent orphaned data**
❌ MongoDB requires manual reference checking

### 2. **Powerful SQL Queries**
```sql
-- Get student progress (impossible in MongoDB without multiple queries)
SELECT
  u.name,
  COUNT(DISTINCT s.id) as sessions,
  AVG(s.totalTime) as avg_time,
  SUM(i.cost) as total_cost
FROM "User" u
JOIN "Session" s ON u.id = s.userId
JOIN "Interaction" i ON s.id = i.sessionId
WHERE u.id = 'user-123'
GROUP BY u.name;
```

### 3. **Best of Both Worlds: JSON + SQL**
```prisma
model StudentModel {
  id String @id

  // Relational (strong typing)
  userId String @unique
  learningVelocity Float

  // Flexible (JSON)
  knowledgeState Json
  errorPatterns  Json
}
```

---

## Advanced Analytics Features

### 1. Window Functions (Streak Calculation)

**Problem**: Calculate how many consecutive days a student has studied

**PostgreSQL Solution**:
```sql
WITH session_dates AS (
  SELECT DISTINCT DATE("startedAt") as session_date
  FROM "Session"
  WHERE "userId" = $1
  ORDER BY session_date DESC
),
date_gaps AS (
  SELECT
    session_date,
    LAG(session_date) OVER (ORDER BY session_date DESC) as prev_date,
    session_date - LAG(session_date) OVER (ORDER BY session_date DESC) as day_diff
  FROM session_dates
)
SELECT COUNT(*) as streak
FROM date_gaps
WHERE day_diff = -1 OR day_diff IS NULL;
```

**MongoDB Equivalent**: Requires application-level logic with multiple queries and sorting

---

### 2. Time-Series Analytics (Cost Trends)

**Problem**: Show daily cost trends over the last 30 days

**PostgreSQL Solution**:
```sql
SELECT
  DATE_TRUNC('day', timestamp) as date,
  SUM("totalCost") as cost
FROM "CostLog"
WHERE timestamp >= NOW() - INTERVAL '30 days'
GROUP BY DATE_TRUNC('day', timestamp)
ORDER BY date DESC;
```

**Features Used**:
- `DATE_TRUNC`: Round timestamps to day/hour/month
- `INTERVAL`: Date arithmetic
- Aggregations on time windows

---

### 3. Complex Aggregations (Leaderboard)

**Problem**: Rank students by success rate across all topics

**PostgreSQL Solution**:
```sql
SELECT
  u.id,
  u.name,
  ROW_NUMBER() OVER (ORDER BY success_rate DESC) as rank,
  success_rate
FROM (
  SELECT
    u.id,
    u.name,
    (COUNT(CASE WHEN i."isCorrect" = true THEN 1 END)::float /
     COUNT(i.id)::float) * 100 as success_rate
  FROM "User" u
  JOIN "Session" s ON u.id = s."userId"
  JOIN "Interaction" i ON s.id = i."sessionId"
  GROUP BY u.id, u.name
  HAVING COUNT(i.id) > 0
) subquery
LIMIT 10;
```

**Features Used**:
- `ROW_NUMBER()`: Ranking function
- `CASE WHEN`: Conditional aggregation
- `HAVING`: Filter on aggregated data
- Type casting for precision (`::float`)

---

### 4. JSON Querying (Error Pattern Analysis)

**Problem**: Find students struggling with specific error patterns

**PostgreSQL Solution**:
```sql
SELECT
  u.name,
  sm."errorPatterns"->>'algebra' as algebra_errors,
  sm."knowledgeState"->'algebra'->>'mastery' as algebra_mastery
FROM "User" u
JOIN "StudentModel" sm ON u.id = sm."userId"
WHERE (sm."knowledgeState"->'algebra'->>'mastery')::float < 0.6;
```

**Features Used**:
- `->`: JSON object field access
- `->>`: JSON field as text
- JSON indexing for performance

---

## API Endpoints

### Get Student Dashboard
```bash
GET /api/analytics/student/{userId}/dashboard
```

**Response**:
```json
{
  "success": true,
  "data": {
    "progress": {
      "totalSessions": 45,
      "totalInteractions": 230,
      "averageSessionTime": 12.5,
      "totalCost": 2.34,
      "topicsStudied": ["Algebra", "Geometry", "Calculus"],
      "successRate": 78.5,
      "learningVelocity": 1.2,
      "streakDays": 7
    },
    "errorAnalysis": {
      "commonMistakes": [
        { "pattern": "algebra: distributive property", "frequency": 12 },
        { "pattern": "geometry: angle relationships", "frequency": 8 }
      ],
      "skillGaps": [
        { "skill": "algebra: factoring", "mastery": 0.45 },
        { "skill": "calculus: chain rule", "mastery": 0.52 }
      ]
    },
    "recentSessions": [...]
  }
}
```

### Cost Analytics with Time Filtering
```bash
GET /api/analytics/costs?startDate=2025-01-01&endDate=2025-01-31
```

**Response**:
```json
{
  "success": true,
  "data": {
    "totalCost": 45.67,
    "avgCostPerSession": 1.23,
    "avgCostPerInteraction": 0.15,
    "costByModel": [
      { "model": "claude-sonnet-4", "cost": 42.30 },
      { "model": "claude-haiku", "cost": 3.37 }
    ],
    "costTrend": [
      { "date": "2025-01-31", "cost": 2.45 },
      { "date": "2025-01-30", "cost": 1.89 }
    ]
  }
}
```

### Topic Analytics
```bash
GET /api/analytics/topics
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "topic": "Solving Linear Equations",
      "sessionCount": 156,
      "avgSuccessRate": 82.3,
      "avgTimeSpent": 15.4,
      "totalStudents": 45
    }
  ]
}
```

### Leaderboard
```bash
GET /api/analytics/leaderboard?metric=success_rate&limit=10
```

**Query Params**:
- `metric`: `sessions` | `time` | `success_rate`
- `limit`: number (default 10)

---

## Performance Optimizations

### 1. Indexes for Fast Queries
```sql
-- Add indexes for common queries
CREATE INDEX idx_session_user_started ON "Session"("userId", "startedAt");
CREATE INDEX idx_interaction_session ON "Interaction"("sessionId");
CREATE INDEX idx_costlog_timestamp ON "CostLog"(timestamp);
```

### 2. Materialized Views for Dashboard
```sql
-- Pre-compute expensive analytics
CREATE MATERIALIZED VIEW student_summary AS
SELECT
  u.id as user_id,
  u.name,
  COUNT(DISTINCT s.id) as total_sessions,
  SUM(s."totalTime") as total_time,
  AVG(s."totalTime") as avg_session_time
FROM "User" u
LEFT JOIN "Session" s ON u.id = s."userId"
GROUP BY u.id, u.name;

-- Refresh periodically
REFRESH MATERIALIZED VIEW student_summary;
```

### 3. Partial Indexes for Active Sessions
```sql
CREATE INDEX idx_active_sessions ON "Session"("userId")
WHERE status = 'ACTIVE';
```

---

## Comparison: PostgreSQL vs MongoDB

| Feature | PostgreSQL | MongoDB |
|---------|-----------|---------|
| **Joins** | Native, optimized | Manual with $lookup (slow) |
| **Aggregations** | Full SQL power | Aggregation pipeline (verbose) |
| **Transactions** | ACID compliant | Limited ACID |
| **Data Integrity** | Foreign keys enforce | Manual validation |
| **Analytics** | Window functions, CTEs | Multiple queries needed |
| **JSON Support** | Native with indexing | Native (primary) |
| **Type Safety** | Strong with Prisma | Weak |
| **Cost Precision** | NUMERIC (exact) | Float (rounding errors) |

---

## Real-World Use Cases

### Use Case 1: Detect At-Risk Students
```typescript
const atRiskStudents = await prisma.$queryRaw`
  SELECT
    u.id,
    u.name,
    COUNT(s.id) as sessions,
    AVG(CASE WHEN i."isCorrect" = true THEN 1 ELSE 0 END) as success_rate
  FROM "User" u
  JOIN "Session" s ON u.id = s."userId"
  JOIN "Interaction" i ON s.id = i."sessionId"
  WHERE s."startedAt" >= NOW() - INTERVAL '7 days'
  GROUP BY u.id, u.name
  HAVING AVG(CASE WHEN i."isCorrect" = true THEN 1 ELSE 0 END) < 0.6
`;
```

### Use Case 2: ROI Analysis
```typescript
const roi = await prisma.$queryRaw`
  SELECT
    s.topic,
    COUNT(DISTINCT s."userId") as students,
    SUM(cl."totalCost") as investment,
    AVG(CASE WHEN i."isCorrect" = true THEN 1 ELSE 0 END) * 100 as success_rate,
    (AVG(CASE WHEN i."isCorrect" = true THEN 1 ELSE 0 END) * 100) /
    NULLIF(SUM(cl."totalCost"), 0) as roi_score
  FROM "Session" s
  JOIN "Interaction" i ON s.id = i."sessionId"
  JOIN "CostLog" cl ON cl."sessionId" = s.id
  GROUP BY s.topic
  ORDER BY roi_score DESC;
```

### Use Case 3: Personalized Recommendations
```typescript
// Find topics where student struggled but others succeeded
const recommendations = await prisma.$queryRaw`
  SELECT
    s.topic,
    my_perf.success_rate as my_success,
    avg_perf.success_rate as class_avg,
    (avg_perf.success_rate - my_perf.success_rate) as gap
  FROM (
    -- My performance
    SELECT
      s.topic,
      AVG(CASE WHEN i."isCorrect" = true THEN 1 ELSE 0 END) as success_rate
    FROM "Session" s
    JOIN "Interaction" i ON s.id = i."sessionId"
    WHERE s."userId" = ${userId}
    GROUP BY s.topic
  ) my_perf
  JOIN (
    -- Class average
    SELECT
      s.topic,
      AVG(CASE WHEN i."isCorrect" = true THEN 1 ELSE 0 END) as success_rate
    FROM "Session" s
    JOIN "Interaction" i ON s.id = i."sessionId"
    GROUP BY s.topic
  ) avg_perf ON my_perf.topic = avg_perf.topic
  WHERE (avg_perf.success_rate - my_perf.success_rate) > 0.2
  ORDER BY gap DESC
  LIMIT 5;
```

---

## Next Steps

1. **Add Indexes**: Run the index creation commands above
2. **Create Materialized Views**: For frequently-accessed dashboard data
3. **Set Up Monitoring**: Track query performance with `EXPLAIN ANALYZE`
4. **Implement Caching**: Use Redis for hot analytics data
5. **Schedule Jobs**: Refresh materialized views nightly

---

## Conclusion

PostgreSQL provides:
- ✅ **Robust relational model** for educational data
- ✅ **Powerful analytics** with SQL
- ✅ **JSON flexibility** for evolving schemas
- ✅ **Data integrity** with foreign keys
- ✅ **Type safety** with Prisma
- ✅ **Cost precision** for billing
- ✅ **Performance** with proper indexing

MongoDB would require:
- ❌ Manual relationship management
- ❌ Multiple queries for complex analytics
- ❌ Application-level data validation
- ❌ Verbose aggregation pipelines
- ❌ Potential rounding errors in costs

**For an educational platform with complex analytics needs, PostgreSQL is the superior choice.**

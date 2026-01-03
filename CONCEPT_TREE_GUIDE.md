# Conceptual Tree Hyper Flow Graph System

## Overview

The Conceptual Tree system visualizes the temporal and logical flow of mathematical reasoning as an animated, interactive graph. It combines:

- **RxJS Streams** for fine-grained animation control
- **D3.js** for powerful graph visualization
- **AI Generation** from natural language descriptions
- **Visual Editor** for manual construction
- **Multiple Presentation Modes** (full graph, single node, etc.)

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   ConceptTree (Data)                     │
│  ┌────────────┐  ┌────────────┐  ┌────────────────┐    │
│  │   Nodes    │  │   Edges    │  │    Layout      │    │
│  └────────────┘  └────────────┘  └────────────────┘    │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│           ConceptTreeStream (RxJS Control)               │
│  ┌──────────────────────────────────────────────────┐   │
│  │ Timeline Builder │ Playback Control │ Snapshots │   │
│  └──────────────────────────────────────────────────┘   │
│  Emits: AnimationEvent, TreeSnapshot, ConceptNode      │
└─────────────────────────────────────────────────────────┘
                          ↓
       ┌──────────────────┴──────────────────┐
       ↓                                      ↓
┌─────────────────┐               ┌──────────────────────┐
│  D3 Full Graph  │               │  Single Node Display │
│  Visualization  │               │    Presentation      │
└─────────────────┘               └──────────────────────┘
```

---

## Core Concepts

### 1. ConceptNode

Represents a single point in the reasoning flow:

```typescript
interface ConceptNode {
  id: string;
  type: 'problem' | 'concept' | 'step' | 'insight' | 'branch' | 'result' | 'error' | 'correction';
  state: 'pending' | 'entering' | 'active' | 'visited' | 'highlighted' | 'dimmed';
  content: string;        // LaTeX supported: $x^2$ or $$\\frac{1}{2}$$
  label?: string;
  description?: string;
  importance?: number;    // 0-1, affects visual weight
  duration?: number;      // Animation duration in ms
  tags?: string[];
}
```

### 2. ConceptEdge

Connects nodes with semantic relationships:

```typescript
interface ConceptEdge {
  id: string;
  type: 'sequence' | 'alternative' | 'derivation' | 'contradiction' | 'refinement' | 'application';
  sourceId: string;
  targetId: string;
  state: NodeState;
  label?: string;
}
```

### 3. ConceptTree

The complete graph structure:

```typescript
interface ConceptTree {
  id: string;
  rootId: string;
  nodes: Map<string, ConceptNode>;
  edges: Map<string, ConceptEdge>;
  title?: string;
  topic?: string;
  layout?: TreeLayoutConfig;
}
```

---

## Usage Examples

### Example 1: Solving a Quadratic Equation

```typescript
import { generateConceptTree } from './services/concept-tree-generator';

const tree = await generateConceptTree({
  description: 'Solve the equation x^2 - 5x + 6 = 0 using factoring',
  topic: 'algebra',
  difficulty: 0.4,
  style: 'detailed',
  maxNodes: 10,
});

// Tree will contain:
// 1. Problem node: "Solve x^2 - 5x + 6 = 0"
// 2. Concept node: "Quadratic standard form"
// 3. Branch node: "Choose method" (with alternatives: factor, quadratic formula, complete square)
// 4. Step nodes: "Find factors", "Set factors to zero"
// 5. Result node: "x = 2 or x = 3"
// 6. Common error node: "Sign mistake in factoring"
```

### Example 2: Manual Tree Construction

```typescript
import { ConceptTreeEditor } from './components/ConceptTreeEditor';

<ConceptTreeEditor
  onSave={(tree) => {
    // Save to database
    saveTree(tree);
  }}
  onExport={(tree) => {
    // Export as JSON
    downloadJSON(tree);
  }}
/>
```

**Editor Workflow**:
1. Start with root problem node
2. Add child nodes (concept, step, etc.)
3. Connect nodes with edges
4. Edit node properties (content, LaTeX, duration)
5. Save or export

### Example 3: D3 Graph Visualization

```typescript
import { ConceptTreeVisualization } from './components/ConceptTreeVisualization';

<ConceptTreeVisualization
  tree={tree}
  width={1200}
  height={800}
  autoPlay={true}
  onNodeClick={(node) => {
    console.log('Clicked:', node.label);
    // Show detailed explanation
  }}
/>
```

**Features**:
- Animated edge drawing (stroke-dasharray technique)
- Color-coded node types
- Interactive node selection
- Playback controls (play, pause, speed)
- Progress indicator

### Example 4: Single Node Presentation

```typescript
import { SingleNodePresentation } from './components/SingleNodePresentation';

<SingleNodePresentation
  tree={tree}
  autoPlay={true}
  showMinimap={true}
  onComplete={() => {
    console.log('Presentation complete!');
  }}
/>
```

**Features**:
- Full-screen node display
- LaTeX math rendering
- Smooth transitions
- Navigation controls
- Progress minimap

### Example 5: RxJS Stream Control

```typescript
import { ConceptTreeStream } from './services/concept-tree-stream';

const stream = new ConceptTreeStream(tree, {
  defaultNodeDuration: 2000,
  edgeDrawDuration: 800,
  autoPlay: false,
});

// Subscribe to current node
stream.currentNode$.subscribe((node) => {
  console.log('Current:', node?.label);
});

// Subscribe to progress
stream.progress$.subscribe((progress) => {
  console.log(`Progress: ${Math.round(progress * 100)}%`);
});

// Control playback
stream.play();
stream.setSpeed(2.0); // 2x speed
stream.pause();
stream.seek(5000); // Jump to 5 seconds
stream.reset();
```

### Example 6: Filter Nodes by Type

```typescript
// Stream only "insight" nodes
const insights$ = stream.createNodeTypeStream('insight');

insights$.subscribe((insightNode) => {
  console.log('Insight discovered:', insightNode.content);
  // Trigger special visual effect
});

// Stream only error/correction pairs
const errors$ = stream.createNodeTypeStream('error');
const corrections$ = stream.createNodeTypeStream('correction');

combineLatest([errors$, corrections$]).subscribe(([error, correction]) => {
  console.log(`Error: ${error.content}`);
  console.log(`Fix: ${correction.content}`);
});
```

### Example 7: Generate from Tutoring Session

```typescript
import { generateTreeFromConversation } from './services/concept-tree-generator';

const messages = [
  { role: 'student', content: 'How do I solve 2x + 5 = 15?' },
  { role: 'tutor', content: 'First, subtract 5 from both sides...' },
  // ... more messages
];

const tree = await generateTreeFromConversation(messages, 'algebra');

// Tree captures the entire tutoring conversation as a flow graph
```

---

## Real-World Use Cases

### 1. **Interactive Lessons**

```typescript
// Show full graph overview
<ConceptTreeVisualization tree={lessonTree} />

// Then switch to single-node for focused learning
<SingleNodePresentation tree={lessonTree} />
```

### 2. **Mistake Recovery**

```typescript
// When student makes error, generate correction tree
const correctionTree = await generateConceptTree({
  description: `Student incorrectly solved ${problemLaTeX}.
                Their answer was ${studentAnswer}.
                Correct answer is ${correctAnswer}.
                Show where they went wrong and how to fix it.`,
  topic: 'algebra',
  style: 'concise',
});
```

### 3. **Multiple Solution Paths**

```typescript
const tree = await generateConceptTree({
  description: 'Solve x^2 = 16. Show factoring AND square root methods.',
  topic: 'algebra',
  style: 'exploratory',
});

// Tree will have a branch node splitting into two paths:
// Path 1: (x-4)(x+4) = 0 → x = ±4
// Path 2: x = ±√16 → x = ±4
```

### 4. **Concept Prerequisites**

```typescript
const node: ConceptNode = {
  id: 'quadratic-formula',
  type: 'concept',
  content: '$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$',
  prerequisiteIds: ['standard-form', 'square-roots', 'fractions'],
  // ...
};

// Visualization shows prerequisite connections with special edge type
```

---

## Advanced Patterns

### Pattern 1: Branching Reasoning

```
          [Problem]
               │
          [Analysis]
               │
          [Branch Point]
          /           \
   [Method A]      [Method B]
      │               │
  [Result A]      [Result B]
      │               │
      └───[Verify]────┘
```

### Pattern 2: Error-Correction Flow

```
[Step 1] ──sequence──> [Step 2 (Error)]
                            │
                       contradiction
                            │
                            ↓
                      [Correction]
                            │
                       refinement
                            │
                            ↓
                   [Corrected Step 2]
                            │
                       sequence
                            │
                            ↓
                        [Result]
```

### Pattern 3: Concept Application

```
        [Abstract Concept]
               │
          application
               │
        [Specific Problem]
               │
          derivation
               │
        [Solution]
```

---

## Animation Techniques

### D3 Stroke-Dasharray Animation

```typescript
// Animate edge drawing
const path = svg.append('path')
  .attr('stroke-dasharray', function() {
    const length = this.getTotalLength();
    return `0,${length}`;
  })
  .transition()
  .duration(800)
  .ease(d3.easeLinear)
  .attrTween('stroke-dasharray', function() {
    const length = this.getTotalLength();
    return d3.interpolate(`0,${length}`, `${length},${length}`);
  });
```

### Node Entrance Animation

```typescript
// Fade + scale entrance
nodeEnter
  .style('opacity', 0)
  .attr('transform', d => `translate(${d.x},${d.y}) scale(0.5)`)
  .transition()
  .duration(500)
  .ease(d3.easeCubicOut)
  .style('opacity', 1)
  .attr('transform', d => `translate(${d.x},${d.y}) scale(1)`);
```

---

## API Routes

### Generate Tree

```typescript
POST /api/concept-tree/generate
{
  "description": "Solve x^2 - 5x + 6 = 0",
  "topic": "algebra",
  "difficulty": 0.5,
  "style": "detailed"
}

Response: { tree: ConceptTree }
```

### Save Tree

```typescript
POST /api/concept-tree/save
{
  "tree": ConceptTree,
  "sessionId": "session-123"
}
```

### Load Tree

```typescript
GET /api/concept-tree/:treeId

Response: { tree: ConceptTree }
```

---

## Best Practices

### 1. **Node Granularity**

- Each node should represent ONE atomic concept/step
- Split complex steps into multiple nodes
- Use description field for elaboration

### 2. **Edge Semantics**

- Use `sequence` for logical progression
- Use `derivation` for mathematical transformations
- Use `alternative` for different solution methods
- Use `contradiction` to show errors

### 3. **Animation Timing**

- Important nodes: longer duration (2000-3000ms)
- Simple steps: shorter duration (1000-1500ms)
- Edge drawing: 500-800ms
- Pause between nodes: 200-500ms

### 4. **LaTeX Content**

```typescript
// Inline math
content: "The value of $x$ is..."

// Display math
content: "$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$"

// Mixed
content: "Using the quadratic formula $$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$ we get $x = 2$ or $x = 3$"
```

---

## Performance Optimization

### 1. **Large Trees**

- Lazy load nodes beyond viewport
- Use virtual scrolling for node lists
- Implement level-of-detail (LOD) rendering

### 2. **Animation**

- Use `requestAnimationFrame` via RxJS `animationFrameScheduler`
- Debounce rapid state changes
- Pause animations when tab inactive

### 3. **Memory**

- Cleanup RxJS subscriptions
- Use `shareReplay(1)` for hot observables
- Destroy D3 selections on unmount

---

## Future Enhancements

- [ ] **Collaborative Editing** - Multiple users editing same tree
- [ ] **Version History** - Track tree evolution over time
- [ ] **AI Suggestions** - Claude suggests next nodes
- [ ] **Voice Narration** - Text-to-speech for each node
- [ ] **3D Visualization** - WebGL-based 3D graph
- [ ] **Export Formats** - PDF, SVG, Video
- [ ] **Mobile Support** - Touch gestures for navigation
- [ ] **Accessibility** - Screen reader support

---

## Conclusion

The Conceptual Tree system transforms mathematical reasoning into an interactive, visual experience. By combining RxJS stream control with D3 visualization and AI generation, it provides unprecedented flexibility for creating educational content.

**Key Benefits**:
- ✅ Fine-grained animation control with RxJS
- ✅ Beautiful D3 visualizations
- ✅ AI-powered tree generation
- ✅ Manual editing capabilities
- ✅ Multiple presentation modes
- ✅ LaTeX math support
- ✅ Extensible architecture

Start building your conceptual trees today!

# AI-Assisted Development Session Log

## Context Graph System with LLM-Powered Query Interface

**Developer**: Sanjay Singh Rawat  
**Date**: March 26, 2026  
**AI Tool Used**: Qoder AI Coding Assistant  
**Project**: Dodge AI - Forward Deployed Engineer Assessment

---

## Session Overview

This document captures key interactions during the development process, demonstrating how AI assistance was used strategically to solve specific technical challenges while I maintained control over architecture decisions and core implementation logic.

---

## Phase 1: Project Architecture & Setup

### My Initial Analysis

Before starting development, I analyzed the requirements:

1. Need to model ERP-style business data as a graph
2. Visualization must be interactive (click, zoom, filter)
3. Natural language queries with LLM integration
4. Guardrails to prevent off-topic queries

I decided on Next.js + TypeScript for the foundation based on my experience with React frameworks.

### AI Interaction #1: Graph Library Selection

**Me**: I need to visualize a force-directed graph with around 70-100 nodes in React. What are my options and trade-offs?

**AI**: For your use case, here are the main options:

1. **react-force-graph-2d** (Canvas-based)
   - Pros: High performance, built-in physics, handles 100+ nodes smoothly
   - Cons: Limited styling options, canvas-based click handling
2. **D3.js + React**
   - Pros: Maximum flexibility, SVG-based
   - Cons: Complex integration, performance drops at 50+ nodes with animations

3. **vis-network**
   - Pros: Feature-rich, good documentation
   - Cons: Heavier bundle size, less React-idiomatic

**My Decision**: Chose `react-force-graph-2d` for performance. I knew we'd need smooth animations with 70+ nodes.

### AI Interaction #2: Data Model Design

**Me**: I've sketched out my entity relationships. Can you review this data model for the graph?

```
Customer -> places -> SalesOrder
SalesOrder -> contains -> Product
SalesOrder -> fulfilled_by -> Delivery
Delivery -> generates -> Billing
Billing -> paid_by -> Payment
Payment -> recorded_in -> JournalEntry
```

**AI**: Your model captures the business flow well. A few suggestions:

1. Add `Plant` as a node type - deliveries typically originate from plants
2. Consider adding quantity/amount on edges for richer queries
3. Use consistent ID prefixes (SO001, DEL001) for easier pattern matching

**My Implementation**: I incorporated these suggestions and designed the following structure:

```typescript
// My data model design
interface GraphNode {
  id: string; // e.g., "SO001"
  type: NodeType; // 8 types total
  label: string; // Display name
  data: Record<string, any>; // Flexible metadata
}

interface GraphEdge {
  source: string;
  target: string;
  relationship: string;
}
```

---

## Phase 2: Graph Visualization Implementation

### My Initial Implementation

I set up the basic force graph:

```typescript
// My first working version
<ForceGraph2D
  graphData={graphData}
  nodeColor={node => getColorByType(node.type)}
  onNodeClick={handleNodeClick}
/>
```

### AI Interaction #3: Node Click Detection Issue

**Me**: I added custom canvas rendering for node labels, but now clicks aren't registering on nodes. The `onNodeClick` callback never fires.

```typescript
// My broken code
nodeCanvasObject={(node, ctx) => {
  // Draw circle
  ctx.arc(node.x, node.y, 10, 0, 2 * Math.PI);
  ctx.fill();
  // Draw label
  ctx.fillText(node.label, node.x, node.y + 15);
}}
```

**AI**: When you use `nodeCanvasObject`, it replaces the default node rendering completely. The library's click detection relies on the default rendering. You have two options:

1. Use `nodeCanvasObjectMode={() => 'after'}` to draw AFTER default nodes
2. Implement `nodePointerAreaPaint` to define custom click areas

**My Solution**: I chose option 1 for simplicity:

```typescript
nodeCanvasObjectMode={() => 'after'}
nodeCanvasObject={(node, ctx, globalScale) => {
  // Only draw labels - default circle handles clicks
  const label = node.label;
  const fontSize = Math.max(10 / globalScale, 3);
  ctx.font = `${fontSize}px Inter`;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fillRect(/* label background */);
  ctx.fillStyle = '#f1f5f9';
  ctx.fillText(label, node.x, node.y + radius + 6);
}}
```

This took several iterations to get right - the key insight was that the mode setting must come BEFORE the canvas object callback.

### AI Interaction #4: Graph Performance Tuning

**Me**: The graph is jittery and nodes keep moving. How do I make it settle faster?

**AI**: Adjust the physics simulation parameters:

```typescript
d3AlphaDecay={0.05}     // How fast simulation cools (higher = faster settle)
d3VelocityDecay={0.3}   // Friction (higher = more damping)
warmupTicks={100}       // Pre-simulation before render
cooldownTicks={100}     // Max ticks before stopping
```

**My Tuning**: After experimentation, I found these values worked best for my 74-node graph. I also added `enableNodeDrag={true}` to let users rearrange manually.

---

## Phase 3: LLM Query System Architecture

### My Design Decisions

I architected a two-tier query system:

1. **Tier 1 - Structured Queries**: Pattern matching for common questions
2. **Tier 2 - LLM Fallback**: Gemini API for complex natural language

Rationale:

- Faster response for common queries (no API latency)
- Cost savings (fewer API calls)
- Predictable outputs for demo scenarios
- LLM handles edge cases gracefully

### AI Interaction #5: Query Pattern Design

**Me**: I want to match queries like "trace billing document BILL001" or "show flow for BILL002". What's a clean way to handle variations?

**AI**: Use regex with capture groups:

```typescript
const patterns = [
  {
    regex:
      /(?:trace|show|display).*(?:flow|path).*(?:billing|bill).*([A-Z]+\d+)/i,
    handler: (match, data) => traceBillingFlow(match[1], data),
  },
  // More patterns...
];
```

**My Implementation**: I expanded this to 15+ patterns covering:

```typescript
// My pattern categories
- Document tracing (billing, sales order, delivery)
- Revenue queries (by customer, total)
- Status queries (incomplete orders, pending payments)
- Relationship queries (deliveries from plant, orders for customer)
- Product queries (most billed, most ordered)
```

### AI Interaction #6: Guardrail Implementation

**Me**: How should I implement guardrails to reject off-topic queries? I don't want users asking about weather or sports.

**AI**: Two approaches:

1. **Keyword Blocklist**: Fast, but can have false positives
2. **LLM Classification**: Accurate, but adds latency and cost

For your demo, I'd recommend keyword-based with business topic allowlist:

```typescript
const isBusinessRelated = (query) => {
  const businessTerms = ['order', 'delivery', 'billing', 'customer', ...];
  const blockedTerms = ['weather', 'sports', 'politics', ...];

  if (blockedTerms.some(term => query.includes(term))) return false;
  return businessTerms.some(term => query.includes(term));
};
```

**My Enhancement**: I added fuzzy matching and handled edge cases:

```typescript
// My guardrail logic
function checkGuardrails(query: string): { allowed: boolean; reason?: string } {
  const normalized = query.toLowerCase().trim();

  // Check blocked topics first (fail fast)
  for (const blocked of BLOCKED_TOPICS) {
    if (normalized.includes(blocked)) {
      return {
        allowed: false,
        reason: `I can only answer questions about business data (orders, deliveries, billing, etc.)`,
      };
    }
  }

  // Check if contains any business terms
  const hasBusinessContext = ALLOWED_TOPICS.some((topic) =>
    normalized.includes(topic),
  );

  if (!hasBusinessContext) {
    return { allowed: false, reason: "Query must relate to business data" };
  }

  return { allowed: true };
}
```

---

## Phase 4: Gemini API Integration

### My Setup

I obtained an API key from Google AI Studio and configured environment variables:

```bash
# .env.local
NEXT_PUBLIC_GEMINI_API_KEY=AIza...
```

### AI Interaction #7: Model Selection Issue

**Me**: I'm getting 404 errors with `gemini-pro`. The error says "model not found for API version v1beta".

**AI**: The `@google/generative-ai` SDK model names change. Try these in order:

1. `gemini-1.5-flash` (current stable)
2. `gemini-1.5-pro` (more capable)
3. `gemini-2.0-flash` (latest)

**My Debugging Process**:

```
gemini-pro         → 404 (deprecated)
gemini-1.5-flash   → 404 (not available in my region?)
gemini-2.0-flash   → 429 (works! but quota exceeded)
```

The 429 error confirmed the model name was correct. Issue was just rate limiting on free tier.

### AI Interaction #8: Prompt Engineering

**Me**: The LLM responses are too generic. How can I make it understand my data structure?

**AI**: Include data context in the prompt:

```typescript
const prompt = `You are a business data assistant. Available entities:
- Customers: ${customers.map((c) => c.name).join(", ")}
- Products: ${products.map((p) => p.name).join(", ")}
- Sales Orders: SO001-SO010
...

User question: ${query}

Answer based ONLY on the above data. If you can't answer, say so.`;
```

**My Prompt Design**:

```typescript
const prompt = `You are a helpful assistant for a business data system. 
Answer the following question based on the available data about sales orders, 
deliveries, billing documents, payments, customers, and products.

Available data summary:
- ${customers.length} customers including: ${customers
  .slice(0, 3)
  .map((c) => c.name)
  .join(", ")}...
- ${products.length} products
- ${salesOrders.length} sales orders
- Billing documents, deliveries, payments, and journal entries

Question: ${query}

Provide a concise, factual answer. If the question cannot be answered from 
the available data, explain what information would be needed.`;
```

---

## Phase 5: UI/UX Polish

### My Design Approach

I wanted a professional dark theme with:

- Glassmorphism effects (backdrop blur)
- Gradient accents for visual hierarchy
- Clear typography with good contrast

### AI Interaction #9: CSS Optimization

**Me**: My CSS has a lot of repeated gradient patterns. How can I make this more maintainable?

**AI**: Create Tailwind utility classes or use CSS custom properties:

```css
/* Option 1: Custom Tailwind utilities */
@layer utilities {
  .glass-card {
    @apply bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-xl;
  }
  .gradient-primary {
    @apply bg-gradient-to-r from-blue-500 to-cyan-600;
  }
}
```

**My Implementation**: I stuck with inline Tailwind classes for this project since it's relatively small, but organized them consistently across components.

### AI Interaction #10: Responsive Layout

**Me**: On mobile, the graph and chat panel overlap. What's the best pattern?

**AI**: For your layout, I'd suggest:

1. Desktop: Side-by-side (grid-cols-3)
2. Mobile: Tabbed interface (toggle between graph/chat)

**My Solution**:

```typescript
// Tab state for mobile
const [activeTab, setActiveTab] = useState<'graph' | 'chat'>('graph');

// Conditional rendering
<div className={`${activeTab === 'graph' ? 'block' : 'hidden'} lg:block`}>
  <GraphVisualization ... />
</div>
<div className={`${activeTab === 'chat' ? 'block' : 'hidden'} lg:block`}>
  <ChatInterface ... />
</div>
```

---

## Phase 6: Testing & Bug Fixes

### Issues I Debugged Independently

1. **TypeScript errors**: Fixed type mismatches between graph library types and my interfaces
2. **SSR hydration**: Added `dynamic()` import with `ssr: false` for force-graph
3. **Memory leaks**: Added cleanup for window resize listeners in useEffect

### AI Interaction #11: Legend Clipping Issue

**Me**: My node types legend is getting cut off at 6 items. There should be 8.

**AI**: The parent container likely has `overflow: hidden`. Try:

1. Position the legend higher (change `bottom-4` to `top-40`)
2. Or change to a horizontal layout that fits

**My Fix**: Moved legend to left side below zoom controls with vertical layout.

### AI Interaction #12: Dynamic Question Suggestions

**Me**: I want the suggested questions to cycle - if user asks Q1, show Q2-Q5. If they then ask Q3, show Q1,Q2,Q4,Q5.

**AI**: Track only the LAST asked question, not all asked questions:

```typescript
const lastAskedQuestion =
  messages
    .filter((m) => m.role === "user")
    .slice(-1)[0]
    ?.content.toLowerCase() || "";

const availableQueries = EXAMPLE_QUERIES.filter(
  (q) => q.query.toLowerCase() !== lastAskedQuestion,
);
```

**My Enhancement**: Added "New Chat" button to reset the conversation completely:

```typescript
onClearChat={() => {
  setMessages([]);
  setHighlightedNodes(new Set());
}}
```

---

## Summary of AI Assistance

| Phase           | My Contribution                       | AI Assistance                                   |
| --------------- | ------------------------------------- | ----------------------------------------------- |
| Architecture    | Designed data model, chose tech stack | Library recommendations, trade-off analysis     |
| Graph Viz       | Implemented core rendering, styling   | Fixed click detection issue, performance tuning |
| LLM Integration | Built query pipeline, prompt design   | Model name debugging, guardrail patterns        |
| UI/UX           | Created all components, styling       | CSS organization tips, responsive patterns      |
| Bug Fixes       | Debugged most issues independently    | Legend positioning, question cycling logic      |

**Key Learnings**:

1. AI is excellent for debugging library-specific issues (react-force-graph quirks)
2. Architecture decisions should remain developer-driven
3. AI suggestions need validation - tried multiple model names before finding working one
4. Iterative problem-solving: AI provides options, developer experiments and decides

---

## Code Statistics

- **Total Lines of Code**: ~2,500
- **Components**: 3 main components
- **TypeScript Interfaces**: 12
- **Query Patterns**: 15+
- **Development Time**: ~8 hours

---

_This session log demonstrates collaborative human-AI development where AI served as a knowledgeable assistant while I maintained architectural control and made final implementation decisions._

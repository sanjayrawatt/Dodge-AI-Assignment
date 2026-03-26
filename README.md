# Context Graph System with LLM-Powered Query Interface

A sophisticated business data visualization platform that transforms complex ERP-style data into an interactive knowledge graph with natural language query capabilities.

![Next.js](https://img.shields.io/badge/Next.js-16.2-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC)
![Gemini AI](https://img.shields.io/badge/Gemini-2.0--flash-4285F4)

## 🎯 Project Overview

This project addresses the challenge of making interconnected business data accessible and queryable through:

- **Interactive Graph Visualization**: Force-directed graph showing relationships between business entities
- **Natural Language Queries**: Chat interface powered by Google's Gemini AI
- **Smart Query Processing**: Two-tier system with structured queries and LLM fallback
- **Guardrails**: Prevents off-topic queries to maintain focus on business data

## 🏗️ Architecture Decisions

### 1. Technology Stack Selection

| Component     | Technology              | Rationale                                                           |
| ------------- | ----------------------- | ------------------------------------------------------------------- |
| Framework     | Next.js 16 (App Router) | Server components, optimal bundling, TypeScript support             |
| Graph Library | react-force-graph-2d    | Canvas-based rendering for performance, built-in physics simulation |
| LLM           | Google Gemini 2.0 Flash | Fast inference, generous free tier, easy integration                |
| Styling       | Tailwind CSS 4.0        | Utility-first, dark theme support, rapid prototyping                |

### 2. Data Model Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Customer   │────▶│ Sales Order │────▶│  Delivery   │
└─────────────┘     └─────────────┘     └─────────────┘
                           │                    │
                           ▼                    ▼
                    ┌─────────────┐     ┌─────────────┐
                    │   Product   │     │   Billing   │
                    └─────────────┘     └─────────────┘
                                               │
                                               ▼
                    ┌─────────────┐     ┌─────────────┐
                    │    Plant    │     │   Payment   │
                    └─────────────┘     └─────────────┘
                                               │
                                               ▼
                                        ┌─────────────┐
                                        │Journal Entry│
                                        └─────────────┘
```

**Design Decision**: Used a normalized graph structure where each entity type has:

- Unique ID (e.g., `SO001`, `BILL001`)
- Type identifier for filtering
- Metadata object for dynamic properties
- Computed relationships via edges

### 3. Query Processing Pipeline

```
User Query
    │
    ▼
┌─────────────────────┐
│  Guardrail Check    │ ──▶ Reject off-topic queries
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│ Pattern Matching    │ ──▶ 15+ structured query patterns
└─────────────────────┘
    │ No match
    ▼
┌─────────────────────┐
│   Gemini LLM API    │ ──▶ Natural language understanding
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│  Response + Graph   │ ──▶ Highlight relevant nodes
│    Highlighting     │
└─────────────────────┘
```

**Design Decision**: Two-tier query system because:

- Structured queries are faster (no API latency)
- Reduces API costs
- Predictable responses for common queries
- LLM handles edge cases and complex natural language

### 4. Graph Rendering Strategy

**Challenge**: `react-force-graph-2d` custom canvas rendering breaks click detection.

**Solution**: Used `nodeCanvasObjectMode: 'after'` to:

1. Let the library render default nodes (handles click events)
2. Add custom labels on top via canvas API
3. Maintain interactivity while enhancing visuals

```typescript
nodeCanvasObjectMode={() => 'after'}
nodeCanvasObject={(node, ctx, globalScale) => {
  // Only draw labels AFTER default node rendering
  // This preserves click handling on the default nodes
}}
```

### 5. State Management

Chose React's built-in state over external libraries:

- `useState` for UI state (filters, search, selected node)
- `useCallback` for memoized handlers
- Props drilling kept minimal (2 levels max)
- No need for Redux/Zustand given app complexity

## 📁 Project Structure

```
my-app/
├── src/
│   ├── app/
│   │   ├── page.tsx          # Main dashboard with graph + chat
│   │   ├── layout.tsx        # Root layout with fonts
│   │   └── globals.css       # Tailwind imports
│   ├── components/
│   │   ├── GraphVisualization.tsx  # Force graph with controls
│   │   └── ChatInterface.tsx       # Query assistant UI
│   ├── data/
│   │   └── mockData.ts       # Business entities (74 nodes)
│   └── lib/
│       ├── graph.ts          # Graph construction & utilities
│       └── llm.ts            # Query processing & Gemini integration
├── .env.local                # API keys (not committed)
└── package.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Google AI Studio API key

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/context-graph-system.git
cd context-graph-system/my-app

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Add your Gemini API key to .env.local

# Start development server
npm run dev
```

### Environment Variables

Create `.env.local` with:

```
NEXT_PUBLIC_GEMINI_API_KEY=your_api_key_here
```

Get your API key from [Google AI Studio](https://aistudio.google.com/apikey)

## 💡 Features

### Graph Visualization

- **74 interconnected nodes** across 8 entity types
- **91 relationships** showing business flow
- **Zoom/Pan controls** for navigation
- **Fullscreen mode** for presentations
- **Node labels** with dark background for readability

### Query Assistant

- **5 preset queries** with structured responses
- **Dynamic suggestions** (shows 4 other options after asking)
- **New Chat** button to reset conversation
- **Referenced Nodes** highlighting in responses

### Filtering & Search

- **8 filter toggles** by entity type
- **Real-time search** across all nodes
- **Stats dashboard** showing counts

## 🔒 Guardrails Implementation

The system rejects off-topic queries using keyword filtering:

```typescript
const ALLOWED_TOPICS = [
  'order', 'delivery', 'billing', 'payment', 'customer',
  'product', 'invoice', 'sales', 'journal', 'plant', ...
];

const BLOCKED_TOPICS = [
  'weather', 'sports', 'politics', 'celebrity', ...
];
```

Example responses:

- ✅ "Show deliveries from plant1" → Returns data
- ❌ "What's the weather?" → "I can only answer questions about business data..."

## 📊 Sample Queries

| Query                                | Type       | Response                                  |
| ------------------------------------ | ---------- | ----------------------------------------- |
| "Trace billing document BILL001"     | Structured | Full document flow with highlighted nodes |
| "Find incomplete sales orders"       | Structured | Orders missing delivery/billing/payment   |
| "Total revenue from Acme Corp"       | Structured | Calculated sum with breakdown             |
| "Which customer placed most orders?" | LLM        | AI-generated analysis                     |

## 🎨 UI/UX Decisions

1. **Dark Theme**: Reduces eye strain, professional appearance
2. **Glassmorphism**: Backdrop blur for depth
3. **Gradient Accents**: Visual hierarchy
4. **Responsive Layout**: Graph + Chat side-by-side on desktop
5. **Mobile Tabs**: Switch between graph and chat views

## ⚡ Performance Optimizations

- **Dynamic imports** for graph component (no SSR)
- **Canvas rendering** instead of SVG for large graphs
- **Memoized callbacks** to prevent re-renders
- **Debounced search** input
- **Lazy node label rendering** based on zoom level

## 🔧 Known Limitations

1. **Free Tier Quota**: Gemini API has rate limits (wait and retry)
2. **Client-Side Processing**: All data loaded in browser
3. **No Persistence**: Chat history resets on refresh

## 📝 Future Improvements

- [ ] Server-side query processing
- [ ] Database integration (Neo4j/PostgreSQL)
- [ ] User authentication
- [ ] Query history persistence
- [ ] Export graph as image
- [ ] More entity types (vendors, warehouses)

## 🙏 Acknowledgments

- [react-force-graph](https://github.com/vasturiano/react-force-graph) for visualization
- [Google Gemini](https://ai.google.dev/) for LLM capabilities
- [Lucide Icons](https://lucide.dev/) for UI icons
- [Tailwind CSS](https://tailwindcss.com/) for styling

---

Built for Dodge AI Forward Deployed Engineer Assessment

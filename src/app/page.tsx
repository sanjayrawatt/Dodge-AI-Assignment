"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import { buildGraph, GraphData, GraphNode } from "@/lib/graph";
import { processQuery } from "@/lib/llm";
import ChatInterface, { Message } from "@/components/ChatInterface";
import {
  Network,
  MessageSquare,
  Filter,
  Search,
  BarChart3,
  GitBranch,
  Workflow,
  Database,
  Sparkles,
} from "lucide-react";

// Dynamically import GraphVisualization to avoid SSR issues
const GraphVisualization = dynamic(
  () => import("@/components/GraphVisualization"),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-full bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-slate-400 text-sm">
            Loading graph visualization...
          </span>
        </div>
      </div>
    ),
  },
);

const NODE_TYPE_FILTERS = [
  { type: "customer", label: "Customers", color: "#3b82f6" },
  { type: "product", label: "Products", color: "#10b981" },
  { type: "salesOrder", label: "Sales Orders", color: "#f59e0b" },
  { type: "delivery", label: "Deliveries", color: "#8b5cf6" },
  { type: "billing", label: "Billing", color: "#ef4444" },
  { type: "payment", label: "Payments", color: "#06b6d4" },
  { type: "journalEntry", label: "Journal Entries", color: "#84cc16" },
  { type: "plant", label: "Plants", color: "#6366f1" },
];

export default function Home() {
  const [graphData, setGraphData] = useState<GraphData>({
    nodes: [],
    edges: [],
  });
  const [filteredGraphData, setFilteredGraphData] = useState<GraphData>({
    nodes: [],
    edges: [],
  });
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [highlightedNodes, setHighlightedNodes] = useState<Set<string>>(
    new Set(),
  );
  const [activeFilters, setActiveFilters] = useState<Set<string>>(
    new Set(NODE_TYPE_FILTERS.map((f) => f.type)),
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"graph" | "chat">("graph");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Graph container dimensions
  const graphContainerRef = useRef<HTMLDivElement>(null);
  const [graphDimensions, setGraphDimensions] = useState({
    width: 800,
    height: 500,
  });

  // Initialize graph data
  useEffect(() => {
    const data = buildGraph();
    setGraphData(data);
    setFilteredGraphData(data);
  }, []);

  // Measure graph container
  useEffect(() => {
    const updateDimensions = () => {
      if (graphContainerRef.current) {
        const { clientWidth, clientHeight } = graphContainerRef.current;
        setGraphDimensions({ width: clientWidth, height: clientHeight });
      }
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);

    // Small delay to ensure container is rendered
    setTimeout(updateDimensions, 100);

    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  // Apply filters
  useEffect(() => {
    if (graphData.nodes.length === 0) return;

    let filtered = graphData;

    // Apply type filters
    if (activeFilters.size < NODE_TYPE_FILTERS.length) {
      const filteredNodes = graphData.nodes.filter((n) =>
        activeFilters.has(n.type),
      );
      const nodeIds = new Set(filteredNodes.map((n) => n.id));
      const filteredEdges = graphData.edges.filter(
        (e) => nodeIds.has(e.source) && nodeIds.has(e.target),
      );
      filtered = { nodes: filteredNodes, edges: filteredEdges };
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const lowerQuery = searchQuery.toLowerCase();
      const searchedNodes = filtered.nodes.filter(
        (n) =>
          n.label.toLowerCase().includes(lowerQuery) ||
          n.id.toLowerCase().includes(lowerQuery) ||
          JSON.stringify(n.data).toLowerCase().includes(lowerQuery),
      );
      const nodeIds = new Set(searchedNodes.map((n) => n.id));
      const searchedEdges = filtered.edges.filter(
        (e) => nodeIds.has(e.source) && nodeIds.has(e.target),
      );
      filtered = { nodes: searchedNodes, edges: searchedEdges };
    }

    setFilteredGraphData(filtered);
  }, [graphData, activeFilters, searchQuery]);

  const handleSendMessage = useCallback(
    async (query: string) => {
      const userMessage: Message = {
        id: Date.now().toString(),
        role: "user",
        content: query,
      };
      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      try {
        const result = await processQuery(query, graphData);

        if (result.highlightedNodes.length > 0) {
          setHighlightedNodes(new Set(result.highlightedNodes));
        }

        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: result.answer,
          highlightedNodes: result.highlightedNodes,
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } catch (error) {
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content:
            "Sorry, I encountered an error processing your request. Please try again.",
          isError: true,
        };
        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    },
    [graphData],
  );

  const toggleFilter = (type: string) => {
    setActiveFilters((prev) => {
      const newFilters = new Set(prev);
      if (newFilters.has(type)) {
        newFilters.delete(type);
      } else {
        newFilters.add(type);
      }
      return newFilters;
    });
  };

  const clearHighlights = () => {
    setHighlightedNodes(new Set());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2"></div>
      </div>

      {/* Header */}
      <header className="relative border-b border-white/10 bg-slate-900/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl blur opacity-50"></div>
                <div className="relative p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg">
                  <Network className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                  Context Graph System
                </h1>
                <p className="text-sm text-slate-400 flex items-center gap-2">
                  <Sparkles className="w-3 h-3 text-yellow-500" />
                  LLM-Powered Data Intelligence
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Tab Switcher for Mobile */}
              <div className="flex bg-slate-800/50 rounded-xl p-1 md:hidden border border-white/10">
                <button
                  onClick={() => setActiveTab("graph")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeTab === "graph"
                      ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <GitBranch className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveTab("chat")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeTab === "chat"
                      ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
              </div>

              {highlightedNodes.size > 0 && (
                <button
                  onClick={clearHighlights}
                  className="text-sm text-cyan-400 hover:text-cyan-300 font-medium transition-colors flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20"
                >
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                  Clear Highlights ({highlightedNodes.size})
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
          {/* Graph Visualization */}
          <div
            className={`lg:col-span-2 rounded-2xl overflow-hidden border border-white/10 bg-slate-900/50 backdrop-blur-sm shadow-2xl ${
              activeTab === "chat" ? "hidden lg:block" : "block"
            }`}
          >
            {/* Graph Controls */}
            <div className="border-b border-white/10 p-4 bg-slate-800/30">
              <div className="flex flex-col gap-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search nodes by name, ID, or data..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 text-sm text-white placeholder-slate-500 transition-all"
                  />
                </div>

                {/* Filters */}
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Filter className="w-4 h-4" />
                    <span className="text-sm font-medium">Filter:</span>
                  </div>
                  {NODE_TYPE_FILTERS.map(({ type, label, color }) => (
                    <button
                      key={type}
                      onClick={() => toggleFilter(type)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                        activeFilters.has(type)
                          ? "bg-white/10 text-white border border-white/20 shadow-lg"
                          : "bg-slate-800/30 text-slate-500 border border-transparent hover:border-white/10 hover:text-slate-300"
                      }`}
                    >
                      <div
                        className="w-2.5 h-2.5 rounded-full shadow-lg"
                        style={{
                          backgroundColor: color,
                          boxShadow: activeFilters.has(type)
                            ? `0 0 8px ${color}`
                            : "none",
                        }}
                      />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Graph */}
            <div
              ref={graphContainerRef}
              className="h-[calc(100%-120px)] bg-gradient-to-br from-slate-900 to-slate-800"
            >
              <GraphVisualization
                graphData={filteredGraphData}
                highlightedNodes={highlightedNodes}
                onNodeClick={(node) => setSelectedNodeId(node.id)}
                onBackgroundClick={() => setSelectedNodeId(null)}
                width={graphDimensions.width}
                height={graphDimensions.height}
              />
            </div>
          </div>

          {/* Chat Interface */}
          <div
            className={`rounded-2xl overflow-hidden border border-white/10 bg-slate-900/50 backdrop-blur-sm shadow-2xl ${
              activeTab === "graph" ? "hidden lg:block" : "block"
            }`}
          >
            <ChatInterface
              messages={messages}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              onClearChat={() => {
                setMessages([]);
                setHighlightedNodes(new Set());
              }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="group relative rounded-xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative p-5 bg-slate-800/50 border border-white/10 rounded-xl backdrop-blur-sm">
              <div className="flex items-center justify-between mb-2">
                <Database className="w-5 h-5 text-blue-400" />
                <span className="text-xs font-medium text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full">
                  Nodes
                </span>
              </div>
              <p className="text-3xl font-bold text-white">
                {graphData.nodes.length}
              </p>
              <p className="text-sm text-slate-400 mt-1">Total Entities</p>
            </div>
          </div>

          <div className="group relative rounded-xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative p-5 bg-slate-800/50 border border-white/10 rounded-xl backdrop-blur-sm">
              <div className="flex items-center justify-between mb-2">
                <Workflow className="w-5 h-5 text-purple-400" />
                <span className="text-xs font-medium text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full">
                  Edges
                </span>
              </div>
              <p className="text-3xl font-bold text-white">
                {graphData.edges.length}
              </p>
              <p className="text-sm text-slate-400 mt-1">Relationships</p>
            </div>
          </div>

          <div className="group relative rounded-xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative p-5 bg-slate-800/50 border border-white/10 rounded-xl backdrop-blur-sm">
              <div className="flex items-center justify-between mb-2">
                <BarChart3 className="w-5 h-5 text-emerald-400" />
                <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  Visible
                </span>
              </div>
              <p className="text-3xl font-bold text-white">
                {filteredGraphData.nodes.length}
              </p>
              <p className="text-sm text-slate-400 mt-1">Filtered Nodes</p>
            </div>
          </div>

          <div className="group relative rounded-xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500/20 to-orange-500/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative p-5 bg-slate-800/50 border border-white/10 rounded-xl backdrop-blur-sm">
              <div className="flex items-center justify-between mb-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span className="text-xs font-medium text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                  Active
                </span>
              </div>
              <p className="text-3xl font-bold text-white">
                {highlightedNodes.size > 0
                  ? highlightedNodes.size
                  : selectedNodeId
                    ? 1
                    : 0}
              </p>
              <p className="text-sm text-slate-400 mt-1">
                {highlightedNodes.size > 0
                  ? "Highlighted"
                  : selectedNodeId
                    ? "Selected"
                    : "Highlighted"}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

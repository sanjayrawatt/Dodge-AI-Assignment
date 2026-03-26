"use client";

import { useRef, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  GraphData,
  GraphNode,
  getNodeColor,
  getNodeSize,
  getNeighbors,
  getConnectedEdges,
} from "@/lib/graph";
import {
  X,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Info,
  Database,
  GitBranch,
} from "lucide-react";

// Dynamically import ForceGraph2D to avoid SSR issues
const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), {
  ssr: false,
});

interface GraphVisualizationProps {
  graphData: GraphData;
  onNodeClick?: (node: GraphNode) => void;
  onBackgroundClick?: () => void;
  highlightedNodes?: Set<string>;
  width?: number;
  height?: number;
}

export default function GraphVisualization({
  graphData,
  onNodeClick,
  onBackgroundClick,
  highlightedNodes,
  width = 800,
  height = 600,
}: GraphVisualizationProps) {
  const fgRef = useRef<any>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
  const [zoom, setZoom] = useState(1);

  // Transform graph data for force-graph
  const graphDataTransformed = {
    nodes: graphData.nodes.map((n) => ({
      ...n,
      val: getNodeSize(n.type),
      color: highlightedNodes?.has(n.id) ? "#fbbf24" : getNodeColor(n.type),
    })),
    links: graphData.edges.map((e) => ({
      ...e,
    })),
  };

  const handleNodeClick = useCallback(
    (node: any) => {
      console.log("Node clicked:", node); // Debug log
      const graphNode = graphData.nodes.find((n) => n.id === node.id);
      console.log("Found graphNode:", graphNode); // Debug log
      if (graphNode) {
        setSelectedNode(graphNode);
        onNodeClick?.(graphNode);
      }
    },
    [graphData.nodes, onNodeClick],
  );

  const handleBackgroundClick = useCallback(() => {
    setSelectedNode(null);
    onBackgroundClick?.();
  }, [onBackgroundClick]);

  const zoomIn = () => {
    if (fgRef.current) {
      fgRef.current.zoom(zoom * 1.2);
      setZoom(zoom * 1.2);
    }
  };

  const zoomOut = () => {
    if (fgRef.current) {
      fgRef.current.zoom(zoom * 0.8);
      setZoom(zoom * 0.8);
    }
  };

  const resetZoom = () => {
    if (fgRef.current) {
      fgRef.current.zoomToFit(400);
      setZoom(1);
    }
  };

  // Paint node with custom styling
  const nodeCanvasObject = (
    node: any,
    ctx: CanvasRenderingContext2D,
    globalScale: number,
  ) => {
    const label = node.label;
    const fontSize = 12 / globalScale;
    ctx.font = `${fontSize}px Inter, system-ui, sans-serif`;

    // Glow effect for highlighted nodes
    if (highlightedNodes?.has(node.id)) {
      ctx.shadowColor = "#fbbf24";
      ctx.shadowBlur = 15;
    } else {
      ctx.shadowColor = node.color;
      ctx.shadowBlur = 8;
    }

    // Draw node circle
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.val, 0, 2 * Math.PI, false);
    ctx.fillStyle = node.color;
    ctx.fill();

    // Draw border for selected or hovered node
    if (selectedNode?.id === node.id || hoveredNode?.id === node.id) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2 / globalScale;
      ctx.stroke();
    }

    // Reset shadow
    ctx.shadowBlur = 0;

    // Draw label with background
    const textWidth = ctx.measureText(label).width;
    const padding = fontSize * 0.3;

    // Label background
    ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
    ctx.fillRect(
      node.x - textWidth / 2 - padding,
      node.y + node.val + fontSize * 0.3,
      textWidth + padding * 2,
      fontSize + padding,
    );

    // Label text
    ctx.fillStyle = "#e2e8f0";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(label, node.x, node.y + node.val + fontSize * 0.5);
  };

  // Get neighbors for selected node
  const neighbors = selectedNode
    ? getNeighbors(graphData, selectedNode.id)
    : [];

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Controls */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <button
          onClick={zoomIn}
          className="p-2.5 bg-slate-800/80 backdrop-blur-sm rounded-xl border border-white/10 hover:bg-slate-700/80 transition-all shadow-lg group"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
        </button>
        <button
          onClick={zoomOut}
          className="p-2.5 bg-slate-800/80 backdrop-blur-sm rounded-xl border border-white/10 hover:bg-slate-700/80 transition-all shadow-lg group"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
        </button>
        <button
          onClick={resetZoom}
          className="p-2.5 bg-slate-800/80 backdrop-blur-sm rounded-xl border border-white/10 hover:bg-slate-700/80 transition-all shadow-lg group"
          title="Fit to Screen"
        >
          <Maximize2 className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
        </button>
      </div>

      {/* Legend - positioned at top-left below zoom controls */}
      <div className="absolute top-40 left-4 z-20 bg-slate-800/90 backdrop-blur-sm rounded-lg border border-white/10 p-2.5 shadow-xl">
        <h4 className="text-[10px] font-semibold text-slate-400 mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
          <Database className="w-3 h-3" />
          Node Types
        </h4>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: "#3b82f6" }}
            />
            <span className="text-[10px] text-slate-300">Customer</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: "#10b981" }}
            />
            <span className="text-[10px] text-slate-300">Product</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: "#f59e0b" }}
            />
            <span className="text-[10px] text-slate-300">Sales Order</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: "#8b5cf6" }}
            />
            <span className="text-[10px] text-slate-300">Delivery</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: "#ef4444" }}
            />
            <span className="text-[10px] text-slate-300">Billing</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: "#06b6d4" }}
            />
            <span className="text-[10px] text-slate-300">Payment</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: "#84cc16" }}
            />
            <span className="text-[10px] text-slate-300">Journal</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: "#6366f1" }}
            />
            <span className="text-[10px] text-slate-300">Plant</span>
          </div>
        </div>
      </div>

      {/* Node Details Panel */}
      {selectedNode && (
        <div className="absolute top-4 right-4 z-10 bg-slate-800/90 backdrop-blur-sm rounded-xl border border-white/10 p-3 w-64 max-h-[70%] overflow-y-auto shadow-2xl">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Info className="w-3.5 h-3.5 text-blue-400" />
              Node Details
            </h3>
            <button
              onClick={() => setSelectedNode(null)}
              className="p-1 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>

          <div className="space-y-2">
            <div className="p-2 bg-slate-900/50 rounded-lg border border-white/5">
              <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                ID
              </span>
              <p className="text-xs text-white font-mono mt-0.5">
                {selectedNode.id}
              </p>
            </div>

            <div className="p-2 bg-slate-900/50 rounded-lg border border-white/5">
              <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                Type
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    backgroundColor: getNodeColor(selectedNode.type),
                  }}
                />
                <p className="text-xs text-white capitalize">
                  {selectedNode.type.replace(/([A-Z])/g, " $1").trim()}
                </p>
              </div>
            </div>

            {/* Dynamic data display */}
            <div className="p-2 bg-slate-900/50 rounded-lg border border-white/5">
              <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                Properties
              </span>
              <div className="mt-1 space-y-1">
                {Object.entries(selectedNode.data)
                  .filter(([key]) => !["id"].includes(key))
                  .map(([key, value]) => (
                    <div key={key} className="flex justify-between text-xs">
                      <span className="text-slate-400 capitalize">
                        {key.replace(/([A-Z])/g, " $1").trim()}
                      </span>
                      <span className="text-white font-medium">
                        {typeof value === "number"
                          ? value.toLocaleString()
                          : String(value)}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            {/* Connected nodes */}
            {neighbors.length > 0 && (
              <div className="p-2 bg-slate-900/50 rounded-lg border border-white/5">
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <GitBranch className="w-2.5 h-2.5" />
                  Connected ({neighbors.length})
                </span>
                <div className="mt-1 space-y-1 max-h-28 overflow-y-auto">
                  {neighbors.map((neighbor) => (
                    <div
                      key={neighbor.id}
                      className="flex items-center gap-1.5 p-1.5 hover:bg-white/5 rounded cursor-pointer transition-colors group"
                      onClick={() => setSelectedNode(neighbor)}
                    >
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: getNodeColor(neighbor.type) }}
                      />
                      <span className="text-xs text-slate-300 truncate flex-1 group-hover:text-white transition-colors">
                        {neighbor.label}
                      </span>
                      <span className="text-xs text-slate-500">
                        {neighbor.type.replace(/([A-Z])/g, " $1").trim()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Force Graph */}
      <ForceGraph2D
        ref={fgRef}
        graphData={graphDataTransformed}
        nodeColor={(node: any) => node.color}
        nodeVal={(node: any) => (node.val || 5) * 2}
        nodeRelSize={4}
        nodeCanvasObjectMode={() => "after"}
        nodeCanvasObject={(
          node: any,
          ctx: CanvasRenderingContext2D,
          globalScale: number,
        ) => {
          // Draw label AFTER the default node (so clicks still work on default node)
          const label = node.label;
          const fontSize = Math.max(10 / globalScale, 3);
          const nodeRadius = ((node.val || 5) * 2 * 4) / 2; // Match the visual radius

          ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
          const textWidth = ctx.measureText(label).width;
          const padding = 4;

          // Label background
          ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
          ctx.beginPath();
          ctx.roundRect(
            node.x - textWidth / 2 - padding,
            node.y + nodeRadius + 3,
            textWidth + padding * 2,
            fontSize + 6,
            3,
          );
          ctx.fill();

          // Label text
          ctx.fillStyle = "#f1f5f9";
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.fillText(label, node.x, node.y + nodeRadius + 6);
        }}
        linkDirectionalArrowLength={5}
        linkDirectionalArrowRelPos={1}
        linkCurvature={0.1}
        linkWidth={1.2}
        linkColor={() => "rgba(100, 116, 139, 0.5)"}
        linkDirectionalParticles={1}
        linkDirectionalParticleWidth={2}
        linkDirectionalParticleColor={() => "rgba(56, 189, 248, 0.7)"}
        onNodeClick={handleNodeClick}
        onBackgroundClick={handleBackgroundClick}
        onNodeHover={(node: any) =>
          setHoveredNode(
            node ? graphData.nodes.find((n) => n.id === node.id) || null : null,
          )
        }
        width={width}
        height={height}
        backgroundColor="#0f172a"
        warmupTicks={100}
        cooldownTicks={100}
        enableNodeDrag={true}
      />
    </div>
  );
}

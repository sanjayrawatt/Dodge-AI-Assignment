// Graph data model and utilities

export interface GraphNode {
  id: string;
  type: 'customer' | 'product' | 'salesOrder' | 'salesOrderItem' | 'delivery' | 'billing' | 'payment' | 'journalEntry' | 'plant' | 'address';
  label: string;
  data: Record<string, any>;
}

export interface GraphEdge {
  source: string;
  target: string;
  type: string;
  label?: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

import {
  customers,
  products,
  salesOrders,
  salesOrderItems,
  deliveries,
  billingDocuments,
  payments,
  journalEntries,
  plants,
  addresses,
  Customer,
  Product,
  SalesOrder,
  SalesOrderItem,
  Delivery,
  BillingDocument,
  Payment,
  JournalEntry,
  Plant,
  Address,
} from '@/data/mockData';

// Build the complete graph from mock data
export function buildGraph(): GraphData {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  // Add Customer nodes
  customers.forEach((customer: Customer) => {
    nodes.push({
      id: customer.id,
      type: 'customer',
      label: customer.name,
      data: customer,
    });
  });

  // Add Address nodes and edges
  addresses.forEach((address: Address) => {
    nodes.push({
      id: address.id,
      type: 'address',
      label: `${address.city}, ${address.country}`,
      data: address,
    });
  });

  // Customer → Address edges
  customers.forEach((customer: Customer) => {
    edges.push({
      source: customer.id,
      target: customer.addressId,
      type: 'HAS_ADDRESS',
      label: 'has address',
    });
  });

  // Add Product nodes
  products.forEach((product: Product) => {
    nodes.push({
      id: product.id,
      type: 'product',
      label: product.name,
      data: product,
    });
  });

  // Add Plant nodes
  plants.forEach((plant: Plant) => {
    nodes.push({
      id: plant.id,
      type: 'plant',
      label: plant.name,
      data: plant,
    });
  });

  // Add Sales Order nodes
  salesOrders.forEach((order: SalesOrder) => {
    nodes.push({
      id: order.id,
      type: 'salesOrder',
      label: order.id,
      data: order,
    });
    
    // Customer → Sales Order edges
    edges.push({
      source: order.customerId,
      target: order.id,
      type: 'PLACED_ORDER',
      label: 'placed order',
    });
  });

  // Add Sales Order Item nodes and edges
  salesOrderItems.forEach((item: SalesOrderItem) => {
    const itemId = item.id;
    nodes.push({
      id: itemId,
      type: 'salesOrderItem',
      label: `Item: ${item.quantity}x`,
      data: item,
    });
    
    // Sales Order → Sales Order Item edges
    edges.push({
      source: item.orderId,
      target: itemId,
      type: 'CONTAINS',
      label: 'contains',
    });
    
    // Sales Order Item → Product edges
    edges.push({
      source: itemId,
      target: item.productId,
      type: 'FOR_PRODUCT',
      label: 'for product',
    });
  });

  // Add Delivery nodes and edges
  deliveries.forEach((delivery: Delivery) => {
    nodes.push({
      id: delivery.id,
      type: 'delivery',
      label: delivery.id,
      data: delivery,
    });
    
    // Sales Order → Delivery edges
    edges.push({
      source: delivery.orderId,
      target: delivery.id,
      type: 'FULFILLED_BY',
      label: 'fulfilled by',
    });
    
    // Delivery → Plant edges
    edges.push({
      source: delivery.id,
      target: delivery.plantId,
      type: 'SHIPPED_FROM',
      label: 'shipped from',
    });
  });

  // Add Billing Document nodes and edges
  billingDocuments.forEach((billing: BillingDocument) => {
    nodes.push({
      id: billing.id,
      type: 'billing',
      label: billing.id,
      data: billing,
    });
    
    // Sales Order → Billing edges
    edges.push({
      source: billing.orderId,
      target: billing.id,
      type: 'BILLED_AS',
      label: 'billed as',
    });
    
    // Delivery → Billing edges
    edges.push({
      source: billing.deliveryId,
      target: billing.id,
      type: 'BILLED_FOR',
      label: 'billed for',
    });
  });

  // Add Payment nodes and edges
  payments.forEach((payment: Payment) => {
    nodes.push({
      id: payment.id,
      type: 'payment',
      label: payment.id,
      data: payment,
    });
    
    // Billing → Payment edges
    edges.push({
      source: payment.billingId,
      target: payment.id,
      type: 'PAID_BY',
      label: 'paid by',
    });
  });

  // Add Journal Entry nodes and edges
  journalEntries.forEach((entry: JournalEntry) => {
    const entryId = entry.id;
    nodes.push({
      id: entryId,
      type: 'journalEntry',
      label: entry.id,
      data: entry,
    });
    
    // Billing → Journal Entry edges
    edges.push({
      source: entry.billingId,
      target: entryId,
      type: 'RECORDED_IN',
      label: 'recorded in',
    });
  });

  return { nodes, edges };
}

// Get node color based on type
export function getNodeColor(type: GraphNode['type']): string {
  const colors: Record<string, string> = {
    customer: '#3b82f6',      // blue
    product: '#10b981',       // green
    salesOrder: '#f59e0b',    // amber
    salesOrderItem: '#fbbf24', // amber light
    delivery: '#8b5cf6',      // violet
    billing: '#ef4444',       // red
    payment: '#06b6d4',       // cyan
    journalEntry: '#84cc16',  // lime
    plant: '#6366f1',         // indigo
    address: '#6b7280',       // gray
  };
  return colors[type] || '#9ca3af';
}

// Get node size based on type
export function getNodeSize(type: GraphNode['type']): number {
  const sizes: Record<string, number> = {
    customer: 8,
    product: 6,
    salesOrder: 10,
    salesOrderItem: 4,
    delivery: 8,
    billing: 8,
    payment: 6,
    journalEntry: 5,
    plant: 7,
    address: 5,
  };
  return sizes[type] || 6;
}

// Filter graph by node type
export function filterGraphByType(graph: GraphData, types: GraphNode['type'][]): GraphData {
  const filteredNodes = graph.nodes.filter(n => types.includes(n.type));
  const nodeIds = new Set(filteredNodes.map(n => n.id));
  const filteredEdges = graph.edges.filter(e => nodeIds.has(e.source) && nodeIds.has(e.target));
  return { nodes: filteredNodes, edges: filteredEdges };
}

// Get neighbors of a node
export function getNeighbors(graph: GraphData, nodeId: string): GraphNode[] {
  const neighborIds = new Set<string>();
  graph.edges.forEach(edge => {
    if (edge.source === nodeId) neighborIds.add(edge.target);
    if (edge.target === nodeId) neighborIds.add(edge.source);
  });
  return graph.nodes.filter(n => neighborIds.has(n.id));
}

// Get connected edges for a node
export function getConnectedEdges(graph: GraphData, nodeId: string): GraphEdge[] {
  return graph.edges.filter(e => e.source === nodeId || e.target === nodeId);
}

// Search nodes by label or data
export function searchNodes(graph: GraphData, query: string): GraphNode[] {
  const lowerQuery = query.toLowerCase();
  return graph.nodes.filter(n => 
    n.label.toLowerCase().includes(lowerQuery) ||
    JSON.stringify(n.data).toLowerCase().includes(lowerQuery)
  );
}

// Get subgraph for a specific order flow
export function getOrderFlowSubgraph(graph: GraphData, orderId: string): GraphData {
  const orderNode = graph.nodes.find(n => n.id === orderId && n.type === 'salesOrder');
  if (!orderNode) return { nodes: [], edges: [] };

  const includedNodes = new Set<string>([orderId]);
  const includedEdges: GraphEdge[] = [];

  // Find all connected nodes recursively
  const queue = [orderId];
  while (queue.length > 0) {
    const currentId = queue.shift()!;
    
    graph.edges.forEach(edge => {
      if (edge.source === currentId && !includedNodes.has(edge.target)) {
        includedNodes.add(edge.target);
        includedEdges.push(edge);
        queue.push(edge.target);
      } else if (edge.target === currentId && !includedNodes.has(edge.source)) {
        includedNodes.add(edge.source);
        includedEdges.push(edge);
        queue.push(edge.source);
      }
    });
  }

  return {
    nodes: graph.nodes.filter(n => includedNodes.has(n.id)),
    edges: includedEdges,
  };
}

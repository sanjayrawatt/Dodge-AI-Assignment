// LLM Query Engine with Guardrails
import { GoogleGenerativeAI } from '@google/generative-ai';
import { GraphData, GraphNode } from './graph';
import {
  getProductsWithMostBillings,
  traceFullFlow,
  findIncompleteFlows,
  getCustomerById,
  getOrderById,
  salesOrders,
  customers,
  deliveries,
  billingDocuments,
  payments,
  products,
} from '@/data/mockData';

// Initialize Gemini (free tier)
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || '');

export interface QueryResult {
  answer: string;
  highlightedNodes: string[];
  isGuardrailTriggered: boolean;
}

// Domain keywords for guardrail detection
const DOMAIN_KEYWORDS = [
  'order', 'delivery', 'billing', 'invoice', 'payment', 'customer', 'product',
  'sales', 'purchase', 'shipment', 'plant', 'journal', 'entry', 'flow',
  'trace', 'revenue', 'amount', 'price', 'quantity', 'status', 'date',
  'acme', 'techstart', 'global', 'innovation', 'enterprise',
  'laptop', 'mouse', 'keyboard', 'monitor', 'webcam', 'desk',
  'SO', 'DEL', 'BILL', 'PAY', 'JE', 'CUST', 'PROD', 'PLANT'
];

// Off-topic keywords
const OFF_TOPIC_KEYWORDS = [
  'weather', 'news', 'sports', 'politics', 'movie', 'music', 'game',
  'recipe', 'joke', 'story', 'poem', 'essay', 'write', 'create',
  'hello', 'hi', 'hey', 'how are you', 'what\'s up', 'good morning',
  'capital', 'president', 'country', 'history', 'science', 'math',
  'code', 'program', 'javascript', 'python', 'help me with',
  'explain', 'what is', 'who is', 'when did', 'where is'
];

// Check if query is within domain
function isDomainQuery(query: string): boolean {
  const lowerQuery = query.toLowerCase();
  
  // Check for off-topic keywords
  const hasOffTopic = OFF_TOPIC_KEYWORDS.some(keyword => 
    lowerQuery.includes(keyword.toLowerCase())
  );
  
  if (hasOffTopic) {
    // Double-check if it's actually about our domain
    const hasDomain = DOMAIN_KEYWORDS.some(keyword =>
      lowerQuery.includes(keyword.toLowerCase())
    );
    return hasDomain;
  }
  
  return true;
}

// Extract entity IDs from query
function extractEntityIds(query: string): string[] {
  const ids: string[] = [];
  const patterns = [
    /\b(SO\d{3,})\b/gi,      // Sales Orders
    /\b(DEL\d{3,})\b/gi,     // Deliveries
    /\b(BILL\d{3,})\b/gi,    // Billing Documents
    /\b(PAY\d{3,})\b/gi,     // Payments
    /\b(JE\d{3,})\b/gi,      // Journal Entries
    /\b(CUST\d{3,})\b/gi,    // Customers
    /\b(PROD\d{3,})\b/gi,    // Products
    /\b(PLANT\d{3,})\b/gi,   // Plants
  ];
  
  patterns.forEach(pattern => {
    const matches = query.match(pattern);
    if (matches) {
      ids.push(...matches);
    }
  });
  
  return [...new Set(ids)];
}

// Extract customer name from query
function extractCustomerName(query: string): string | null {
  const customerNames = ['Acme Corp', 'TechStart Inc', 'Global Solutions', 'Innovation Labs', 'Enterprise Co'];
  const lowerQuery = query.toLowerCase();
  
  for (const name of customerNames) {
    if (lowerQuery.includes(name.toLowerCase())) {
      return name;
    }
  }
  return null;
}

// Execute structured query based on query type
function executeStructuredQuery(query: string): { answer: string; highlightedNodes: string[] } {
  const lowerQuery = query.toLowerCase();
  const highlightedNodes: string[] = [];
  
  // Query: Products with most billing documents
  if (lowerQuery.includes('product') && (lowerQuery.includes('billing') || lowerQuery.includes('bill')) && (lowerQuery.includes('most') || lowerQuery.includes('highest') || lowerQuery.includes('number'))) {
    const result = getProductsWithMostBillings();
    if (result.length === 0) {
      return { answer: 'No billing documents found in the system.', highlightedNodes: [] };
    }
    
    const topProducts = result.slice(0, 5);
    const answer = `Products with the most billing documents:\n\n` +
      topProducts.map((p, i) => `${i + 1}. ${p.product.name} (${p.product.category}) - ${p.count} billing document(s)`).join('\n');
    
    topProducts.forEach(p => highlightedNodes.push(p.product.id));
    return { answer, highlightedNodes };
  }
  
  // Query: Trace full flow
  if (lowerQuery.includes('trace') || lowerQuery.includes('flow') || lowerQuery.includes('full')) {
    const entityIds = extractEntityIds(query);
    
    for (const id of entityIds) {
      if (id.startsWith('SO')) {
        const flow = traceFullFlow(id);
        highlightedNodes.push(id);
        if (flow.delivery) highlightedNodes.push(flow.delivery.id);
        if (flow.billing) highlightedNodes.push(flow.billing.id);
        if (flow.payment) highlightedNodes.push(flow.payment.id);
        if (flow.journals) flow.journals.forEach(j => highlightedNodes.push(j.id));
        
        let answer = `Full flow for Sales Order ${id}:\n\n`;
        answer += `📦 Sales Order: ${id}\n`;
        answer += `   Status: ${flow.order?.status || 'N/A'}\n`;
        answer += `   Amount: $${flow.order?.totalAmount.toLocaleString() || 'N/A'}\n\n`;
        
        if (flow.delivery) {
          answer += `🚚 Delivery: ${flow.delivery.id}\n`;
          answer += `   Date: ${flow.delivery.deliveryDate}\n`;
          answer += `   Status: ${flow.delivery.status}\n`;
          answer += `   Plant: ${flow.delivery.plantId}\n\n`;
        } else {
          answer += `🚚 Delivery: Not found\n\n`;
        }
        
        if (flow.billing) {
          answer += `📄 Billing: ${flow.billing.id}\n`;
          answer += `   Date: ${flow.billing.billingDate}\n`;
          answer += `   Amount: $${flow.billing.amount.toLocaleString()}\n`;
          answer += `   Status: ${flow.billing.status}\n\n`;
        } else {
          answer += `📄 Billing: Not found\n\n`;
        }
        
        if (flow.payment) {
          answer += `💳 Payment: ${flow.payment.id}\n`;
          answer += `   Date: ${flow.payment.paymentDate}\n`;
          answer += `   Amount: $${flow.payment.amount.toLocaleString()}\n`;
          answer += `   Method: ${flow.payment.method}\n\n`;
        } else {
          answer += `💳 Payment: Not found\n\n`;
        }
        
        if (flow.journals.length > 0) {
          answer += `📒 Journal Entries:\n`;
          flow.journals.forEach(je => {
            answer += `   ${je.id}: Debit $${je.debit.toLocaleString()}, Credit $${je.credit.toLocaleString()} (${je.account})\n`;
          });
        } else {
          answer += `📒 Journal Entries: Not found`;
        }
        
        return { answer, highlightedNodes };
      }
      
      if (id.startsWith('BILL')) {
        const billing = billingDocuments.find(b => b.id === id);
        if (billing) {
          highlightedNodes.push(id);
          const flow = traceFullFlow(billing.orderId);
          highlightedNodes.push(billing.orderId);
          if (flow.delivery) highlightedNodes.push(flow.delivery.id);
          if (flow.payment) highlightedNodes.push(flow.payment.id);
          if (flow.journals) flow.journals.forEach(j => highlightedNodes.push(j.id));
          
          let answer = `Full flow for Billing Document ${id}:\n\n`;
          answer += `📄 Billing: ${id}\n`;
          answer += `   Order: ${billing.orderId}\n`;
          answer += `   Amount: $${billing.amount.toLocaleString()}\n\n`;
          answer += `📦 Sales Order: ${billing.orderId}\n`;
          answer += `   Status: ${flow.order?.status || 'N/A'}\n\n`;
          
          if (flow.delivery) {
            answer += `🚚 Delivery: ${flow.delivery.id}\n`;
            answer += `   Date: ${flow.delivery.deliveryDate}\n\n`;
          }
          
          if (flow.payment) {
            answer += `💳 Payment: ${flow.payment.id}\n`;
            answer += `   Amount: $${flow.payment.amount.toLocaleString()}\n\n`;
          }
          
          if (flow.journals.length > 0) {
            answer += `📒 Journal Entries:\n`;
            flow.journals.forEach(je => {
              answer += `   ${je.id}: ${je.account}\n`;
            });
          }
          
          return { answer, highlightedNodes };
        }
      }
    }
  }
  
  // Query: Incomplete flows
  if (lowerQuery.includes('incomplete') || (lowerQuery.includes('broken') && lowerQuery.includes('flow'))) {
    const incomplete = findIncompleteFlows();
    
    if (incomplete.length === 0) {
      return { answer: 'No incomplete flows found. All orders have complete processing.', highlightedNodes: [] };
    }
    
    incomplete.forEach(item => highlightedNodes.push(item.order.id));
    
    const answer = `Found ${incomplete.length} order(s) with incomplete flows:\n\n` +
      incomplete.map((item, i) => {
        const customer = getCustomerById(item.order.customerId);
        return `${i + 1}. ${item.order.id} (${customer?.name || 'Unknown'})\n   Issue: ${item.issue}\n   Amount: $${item.order.totalAmount.toLocaleString()}`;
      }).join('\n\n');
    
    return { answer, highlightedNodes };
  }
  
  // Query: Deliveries from a plant
  if (lowerQuery.includes('deliver') && lowerQuery.includes('plant')) {
    const plantMatch = query.match(/plant\d+/i);
    if (plantMatch) {
      const plantId = plantMatch[0].toUpperCase();
      const plantDeliveries = deliveries.filter(d => d.plantId === plantId);
      
      plantDeliveries.forEach(d => highlightedNodes.push(d.id));
      
      const answer = `Deliveries from ${plantId}:\n\n` +
        plantDeliveries.map((d, i) => {
          const order = getOrderById(d.orderId);
          const customer = order ? getCustomerById(order.customerId) : null;
          return `${i + 1}. ${d.id}\n   Order: ${d.orderId}\n   Customer: ${customer?.name || 'Unknown'}\n   Date: ${d.deliveryDate}\n   Status: ${d.status}`;
        }).join('\n\n');
      
      return { answer, highlightedNodes };
    }
  }
  
  // Query: Revenue from customer
  if (lowerQuery.includes('revenue') || lowerQuery.includes('total') || lowerQuery.includes('spent')) {
    const customerName = extractCustomerName(query);
    
    if (customerName) {
      const customer = customers.find(c => c.name.toLowerCase() === customerName.toLowerCase());
      if (customer) {
        highlightedNodes.push(customer.id);
        const customerOrders = salesOrders.filter(o => o.customerId === customer.id);
        customerOrders.forEach(o => highlightedNodes.push(o.id));
        
        const totalRevenue = customerOrders.reduce((sum, o) => sum + o.totalAmount, 0);
        const paidAmount = customerOrders
          .filter(o => o.status === 'paid')
          .reduce((sum, o) => sum + o.totalAmount, 0);
        
        const answer = `Revenue from ${customerName}:\n\n` +
          `Total Orders: ${customerOrders.length}\n` +
          `Total Revenue: $${totalRevenue.toLocaleString()}\n` +
          `Paid Amount: $${paidAmount.toLocaleString()}\n` +
          `Outstanding: $${(totalRevenue - paidAmount).toLocaleString()}\n\n` +
          `Orders:\n` +
          customerOrders.map(o => `   ${o.id}: $${o.totalAmount.toLocaleString()} (${o.status})`).join('\n');
        
        return { answer, highlightedNodes };
      }
    }
  }
  
  // Query: List all orders
  if (lowerQuery.includes('all order') || lowerQuery.includes('list order') || lowerQuery.includes('show order')) {
    salesOrders.forEach(o => highlightedNodes.push(o.id));
    
    const answer = `All Sales Orders (${salesOrders.length}):\n\n` +
      salesOrders.map((o, i) => {
        const customer = getCustomerById(o.customerId);
        return `${i + 1}. ${o.id} - ${customer?.name || 'Unknown'}\n   Amount: $${o.totalAmount.toLocaleString()} | Status: ${o.status}`;
      }).join('\n\n');
    
    return { answer, highlightedNodes };
  }
  
  // Query: List all customers
  if (lowerQuery.includes('all customer') || lowerQuery.includes('list customer') || lowerQuery.includes('show customer')) {
    customers.forEach(c => highlightedNodes.push(c.id));
    
    const answer = `All Customers (${customers.length}):\n\n` +
      customers.map((c, i) => `${i + 1}. ${c.name}\n   Email: ${c.email}\n   ID: ${c.id}`).join('\n\n');
    
    return { answer, highlightedNodes };
  }
  
  // Query: List all products
  if (lowerQuery.includes('all product') || lowerQuery.includes('list product') || lowerQuery.includes('show product')) {
    products.forEach(p => highlightedNodes.push(p.id));
    
    const answer = `All Products (${products.length}):\n\n` +
      products.map((p, i) => `${i + 1}. ${p.name} (${p.category})\n   Price: $${p.price.toLocaleString()}\n   ID: ${p.id}`).join('\n\n');
    
    return { answer, highlightedNodes };
  }
  
  // Query: Order status
  if (lowerQuery.includes('status') && extractEntityIds(query).some(id => id.startsWith('SO'))) {
    const orderIds = extractEntityIds(query).filter(id => id.startsWith('SO'));
    
    for (const orderId of orderIds) {
      const order = getOrderById(orderId);
      if (order) {
        highlightedNodes.push(orderId);
        const customer = getCustomerById(order.customerId);
        const flow = traceFullFlow(orderId);
        
        let answer = `Status of Sales Order ${orderId}:\n\n`;
        answer += `Order Status: ${order.status}\n`;
        answer += `Customer: ${customer?.name || 'Unknown'}\n`;
        answer += `Amount: $${order.totalAmount.toLocaleString()}\n`;
        answer += `Date: ${order.orderDate}\n\n`;
        
        answer += `Flow Status:\n`;
        answer += `  ✓ Order Created\n`;
        answer += flow.delivery ? `  ✓ Delivered (${flow.delivery.id})\n` : `  ✗ Not Delivered\n`;
        answer += flow.billing ? `  ✓ Billed (${flow.billing.id})\n` : `  ✗ Not Billed\n`;
        answer += flow.payment ? `  ✓ Paid (${flow.payment.id})\n` : `  ✗ Not Paid\n`;
        
        return { answer, highlightedNodes };
      }
    }
  }
  
  return { answer: '', highlightedNodes: [] };
}

// Main query function
export async function processQuery(query: string, graphData: GraphData): Promise<QueryResult> {
  // Guardrail: Check if query is domain-related
  if (!isDomainQuery(query)) {
    return {
      answer: "I'm sorry, but I can only answer questions related to the business dataset (orders, deliveries, billing, payments, customers, and products). Please ask about these topics.",
      highlightedNodes: [],
      isGuardrailTriggered: true,
    };
  }
  
  // Try structured query first
  const structuredResult = executeStructuredQuery(query);
  if (structuredResult.answer) {
    return {
      answer: structuredResult.answer,
      highlightedNodes: structuredResult.highlightedNodes,
      isGuardrailTriggered: false,
    };
  }
  
  // If no structured query matched, use LLM
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    
    const prompt = `You are a helpful assistant for a business data system. Answer the following question based on the available data about sales orders, deliveries, billing documents, payments, customers, and products.

Available data summary:
- ${salesOrders.length} Sales Orders
- ${deliveries.length} Deliveries  
- ${billingDocuments.length} Billing Documents
- ${payments.length} Payments
- ${customers.length} Customers
- ${products.length} Products

User question: ${query}

If the question cannot be answered with the available data, say so clearly. Keep your answer concise and factual. If referring to specific entities (like order IDs, customer names, etc.), list them clearly.

Respond in a helpful, professional tone.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract any entity IDs mentioned in the response for highlighting
    const highlightedNodes = extractEntityIds(text);
    
    return {
      answer: text,
      highlightedNodes,
      isGuardrailTriggered: false,
    };
  } catch (error) {
    console.error('LLM Error:', error);
    return {
      answer: "I apologize, but I'm having trouble processing your request right now. Please try again or rephrase your question.",
      highlightedNodes: [],
      isGuardrailTriggered: false,
    };
  }
}

// Check if API key is configured
export function isLLMConfigured(): boolean {
  return !!process.env.NEXT_PUBLIC_GEMINI_API_KEY;
}

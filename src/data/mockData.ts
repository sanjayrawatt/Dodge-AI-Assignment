// Mock data for the graph-based system
// Based on the task: Orders, Deliveries, Invoices, Payments, Customers, Products, Addresses

export interface Customer {
  id: string;
  name: string;
  email: string;
  addressId: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
}

export interface Address {
  id: string;
  street: string;
  city: string;
  country: string;
}

export interface SalesOrder {
  id: string;
  customerId: string;
  orderDate: string;
  status: 'pending' | 'confirmed' | 'delivered' | 'billed' | 'paid';
  totalAmount: number;
}

export interface SalesOrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface Delivery {
  id: string;
  orderId: string;
  deliveryDate: string;
  status: 'pending' | 'shipped' | 'delivered';
  plantId: string;
}

export interface BillingDocument {
  id: string;
  orderId: string;
  deliveryId: string;
  billingDate: string;
  amount: number;
  status: 'draft' | 'posted';
}

export interface Payment {
  id: string;
  billingId: string;
  paymentDate: string;
  amount: number;
  method: 'credit_card' | 'bank_transfer' | 'cash';
}

export interface JournalEntry {
  id: string;
  billingId: string;
  entryDate: string;
  debit: number;
  credit: number;
  account: string;
}

export interface Plant {
  id: string;
  name: string;
  location: string;
}

// Generate mock data
export const addresses: Address[] = [
  { id: 'addr1', street: '123 Main St', city: 'New York', country: 'USA' },
  { id: 'addr2', street: '456 Oak Ave', city: 'Los Angeles', country: 'USA' },
  { id: 'addr3', street: '789 Pine Rd', city: 'Chicago', country: 'USA' },
  { id: 'addr4', street: '321 Elm St', city: 'Houston', country: 'USA' },
  { id: 'addr5', street: '654 Maple Dr', city: 'Phoenix', country: 'USA' },
];

export const customers: Customer[] = [
  { id: 'cust1', name: 'Acme Corp', email: 'orders@acme.com', addressId: 'addr1' },
  { id: 'cust2', name: 'TechStart Inc', email: 'buy@techstart.com', addressId: 'addr2' },
  { id: 'cust3', name: 'Global Solutions', email: 'procurement@globalsol.com', addressId: 'addr3' },
  { id: 'cust4', name: 'Innovation Labs', email: 'orders@innovationlabs.com', addressId: 'addr4' },
  { id: 'cust5', name: 'Enterprise Co', email: 'buying@enterprise.com', addressId: 'addr5' },
];

export const products: Product[] = [
  { id: 'prod1', name: 'Laptop Pro X1', category: 'Electronics', price: 1299 },
  { id: 'prod2', name: 'Wireless Mouse', category: 'Accessories', price: 29 },
  { id: 'prod3', name: 'USB-C Hub', category: 'Accessories', price: 79 },
  { id: 'prod4', name: 'Monitor 27" 4K', category: 'Electronics', price: 499 },
  { id: 'prod5', name: 'Mechanical Keyboard', category: 'Accessories', price: 149 },
  { id: 'prod6', name: 'Webcam HD', category: 'Electronics', price: 89 },
  { id: 'prod7', name: 'Desk Lamp LED', category: 'Office', price: 45 },
  { id: 'prod8', name: 'Standing Desk', category: 'Furniture', price: 599 },
];

export const plants: Plant[] = [
  { id: 'plant1', name: 'East Coast Distribution', location: 'New Jersey' },
  { id: 'plant2', name: 'West Coast Hub', location: 'California' },
  { id: 'plant3', name: 'Central Warehouse', location: 'Texas' },
];

export const salesOrders: SalesOrder[] = [
  { id: 'SO001', customerId: 'cust1', orderDate: '2024-01-15', status: 'paid', totalAmount: 1427 },
  { id: 'SO002', customerId: 'cust2', orderDate: '2024-01-16', status: 'billed', totalAmount: 578 },
  { id: 'SO003', customerId: 'cust3', orderDate: '2024-01-17', status: 'delivered', totalAmount: 2206 },
  { id: 'SO004', customerId: 'cust1', orderDate: '2024-01-18', status: 'delivered', totalAmount: 89 },
  { id: 'SO005', customerId: 'cust4', orderDate: '2024-01-19', status: 'confirmed', totalAmount: 748 },
  { id: 'SO006', customerId: 'cust5', orderDate: '2024-01-20', status: 'pending', totalAmount: 1648 },
  { id: 'SO007', customerId: 'cust2', orderDate: '2024-01-21', status: 'paid', totalAmount: 178 },
  { id: 'SO008', customerId: 'cust3', orderDate: '2024-01-22', status: 'billed', totalAmount: 1348 },
  { id: 'SO009', customerId: 'cust1', orderDate: '2024-01-23', status: 'delivered', totalAmount: 599 },
  { id: 'SO010', customerId: 'cust4', orderDate: '2024-01-24', status: 'pending', totalAmount: 218 },
];

export const salesOrderItems: SalesOrderItem[] = [
  { id: 'SOI001', orderId: 'SO001', productId: 'prod1', quantity: 1, unitPrice: 1299 },
  { id: 'SOI002', orderId: 'SO001', productId: 'prod2', quantity: 2, unitPrice: 29 },
  { id: 'SOI003', orderId: 'SO001', productId: 'prod3', quantity: 1, unitPrice: 79 },
  { id: 'SOI004', orderId: 'SO002', productId: 'prod4', quantity: 1, unitPrice: 499 },
  { id: 'SOI005', orderId: 'SO002', productId: 'prod5', quantity: 1, unitPrice: 149 },
  { id: 'SOI006', orderId: 'SO003', productId: 'prod1', quantity: 1, unitPrice: 1299 },
  { id: 'SOI007', orderId: 'SO003', productId: 'prod4', quantity: 1, unitPrice: 499 },
  { id: 'SOI008', orderId: 'SO003', productId: 'prod6', quantity: 2, unitPrice: 89 },
  { id: 'SOI009', orderId: 'SO003', productId: 'prod8', quantity: 1, unitPrice: 599 },
  { id: 'SOI010', orderId: 'SO004', productId: 'prod6', quantity: 1, unitPrice: 89 },
  { id: 'SOI011', orderId: 'SO005', productId: 'prod1', quantity: 1, unitPrice: 1299 },
  { id: 'SOI012', orderId: 'SO005', productId: 'prod7', quantity: 1, unitPrice: 45 },
  { id: 'SOI013', orderId: 'SO006', productId: 'prod1', quantity: 1, unitPrice: 1299 },
  { id: 'SOI014', orderId: 'SO006', productId: 'prod4', quantity: 1, unitPrice: 499 },
  { id: 'SOI015', orderId: 'SO007', productId: 'prod2', quantity: 2, unitPrice: 29 },
  { id: 'SOI016', orderId: 'SO007', productId: 'prod3', quantity: 1, unitPrice: 79 },
  { id: 'SOI017', orderId: 'SO007', productId: 'prod6', quantity: 1, unitPrice: 89 },
  { id: 'SOI018', orderId: 'SO008', productId: 'prod1', quantity: 1, unitPrice: 1299 },
  { id: 'SOI019', orderId: 'SO008', productId: 'prod5', quantity: 1, unitPrice: 149 },
  { id: 'SOI020', orderId: 'SO009', productId: 'prod8', quantity: 1, unitPrice: 599 },
  { id: 'SOI021', orderId: 'SO010', productId: 'prod3', quantity: 2, unitPrice: 79 },
  { id: 'SOI022', orderId: 'SO010', productId: 'prod6', quantity: 1, unitPrice: 89 },
];

export const deliveries: Delivery[] = [
  { id: 'DEL001', orderId: 'SO001', deliveryDate: '2024-01-17', status: 'delivered', plantId: 'plant1' },
  { id: 'DEL002', orderId: 'SO002', deliveryDate: '2024-01-18', status: 'delivered', plantId: 'plant2' },
  { id: 'DEL003', orderId: 'SO003', deliveryDate: '2024-01-19', status: 'delivered', plantId: 'plant1' },
  { id: 'DEL004', orderId: 'SO004', deliveryDate: '2024-01-20', status: 'delivered', plantId: 'plant2' },
  { id: 'DEL005', orderId: 'SO007', deliveryDate: '2024-01-22', status: 'delivered', plantId: 'plant2' },
  { id: 'DEL006', orderId: 'SO008', deliveryDate: '2024-01-23', status: 'delivered', plantId: 'plant1' },
  { id: 'DEL007', orderId: 'SO009', deliveryDate: '2024-01-25', status: 'delivered', plantId: 'plant3' },
];

export const billingDocuments: BillingDocument[] = [
  { id: 'BILL001', orderId: 'SO001', deliveryId: 'DEL001', billingDate: '2024-01-18', amount: 1427, status: 'posted' },
  { id: 'BILL002', orderId: 'SO002', deliveryId: 'DEL002', billingDate: '2024-01-19', amount: 578, status: 'posted' },
  { id: 'BILL003', orderId: 'SO007', deliveryId: 'DEL005', billingDate: '2024-01-23', amount: 178, status: 'posted' },
  { id: 'BILL004', orderId: 'SO008', deliveryId: 'DEL006', billingDate: '2024-01-24', amount: 1348, status: 'posted' },
];

export const payments: Payment[] = [
  { id: 'PAY001', billingId: 'BILL001', paymentDate: '2024-01-20', amount: 1427, method: 'credit_card' },
  { id: 'PAY002', billingId: 'BILL003', paymentDate: '2024-01-25', amount: 178, method: 'bank_transfer' },
];

export const journalEntries: JournalEntry[] = [
  { id: 'JE001', billingId: 'BILL001', entryDate: '2024-01-18', debit: 1427, credit: 0, account: 'Accounts Receivable' },
  { id: 'JE002', billingId: 'BILL001', entryDate: '2024-01-18', debit: 0, credit: 1427, account: 'Sales Revenue' },
  { id: 'JE003', billingId: 'BILL002', entryDate: '2024-01-19', debit: 578, credit: 0, account: 'Accounts Receivable' },
  { id: 'JE004', billingId: 'BILL002', entryDate: '2024-01-19', debit: 0, credit: 578, account: 'Sales Revenue' },
  { id: 'JE005', billingId: 'BILL003', entryDate: '2024-01-23', debit: 178, credit: 0, account: 'Accounts Receivable' },
  { id: 'JE006', billingId: 'BILL003', entryDate: '2024-01-23', debit: 0, credit: 178, account: 'Sales Revenue' },
  { id: 'JE007', billingId: 'BILL004', entryDate: '2024-01-24', debit: 1348, credit: 0, account: 'Accounts Receivable' },
  { id: 'JE008', billingId: 'BILL004', entryDate: '2024-01-24', debit: 0, credit: 1348, account: 'Sales Revenue' },
];

// Helper functions to query the data
export function getOrderById(id: string): SalesOrder | undefined {
  return salesOrders.find(o => o.id === id);
}

export function getCustomerById(id: string): Customer | undefined {
  return customers.find(c => c.id === id);
}

export function getProductById(id: string): Product | undefined {
  return products.find(p => p.id === id);
}

export function getDeliveryByOrderId(orderId: string): Delivery | undefined {
  return deliveries.find(d => d.orderId === orderId);
}

export function getBillingByOrderId(orderId: string): BillingDocument | undefined {
  return billingDocuments.find(b => b.orderId === orderId);
}

export function getPaymentByBillingId(billingId: string): Payment | undefined {
  return payments.find(p => p.billingId === billingId);
}

export function getJournalEntriesByBillingId(billingId: string): JournalEntry[] {
  return journalEntries.filter(j => j.billingId === billingId);
}

export function getOrderItems(orderId: string): SalesOrderItem[] {
  return salesOrderItems.filter(item => item.orderId === orderId);
}

export function getProductsByBillingId(billingId: string): Product[] {
  const billing = billingDocuments.find(b => b.id === billingId);
  if (!billing) return [];
  const items = getOrderItems(billing.orderId);
  return items.map(item => products.find(p => p.id === item.productId)).filter(Boolean) as Product[];
}

// Trace full flow: Sales Order → Delivery → Billing → Journal Entry
export function traceFullFlow(orderId: string) {
  const order = getOrderById(orderId);
  const delivery = getDeliveryByOrderId(orderId);
  const billing = delivery ? billingDocuments.find(b => b.deliveryId === delivery.id) : undefined;
  const payment = billing ? getPaymentByBillingId(billing.id) : undefined;
  const journals = billing ? getJournalEntriesByBillingId(billing.id) : [];
  
  return {
    order,
    delivery,
    billing,
    payment,
    journals
  };
}

// Find incomplete flows
export function findIncompleteFlows() {
  const incomplete: { order: SalesOrder; issue: string }[] = [];
  
  for (const order of salesOrders) {
    const delivery = getDeliveryByOrderId(order.id);
    const billing = delivery ? billingDocuments.find(b => b.deliveryId === delivery.id) : undefined;
    const payment = billing ? getPaymentByBillingId(billing.id) : undefined;
    
    if (delivery && !billing) {
      incomplete.push({ order, issue: 'Delivered but not billed' });
    } else if (billing && !delivery) {
      incomplete.push({ order, issue: 'Billed without delivery' });
    } else if (billing && !payment) {
      incomplete.push({ order, issue: 'Billed but not paid' });
    }
  }
  
  return incomplete;
}

// Get products with most billing documents
export function getProductsWithMostBillings() {
  const productBillings: Record<string, { product: Product; count: number }> = {};
  
  for (const billing of billingDocuments) {
    const products = getProductsByBillingId(billing.id);
    for (const product of products) {
      if (!productBillings[product.id]) {
        productBillings[product.id] = { product, count: 0 };
      }
      productBillings[product.id].count++;
    }
  }
  
  return Object.values(productBillings).sort((a, b) => b.count - a.count);
}

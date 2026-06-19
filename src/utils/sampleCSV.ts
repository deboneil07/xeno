const HEADERS = [
  'order_id', 'product', 'quantity', 'price', 'phone',
  'country', 'date', 'email', 'payment_method', 'status',
]

const PRODUCTS = ['Widget Alpha', 'Gadget Beta', 'Gizmo Gamma', 'Doohickey Delta', 'Thingamajig Theta']
const PAYMENTS = ['Credit Card', 'PayPal', 'Bank Transfer', 'Cash on Delivery']
const STATUSES = ['Shipped', 'Pending', 'Delivered', 'Cancelled']

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function pad(n: number): string {
  return n.toString().padStart(2, '0')
}

function randomDate(): string {
  const d = new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1)
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
}

function quote(val: string): string {
  return val.includes(',') || val.includes('"') ? `"${val.replace(/"/g, '""')}"` : val
}

const ROWS: Record<string, string>[] = [
  // --- 35 valid rows ---
  ...Array.from({ length: 35 }, (_, i) => ({
    order_id: `ORD-${String(i + 1).padStart(3, '0')}`,
    product: pick(PRODUCTS),
    quantity: String(Math.floor(Math.random() * 10) + 1),
    price: (Math.random() * 200 + 5).toFixed(2),
    phone: Math.random() > 0.5
      ? `${Math.floor(Math.random() * 10000000 + 80000000)}`  // SG: 8 digits, starts 8/9
      : `${Math.floor(Math.random() * 1000000000 + 6000000000)}`, // IN: 10 digits, starts 6-9
    country: Math.random() > 0.5 ? 'SG' : 'IN',
    date: randomDate(),
    email: `user${i + 1}@example.com`,
    payment_method: pick(PAYMENTS),
    status: pick(STATUSES),
  })),
  // --- 15 invalid rows ---
  { order_id: 'ORD-036', product: 'Widget A', quantity: '2', price: '29.99', phone: '1234', country: 'SG', date: '15/03/2024', email: 'alice@', payment_method: 'Credit Card', status: 'Shipped' },
  { order_id: 'ORD-037', product: 'Gadget B', quantity: '1', price: '499.00', phone: '987654321', country: 'IN', date: '32/13/2024', email: 'bob@example.com', payment_method: 'PayPal', status: 'Pending' },
  { order_id: 'ORD-038', product: 'Gizmo C', quantity: '3', price: '', phone: '81234567', country: 'SG', date: '2024-03-15', email: 'carol@test', payment_method: 'Bank Transfer', status: 'Delivered' },
  { order_id: 'ORD-039', product: 'Doohickey', quantity: '-', price: '10.00', phone: '912345678', country: 'SG', date: '15/03/2024', email: 'dave@domain.com', payment_method: 'Cash', status: 'Shipped' },
  { order_id: 'ORD-040', product: 'Thingamajig', quantity: '5', price: 'abc', phone: '6012345678', country: 'IN', date: '2024/03/15', email: '', payment_method: 'Credit Card', status: 'Shipped' },
  { order_id: 'ORD-041', product: 'Widget A', quantity: '0', price: '0', phone: '88888888', country: 'SG', date: '29/02/2023', email: 'frank@example.com', payment_method: 'Credit Card', status: 'Cancelled' },
  { order_id: 'ORD-042', product: 'Gadget B', quantity: '10', price: '19.99', phone: 'SG123456', country: 'SG', date: '15/03/2024', email: 'grace@example.com', payment_method: 'PayPal', status: 'Shipped' },
  { order_id: 'ORD-043', product: 'Gizmo C', quantity: '1', price: '5000', phone: '7777777777', country: 'IN', date: '15/13/2024', email: 'invalid-email', payment_method: 'Visa', status: 'Pending' },
  { order_id: 'ORD-044', product: 'Doohickey', quantity: '3', price: '15.50', phone: '98765432', country: 'IN', date: '15/03/2024', email: 'henry@example.com', payment_method: 'Credit Card', status: 'Unknown' },
  { order_id: 'ORD-045', product: 'Thingamajig', quantity: '-1', price: '100.00', phone: 'INVALID', country: 'SG', date: '15/03/2024', email: 'iris@example.com', payment_method: 'Credit Card', status: 'Shipped' },
  { order_id: 'ORD-046', product: 'Widget A', quantity: '2', price: '', phone: '98765432', country: 'SG', date: '', email: '', payment_method: '', status: '' },
  { order_id: 'ORD-047', product: 'Gadget B', quantity: '', price: '50', phone: '12345678', country: 'SG', date: 'not-a-date', email: 'jack@example.com', payment_method: 'Credit Card', status: 'Shipped' },
  { order_id: 'ORD-048', product: 'Gizmo C', quantity: '1', price: '0.99', phone: '811111111', country: 'IN', date: '01/01/2024', email: 'kate@example.com', payment_method: 'Credit Card', status: 'Shipped' },
  { order_id: 'ORD-049', product: 'Doohickey', quantity: '4', price: '25.00', phone: '99999999', country: 'SG', date: '15/03/2024', email: 'leo@example.com', payment_method: 'Credit Card', status: 'Shipped' },
  { order_id: 'ORD-050', product: 'Thingamajig', quantity: '2', price: '75.00', phone: '7000000000', country: 'IN', date: '15/03/2024', email: 'maria@example.com', payment_method: 'Credit Card', status: 'Shipped' },
]

export function generateSampleCSV(): string {
  const lines: string[] = [HEADERS.join(',')]
  for (const row of ROWS) {
    lines.push(HEADERS.map(h => quote(row[h] ?? '')).join(','))
  }
  return lines.join('\n')
}

export { HEADERS }

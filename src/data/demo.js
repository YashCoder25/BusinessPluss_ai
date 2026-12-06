// Static demo data modeled after NovaCore Technologies Pvt. Ltd. (FY 2024-2026).
// Quarterly figures are in ₹ lakh. 12 quarters sum to ₹4.82 Cr revenue and 24.6% net margin.

export const COMPANY = 'NovaCore Technologies Pvt. Ltd.'

export const KPIS = [
  { id: 'revenue', label: 'Total Revenue', value: '₹4.82 Cr', trend: '+28.9% vs FY 2025', tone: 'good' },
  { id: 'margin', label: 'Net Profit Margin', value: '24.6%', trend: '+0.5 pts vs FY 2025', tone: 'good' },
  { id: 'customers', label: 'Active Customers', value: '1,240', trend: '+9.7% vs last year', tone: 'good' },
  { id: 'outstanding', label: 'Outstanding Payments', value: '₹15.0 L', trend: '2 orders · 1 overdue', tone: 'bad' },
]

export const PRODUCTS = [
  { name: 'PulseERP Suite', share: 27, revenue: '₹1.30 Cr' },
  { name: 'NovaCloud Hosting', share: 19, revenue: '₹0.92 Cr' },
  { name: 'InsightBI Analytics', share: 15, revenue: '₹0.72 Cr' },
  { name: 'NovaPay Gateway', share: 14, revenue: '₹0.67 Cr' },
  { name: 'AutoFlow RPA', share: 12, revenue: '₹0.58 Cr' },
  { name: 'Other', share: 13, revenue: '₹0.63 Cr' },
]

export const QUARTERS = [
  { label: "Q1 '24", revenue: 26, expenses: 22 },
  { label: "Q2 '24", revenue: 28, expenses: 23 },
  { label: "Q3 '24", revenue: 31, expenses: 24 },
  { label: "Q4 '24", revenue: 33, expenses: 25.4 },
  { label: "Q1 '25", revenue: 36, expenses: 27.5 },
  { label: "Q2 '25", revenue: 38, expenses: 28.5 },
  { label: "Q3 '25", revenue: 41, expenses: 30 },
  { label: "Q4 '25", revenue: 44, expenses: 32 },
  { label: "Q1 '26", revenue: 46, expenses: 36 },
  { label: "Q2 '26", revenue: 49, expenses: 37 },
  { label: "Q3 '26", revenue: 52, expenses: 38 },
  { label: "Q4 '26", revenue: 58, expenses: 40 },
]

export const ORDERS = [
  { id: 'ORD-2418', customer: 'Arvind Textiles Ltd.', product: 'PulseERP Suite', amount: '₹18.5 L', status: 'Paid' },
  { id: 'ORD-2417', customer: 'Sunrise Diamonds Pvt. Ltd.', product: 'NovaCloud Hosting', amount: '₹4.2 L', status: 'Paid' },
  { id: 'ORD-2416', customer: 'Kaveri Logistics', product: 'AutoFlow RPA', amount: '₹12.2 L', status: 'Pending' },
  { id: 'ORD-2415', customer: 'Meridian Pharma', product: 'InsightBI Analytics', amount: '₹9.6 L', status: 'Paid' },
  { id: 'ORD-2414', customer: 'Tapi Exports', product: 'NovaPay Gateway', amount: '₹2.8 L', status: 'Overdue' },
]

// ---------------------------------------------------------------------------
// Chat assistant for the demo. Answers are computed from the static data above.
// ---------------------------------------------------------------------------

export const SUGGESTIONS = [
  'What is my total revenue?',
  'How is my profit margin?',
  'Show quarterly revenue vs expenses',
  'Show my recent orders',
  'Which payments are overdue?',
  'Which product earns the most?',
]

export const lakh = (v) => (v >= 100 ? `₹${(v / 100).toFixed(2)} Cr` : `₹${Number.isInteger(v) ? v : v.toFixed(1)} L`)
const pct = (v) => `${v.toFixed(1)}%`
const sum = (arr, k) => arr.reduce((a, q) => a + q[k], 0)

export const YEARS = ['24', '25', '26'].map((yy) => {
  const qs = QUARTERS.filter((q) => q.label.endsWith(`'${yy}`))
  const revenue = sum(qs, 'revenue')
  const expenses = sum(qs, 'expenses')
  return { fy: `FY 20${yy}`, revenue, expenses, margin: ((revenue - expenses) / revenue) * 100 }
})

const TOTAL_REV = sum(QUARTERS, 'revenue')
const TOTAL_EXP = sum(QUARTERS, 'expenses')
const NET = TOTAL_REV - TOTAL_EXP

const yearTable = {
  headers: ['Year', 'Revenue', 'Expenses', 'Net margin'],
  rows: YEARS.map((y) => [y.fy, lakh(y.revenue), lakh(y.expenses), pct(y.margin)]),
}

const INTENTS = [
  {
    match: /overdue|pending|outstanding|unpaid|payment/,
    answer: () => ({
      text: 'Two orders are not fully settled, with ₹15.0 L outstanding in total. The overdue one needs follow-up first.',
      table: {
        headers: ['Order', 'Customer', 'Amount', 'Status'],
        rows: ORDERS.filter((o) => o.status !== 'Paid').map((o) => [o.id, o.customer, o.amount, o.status]),
      },
    }),
  },
  {
    match: /growth|grew|grow|increase/,
    answer: () => ({
      text: `Revenue grew from ${lakh(YEARS[0].revenue)} in FY 2024 to ${lakh(YEARS[2].revenue)} in FY 2026, and net margin improved from ${pct(YEARS[0].margin)} to ${pct(YEARS[2].margin)} over the same period.`,
      table: yearTable,
    }),
  },
  {
    match: /quarter|trend|compare|versus|\bvs\b/,
    answer: () => ({
      text: "Here is the year-by-year view. Revenue rose every quarter, from ₹26 L in Q1 '24 to ₹58 L in Q4 '26, and expenses grew more slowly. The chart below shows all 12 quarters.",
      table: yearTable,
    }),
  },
  {
    match: /margin|profit|earn(ed|ing)s?\b/,
    answer: () => ({
      text: `Net profit margin is 24.6% across FY 2024 – FY 2026: ${lakh(NET)} net profit on ${lakh(TOTAL_REV)} revenue. Margin has improved every year.`,
      table: yearTable,
    }),
  },
  {
    match: /expense|cost|spend/,
    answer: () => ({
      text: `Total expenses are ${lakh(TOTAL_EXP)}, which is ${pct((TOTAL_EXP / TOTAL_REV) * 100)} of revenue. Spend is rising more slowly than sales.`,
      table: yearTable,
    }),
  },
  {
    match: /product/,
    answer: () => ({
      text: 'PulseERP Suite is the largest earner, contributing about 27% of revenue. The top three products bring in over 60% of the total.',
      table: {
        headers: ['Product', 'Share', 'Revenue'],
        rows: [
          ['PulseERP Suite', '27%', '₹1.30 Cr'],
          ['NovaCloud Hosting', '19%', '₹0.92 Cr'],
          ['InsightBI Analytics', '15%', '₹0.72 Cr'],
        ],
      },
    }),
  },
  {
    match: /order|top customer|biggest|largest|recent|latest/,
    answer: () => ({
      text: 'These are your five most recent orders. The largest is ₹18.5 L from Arvind Textiles Ltd.',
      table: { headers: ['Order', 'Customer', 'Amount', 'Status'], rows: ORDERS.map((o) => [o.id, o.customer, o.amount, o.status]) },
    }),
  },
  {
    match: /customer|client/,
    answer: () => ({
      text: 'You have 1,240 active customers, meaning they were billed in the last 90 days. That is up 9.7% from last year.',
    }),
  },
  {
    match: /revenue|sales|income|turnover/,
    answer: () => ({
      text: `Total revenue is ${lakh(TOTAL_REV)} for FY 2024 – FY 2026. Your best quarter was Q4 '26 at ₹58 L.`,
    }),
  },
]

export const GREETING =
  "Hi! I'm the BusinessPulse assistant. Ask me about this sample company in plain English, with no SQL needed. Pick a question below or type your own."

export const FALLBACK = {
  text: 'I can answer questions about revenue, expenses, profit margin, orders, customers, payments and products in this demo workspace. Try one of the suggested questions.',
}

export function answerQuestion(q) {
  const t = q.toLowerCase()
  const hit = INTENTS.find((i) => i.match.test(t))
  return hit ? hit.answer() : FALLBACK
}

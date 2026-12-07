// Sample workspaces for the demo. All figures are fictional and in ₹ lakh unless stated.
// Quarterly series cover FY 2024 – FY 2026 (12 quarters). Everything shown on the
// dashboard and in the chat assistant is derived from these definitions.

export const QUARTER_LABELS = ["Q1 '24", "Q2 '24", "Q3 '24", "Q4 '24", "Q1 '25", "Q2 '25", "Q3 '25", "Q4 '25", "Q1 '26", "Q2 '26", "Q3 '26", "Q4 '26"]
const INVOICE_LABELS = QUARTER_LABELS.slice(6)

export const lakh = (v) => (v >= 100 ? `₹${(v / 100).toFixed(2)} Cr` : `₹${Number.isInteger(v) ? v : v.toFixed(1)} L`)
const lakh1 = (v) => (v >= 100 ? lakh(v) : `₹${v.toFixed(1)} L`)
export const pct = (v) => `${v.toFixed(1)}%`
const sum = (a) => a.reduce((x, y) => x + y, 0)

const DEFS = [
  {
    id: 'software', label: 'Software company', icon: 'Laptop',
    company: 'NovaCore Technologies Pvt. Ltd.', blurb: 'Software products and IT services',
    rev: [26, 28, 31, 33, 36, 38, 41, 44, 46, 49, 52, 58],
    exp: [22, 23, 24, 25.4, 27.5, 28.5, 30, 32, 36, 37, 38, 40],
    customers: { label: 'Active Customers', value: '1,240', note: 'Billed in the last 90 days' },
    avg: { label: 'Average Order Value', note: 'Across recent orders' },
    itemLabel: 'Product', orderNoun: 'orders', idPrefix: 'ORD',
    distTitle: 'Revenue by product', distNoun: 'product', topQ: 'Which product earns the most?',
    dist: [['PulseERP Suite', 27], ['NovaCloud Hosting', 19], ['InsightBI Analytics', 15], ['NovaPay Gateway', 14], ['AutoFlow RPA', 12], ['Other', 13]],
    mixTitle: 'Revenue by customer segment',
    mix: [['Enterprise', 38], ['Mid-market', 32], ['Small business', 22], ['Government', 8]],
    raised: [21, 23, 24, 27, 29, 31], paid: [19, 21, 22, 25, 26, 28], overdue: [2, 2, 2, 2, 3, 3],
    orders: [
      ['ORD-2418', 'Arvind Textiles Ltd.', 'PulseERP Suite', 18.5, 'Paid'],
      ['ORD-2417', 'Sunrise Diamonds Pvt. Ltd.', 'NovaCloud Hosting', 4.2, 'Paid'],
      ['ORD-2416', 'Kaveri Logistics', 'AutoFlow RPA', 12.2, 'Pending'],
      ['ORD-2415', 'Meridian Pharma', 'InsightBI Analytics', 9.6, 'Paid'],
      ['ORD-2414', 'Tapi Exports', 'NovaPay Gateway', 2.8, 'Overdue'],
    ],
  },
  {
    id: 'restaurant', label: 'Restaurant', icon: 'Utensils',
    company: 'Spice Route Kitchen Pvt. Ltd.', blurb: 'Multi-outlet restaurant with dine-in, delivery and catering',
    rev: [38, 41, 45, 52, 47, 50, 54, 63, 56, 59, 64, 74],
    exp: [34, 36, 39, 44, 40, 42, 45, 52, 47, 49, 53, 60],
    customers: { label: 'Repeat Guests', value: '3,860', note: 'Ordered in the last 90 days' },
    avg: { label: 'Average Bill', value: '₹486', note: 'Per dine-in bill' },
    itemLabel: 'Event / service', orderNoun: 'catering invoices', idPrefix: 'ORD',
    distTitle: 'Revenue by menu category', distNoun: 'menu category', topQ: 'Which menu category earns the most?',
    dist: [['Main course', 38], ['Starters', 18], ['Beverages', 16], ['Desserts', 12], ['Combos & thalis', 10], ['Other', 6]],
    mixTitle: 'Revenue by sales channel',
    mix: [['Dine-in', 41], ['Delivery apps', 24], ['Takeaway', 14], ['Catering', 12], ['Direct orders', 9]],
    raised: [18, 20, 22, 25, 27, 30], paid: [16, 18, 20, 23, 24, 27], overdue: [2, 2, 2, 2, 3, 3],
    orders: [
      ['ORD-3108', 'Tapi Infra Pvt. Ltd.', 'Corporate lunch (120 guests)', 1.8, 'Paid'],
      ['ORD-3107', 'Patel–Shah Wedding', 'Wedding catering', 4.2, 'Pending'],
      ['ORD-3106', 'Sunrise Hospital', 'Staff canteen (monthly)', 2.6, 'Paid'],
      ['ORD-3105', 'Meridian Events', 'Gala dinner', 3.1, 'Overdue'],
      ['ORD-3104', 'Vesu Gym Club', 'Event snacks', 0.6, 'Paid'],
    ],
  },
  {
    id: 'retail', label: 'Retail store', icon: 'ShoppingBag',
    company: 'Kapadia Super Mart', blurb: 'Supermarket with in-store, online and wholesale sales',
    rev: [62, 58, 66, 81, 71, 66, 74, 92, 80, 74, 83, 104],
    exp: [58, 54, 61, 74, 65, 60, 67, 83, 72, 66, 74, 92],
    customers: { label: 'Active Shoppers', value: '8,420', note: 'Purchased in the last 90 days' },
    avg: { label: 'Average Basket', value: '₹1,240', note: 'Per in-store checkout' },
    itemLabel: 'Supply type', orderNoun: 'bulk invoices', idPrefix: 'INV',
    distTitle: 'Revenue by category', distNoun: 'category', topQ: 'Which category earns the most?',
    dist: [['Grocery', 36], ['Apparel', 21], ['Electronics', 17], ['Home & kitchen', 14], ['Personal care', 7], ['Other', 5]],
    mixTitle: 'Revenue by sales channel',
    mix: [['In-store', 71], ['Online', 18], ['Wholesale', 11]],
    raised: [24, 26, 27, 30, 32, 35], paid: [22, 24, 25, 28, 29, 32], overdue: [2, 2, 2, 2, 3, 3],
    orders: [
      ['INV-5521', 'Kaveri Institute', 'Uniform & stationery (bulk)', 3.4, 'Paid'],
      ['INV-5520', 'Surat Medical Trust', 'Pantry supplies', 2.2, 'Pending'],
      ['INV-5519', 'Hotel Riverside', 'Linen & kitchenware', 5.8, 'Paid'],
      ['INV-5518', 'Adajan Residents Assoc.', 'Festival hampers', 1.9, 'Overdue'],
      ['INV-5517', 'Gujarat Co-op Society', 'Grocery contract', 6.5, 'Paid'],
    ],
  },
  {
    id: 'textile', label: 'Textile manufacturer', icon: 'Factory',
    company: 'Tapi Weave Mills Pvt. Ltd.', blurb: 'Fabric and saree manufacturing for domestic and export buyers',
    rev: [88, 94, 102, 118, 104, 110, 121, 139, 121, 127, 138, 158],
    exp: [78, 83, 89, 101, 90, 94, 103, 117, 101, 105, 114, 128],
    customers: { label: 'Active Buyers', value: '214', note: 'Ordered in the last 12 months' },
    avg: { label: 'Average Order Value', note: 'Across recent invoices' },
    itemLabel: 'Product lot', orderNoun: 'invoices', idPrefix: 'INV',
    distTitle: 'Revenue by product line', distNoun: 'product line', topQ: 'Which product line earns the most?',
    dist: [['Sarees', 34], ['Dress material', 24], ['Technical textiles', 18], ['Embroidered fabric', 14], ['Other', 10]],
    mixTitle: 'Revenue by market',
    mix: [['Domestic wholesale', 52], ['Export', 28], ['Retail partners', 14], ['Online B2B', 6]],
    raised: [34, 36, 38, 41, 43, 46], paid: [28, 30, 31, 34, 35, 38], overdue: [6, 6, 7, 7, 8, 8],
    orders: [
      ['INV-8210', 'Rajputana Sarees Pvt. Ltd.', 'Printed sarees (3,200 pcs)', 46, 'Paid'],
      ['INV-8209', 'Dubai Textiles FZE', 'Dress material', 62.5, 'Pending'],
      ['INV-8208', 'Kolkata Fashion House', 'Embroidered fabric', 28.4, 'Paid'],
      ['INV-8207', 'Delhi Wholesale Mart', 'Georgette lot', 19.8, 'Overdue'],
      ['INV-8206', 'Mumbai Boutique Chain', 'Designer sarees', 15.6, 'Paid'],
    ],
  },
  {
    id: 'clinic', label: 'Healthcare clinic', icon: 'Stethoscope',
    company: 'CareFirst Multispeciality Clinic', blurb: 'Outpatient clinic with diagnostics and specialist consultations',
    rev: [21, 22, 24, 27, 26, 27, 30, 33, 31, 32, 35, 39],
    exp: [17, 18, 19, 21, 20, 21, 23, 25, 23, 24, 26, 28],
    customers: { label: 'Active Patients', value: '5,640', note: 'Visited in the last 12 months' },
    avg: { label: 'Average Bill', value: '₹1,850', note: 'Per patient visit' },
    itemLabel: 'Service', orderNoun: 'bills', idPrefix: 'BIL',
    distTitle: 'Revenue by department', distNoun: 'department', topQ: 'Which department earns the most?',
    dist: [['General medicine', 28], ['Diagnostics', 22], ['Dental', 16], ['Paediatrics', 14], ['Dermatology', 10], ['Other', 10]],
    mixTitle: 'Revenue by payer',
    mix: [['Self-pay', 58], ['Insurance', 30], ['Corporate tie-ups', 12]],
    raised: [14, 15, 16, 18, 19, 21], paid: [13, 14, 15, 17, 17, 19], overdue: [1, 1, 1, 1, 2, 2],
    orders: [
      ['BIL-9012', 'Shield Insurance TPA', 'Claims batch (monthly)', 1.4, 'Pending'],
      ['BIL-9011', 'Tapi Infra Pvt. Ltd.', 'Corporate health check-ups', 2.2, 'Paid'],
      ['BIL-9010', 'Orbit Insurance TPA', 'Claim settlement', 0.9, 'Paid'],
      ['BIL-9009', 'Surat Diamond Assoc.', 'Annual health camp', 1.6, 'Overdue'],
      ['BIL-9008', 'Greenfield School', 'Student screening', 0.7, 'Paid'],
    ],
  },
]

function build(d) {
  const quarters = QUARTER_LABELS.map((label, i) => ({ label, revenue: d.rev[i], expenses: d.exp[i] }))
  const years = ['24', '25', '26'].map((yy) => {
    const qs = quarters.filter((q) => q.label.endsWith(`'${yy}`))
    const revenue = sum(qs.map((q) => q.revenue))
    const expenses = sum(qs.map((q) => q.expenses))
    return { fy: `FY 20${yy}`, revenue, expenses, margin: ((revenue - expenses) / revenue) * 100 }
  })
  const totalRev = sum(d.rev)
  const totalExp = sum(d.exp)
  const orders = d.orders.map(([id, customer, item, amount, status]) => ({ id, customer, item, amount, status }))
  const open = orders.filter((o) => o.status !== 'Paid')
  const outstanding = sum(open.map((o) => o.amount))
  const avgOrder = sum(orders.map((o) => o.amount)) / orders.length
  return {
    ...d,
    quarters,
    years,
    totalRev,
    totalExp,
    net: totalRev - totalExp,
    margin: ((totalRev - totalExp) / totalRev) * 100,
    period: 'FY 2024 – FY 2026',
    orders,
    outstanding: { value: lakh1(outstanding), note: `${open.length} ${open.length === 1 ? 'order' : 'orders'} · ${orders.filter((o) => o.status === 'Overdue').length} overdue` },
    avg: { ...d.avg, value: d.avg.value ?? lakh(Math.round(avgOrder * 10) / 10) },
    dist: d.dist.map(([name, share]) => ({ name, share, amount: lakh((share / 100) * totalRev) })),
    mix: d.mix.map(([name, share]) => ({ name, share })),
    invoices: INVOICE_LABELS.map((label, i) => ({ label, Raised: d.raised[i], Paid: d.paid[i], Overdue: d.overdue[i] })),
    suggestions: ['What is my total revenue?', 'How is my profit margin?', 'Show quarterly revenue vs expenses', `Show my recent ${d.orderNoun}`, 'Which payments are overdue?', d.topQ],
  }
}

export const DATASETS = DEFS.map(build)
export const DEFAULT_DATASET = 'software'
export const getDataset = (id) => DATASETS.find((d) => d.id === id) ?? DATASETS[0]

// Kept for the landing page visual (software company series).
export const QUARTERS = getDataset('software').quarters

/** Totals for a dashboard range: 'all' | '24' | '25' | '26'. */
export function summarize(ds, range) {
  const qs = range === 'all' ? ds.quarters : ds.quarters.filter((q) => q.label.endsWith(`'${range}`))
  const revenue = sum(qs.map((q) => q.revenue))
  const expenses = sum(qs.map((q) => q.expenses))
  const idx = ds.years.findIndex((y) => y.fy.endsWith(range))
  let growth
  if (range === 'all') growth = `FY 2026 ${ds.years[2].revenue >= ds.years[1].revenue ? 'up' : 'down'} ${Math.abs(((ds.years[2].revenue / ds.years[1].revenue) - 1) * 100).toFixed(1)}% on FY 2025`
  else if (idx === 0) growth = 'First year in this data'
  else growth = `${((ds.years[idx].revenue / ds.years[idx - 1].revenue - 1) * 100 >= 0 ? '+' : '')}${((ds.years[idx].revenue / ds.years[idx - 1].revenue - 1) * 100).toFixed(1)}% vs ${ds.years[idx - 1].fy}`
  return { quarters: qs, revenue, expenses, net: revenue - expenses, margin: ((revenue - expenses) / revenue) * 100, growth }
}

/** Short insight lines for the "Business brief" card. */
export function briefFor(ds) {
  const biggest = [...ds.orders].sort((a, b) => b.amount - a.amount)[0]
  const top = ds.dist[0]
  return [
    ['Top customer', `${biggest.customer} with the largest recent order at ${lakh(biggest.amount)}.`],
    ['Margin', `Net margin is ${pct(ds.margin)}, from ${pct(ds.years[0].margin)} in FY 2024.`],
    ['Outstanding', `${ds.outstanding.value} across ${ds.outstanding.note}.`],
    ['Expenses', `${pct((ds.totalExp / ds.totalRev) * 100)} of revenue, growing slower than sales.`],
    ['Top ' + ds.distNoun, `${top.name}, about ${top.share}% of revenue.`],
  ]
}

// ───────── Chat assistant ─────────
const yearTable = (ds) => ({
  headers: ['Year', 'Revenue', 'Expenses', 'Net margin'],
  rows: ds.years.map((y) => [y.fy, lakh(y.revenue), lakh(y.expenses), pct(y.margin)]),
})
const orderRows = (list) => list.map((o) => [o.id, o.customer, lakh(o.amount), o.status])
const ORDER_HEAD = ['Order', 'Customer', 'Amount', 'Status']

const INTENTS = [
  {
    match: /overdue|pending|outstanding|unpaid|payment/,
    answer: (ds) => {
      const open = ds.orders.filter((o) => o.status !== 'Paid')
      return open.length
        ? { text: `${open.length} of the latest ${ds.orders.length} ${ds.orderNoun} are not fully settled, with ${ds.outstanding.value} outstanding in total. Follow up on overdue ones first.`, table: { headers: ORDER_HEAD, rows: orderRows(open) } }
        : { text: 'Everything in the latest records is paid. Nothing is outstanding.' }
    },
  },
  {
    match: /growth|grew|grow|increase/,
    answer: (ds) => ({
      text: `Revenue grew from ${lakh(ds.years[0].revenue)} in FY 2024 to ${lakh(ds.years[2].revenue)} in FY 2026, and net margin moved from ${pct(ds.years[0].margin)} to ${pct(ds.years[2].margin)}.`,
      table: yearTable(ds),
    }),
  },
  {
    match: /quarter|trend|compare|versus|\bvs\b/,
    answer: (ds) => ({
      text: `Here is the year-by-year view. Revenue rose from ${lakh(ds.quarters[0].revenue)} in ${ds.quarters[0].label} to ${lakh(ds.quarters[11].revenue)} in ${ds.quarters[11].label}. The chart on the dashboard shows all 12 quarters.`,
      table: yearTable(ds),
    }),
  },
  {
    match: /margin|profit/,
    answer: (ds) => ({
      text: `Net profit margin is ${pct(ds.margin)} across ${ds.period}: ${lakh(ds.net)} net profit on ${lakh(ds.totalRev)} revenue. ${ds.years[0].margin < ds.years[1].margin && ds.years[1].margin < ds.years[2].margin ? 'Margin has improved every year.' : 'Margin has moved from year to year.'}`,
      table: yearTable(ds),
    }),
  },
  {
    match: /expense|cost|spend/,
    answer: (ds) => ({
      text: `Total expenses are ${lakh(ds.totalExp)}, which is ${pct((ds.totalExp / ds.totalRev) * 100)} of revenue. Spend is rising more slowly than sales.`,
      table: yearTable(ds),
    }),
  },
  {
    match: /product|categor|dish|menu|department|line|segment|channel|market|earn(s)? the most|best.?sell|highest/,
    answer: (ds) => {
      const top = ds.dist[0]
      const top3 = ds.dist.slice(0, 3).reduce((a, d) => a + d.share, 0)
      return {
        text: `${top.name} is the largest ${ds.distNoun}, contributing about ${top.share}% of revenue. The top three together bring in ${top3}% of the total.`,
        table: { headers: [ds.distNoun[0].toUpperCase() + ds.distNoun.slice(1), 'Share', 'Revenue'], rows: ds.dist.slice(0, 3).map((d) => [d.name, `${d.share}%`, d.amount]) },
      }
    },
  },
  {
    match: /order|invoice|bill|top customer|biggest|largest|recent|latest/,
    answer: (ds) => {
      const big = [...ds.orders].sort((a, b) => b.amount - a.amount)[0]
      return { text: `These are your ${ds.orders.length} most recent ${ds.orderNoun}. The largest is ${lakh(big.amount)} from ${big.customer.replace(/\.$/, '')}.`, table: { headers: ORDER_HEAD, rows: orderRows(ds.orders) } }
    },
  },
  {
    match: /customer|client|guest|patient|buyer|shopper/,
    answer: (ds) => ({ text: `You have ${ds.customers.value} ${ds.customers.label.toLowerCase().replace('active ', 'active ')} (${ds.customers.note.toLowerCase()}).` }),
  },
  {
    match: /revenue|sales|income|turnover/,
    answer: (ds) => {
      const best = [...ds.quarters].sort((a, b) => b.revenue - a.revenue)[0]
      return { text: `Total revenue is ${lakh(ds.totalRev)} for ${ds.period}. Your best quarter was ${best.label} at ${lakh(best.revenue)}.` }
    },
  },
]

export const greeting = (ds) =>
  `Hi! I'm the BusinessPulse assistant. Ask me about ${ds.company} in plain English, with no SQL needed. Pick a question below or type your own.`

export const FALLBACK = {
  text: 'I can answer questions about revenue, expenses, profit margin, orders, customers, payments and your top categories in this demo workspace. Try one of the suggested questions.',
}

export function answerQuestion(ds, q) {
  const t = q.toLowerCase()
  const hit = INTENTS.find((i) => i.match.test(t))
  return hit ? hit.answer(ds) : FALLBACK
}

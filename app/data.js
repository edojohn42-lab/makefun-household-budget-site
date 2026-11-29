// Seed data for The Hearth Ledger, the Ellery family's household budget.
// Every figure on the site is derived from these records by state.js, so the
// dashboard, budget, bills, goals and report always agree with each other.

export const HOUSEHOLD = {
  name: 'The Ellery Family',
  home: '14 Willow Lane',
  monthLabel: 'November 2026',
  members: ['Maya Ellery', 'Tom Ellery', 'June (9)', 'Theo (6)'],
};

export const CURRENCIES = {
  USD: { symbol: '$', rate: 1, label: 'US Dollar ($)' },
  EUR: { symbol: '€', rate: 0.92, label: 'Euro (€)' },
  GBP: { symbol: '£', rate: 0.79, label: 'British Pound (£)' },
};

// Opening balances on 31 October 2026. The balance shown for an account is
// its opening balance plus every transaction recorded against it.
export const ACCOUNTS = [
  { id: 'checking', name: 'Main Checking', bank: 'Willow Mutual Bank', opening: 3214.58, kind: 'bank' },
  { id: 'savings', name: 'Joint Savings', bank: 'Willow Mutual Bank', opening: 11860.20, kind: 'bank' },
  { id: 'cash', name: 'Cash Wallet', bank: 'On hand', opening: 250.00, kind: 'cash' },
  { id: 'card', name: 'Maple Credit Card', bank: 'Maple Bank ·· 4417', opening: -438.20, kind: 'card' },
];

// Monthly budget per category for November 2026, in dollars.
export const CATEGORIES = [
  { id: 'housing', name: 'Housing', budget: 1650, color: '#14532d' },
  { id: 'utilities', name: 'Utilities', budget: 300, color: '#0e7490' },
  { id: 'groceries', name: 'Groceries', budget: 700, color: '#65a30d' },
  { id: 'dining', name: 'Dining Out', budget: 220, color: '#c65d21' },
  { id: 'transport', name: 'Transport', budget: 240, color: '#7c3aed' },
  { id: 'health', name: 'Health', budget: 200, color: '#db2777' },
  { id: 'kids', name: 'Kids & School', budget: 180, color: '#d97706' },
  { id: 'home', name: 'Home & Garden', budget: 150, color: '#0f766e' },
  { id: 'fun', name: 'Entertainment', budget: 160, color: '#2563eb' },
  { id: 'clothing', name: 'Clothing', budget: 150, color: '#9333ea' },
  { id: 'gifts', name: 'Gifts', budget: 100, color: '#e11d48' },
  { id: 'insurance', name: 'Insurance', budget: 160, color: '#475569' },
  { id: 'personal', name: 'Personal Care', budget: 80, color: '#b45309' },
  { id: 'savings', name: 'Savings & Goals', budget: 550, color: '#15803d' },
];

// November 2026 transactions. amount is signed: income positive, spending
// negative. Category spending, account balances and the month totals are
// all sums over this list.
export const TRANSACTIONS = [
  { id: 1, date: '2026-11-01', text: 'Salary — Maya Ellery, Northwind Studio', category: 'income', account: 'checking', amount: 3425.00 },
  { id: 2, date: '2026-11-01', text: 'Rent — 14 Willow Lane, November', category: 'housing', account: 'checking', amount: -1650.00 },
  { id: 3, date: '2026-11-01', text: 'Transfer to Emergency Fund', category: 'savings', account: 'checking', amount: -400.00 },
  { id: 4, date: '2026-11-01', text: 'Transfer to Coast Trip fund', category: 'savings', account: 'checking', amount: -150.00 },
  { id: 39, date: '2026-11-01', text: 'Transfer in — Emergency Fund', category: 'transfer', account: 'savings', amount: 400.00 },
  { id: 40, date: '2026-11-01', text: 'Transfer in — Coast Trip fund', category: 'transfer', account: 'savings', amount: 150.00 },
  { id: 5, date: '2026-11-02', text: 'Juniper Market — weekly shop', category: 'groceries', account: 'checking', amount: -128.44 },
  { id: 6, date: '2026-11-02', text: 'Streamly subscription', category: 'fun', account: 'card', amount: -15.99 },
  { id: 7, date: '2026-11-03', text: 'Noodle House — family dinner', category: 'dining', account: 'card', amount: -42.60 },
  { id: 8, date: '2026-11-04', text: 'Fuel — Willow Service Station', category: 'transport', account: 'checking', amount: -52.18 },
  { id: 9, date: '2026-11-04', text: 'School lunch account — June & Theo', category: 'kids', account: 'cash', amount: -45.00 },
  { id: 10, date: '2026-11-05', text: 'Juniper Market — top-up shop', category: 'groceries', account: 'card', amount: -86.20 },
  { id: 11, date: '2026-11-06', text: 'Electric bill — City Power', category: 'utilities', account: 'checking', amount: -96.42 },
  { id: 12, date: '2026-11-07', text: 'Transit passes — November', category: 'transport', account: 'checking', amount: -68.00 },
  { id: 13, date: '2026-11-08', text: 'Pharmacy — prescriptions', category: 'health', account: 'card', amount: -27.49 },
  { id: 14, date: '2026-11-09', text: 'Internet — Willow Broadband', category: 'utilities', account: 'checking', amount: -69.99 },
  { id: 15, date: '2026-11-10', text: 'Car insurance — Maple Mutual', category: 'insurance', account: 'checking', amount: -142.67 },
  { id: 16, date: '2026-11-10', text: 'Sushi Den — date night', category: 'dining', account: 'card', amount: -58.25 },
  { id: 17, date: '2026-11-11', text: 'Farmers market — vegetables & eggs', category: 'groceries', account: 'cash', amount: -38.55 },
  { id: 18, date: '2026-11-12', text: 'Water & sewer — City Utilities', category: 'utilities', account: 'checking', amount: -48.17 },
  { id: 19, date: '2026-11-13', text: 'School book fair', category: 'kids', account: 'cash', amount: -23.75 },
  { id: 20, date: '2026-11-14', text: 'Salary — Tom Ellery, City Transit', category: 'income', account: 'checking', amount: 2860.00 },
  { id: 21, date: '2026-11-15', text: 'Hardware store — tap washers & paint', category: 'home', account: 'checking', amount: -63.28 },
  { id: 22, date: '2026-11-16', text: 'Cinema — four tickets', category: 'fun', account: 'card', amount: -38.00 },
  { id: 23, date: '2026-11-17', text: 'Burger Barn — kids treat', category: 'dining', account: 'card', amount: -36.90 },
  { id: 24, date: '2026-11-18', text: 'Juniper Market — weekly shop', category: 'groceries', account: 'checking', amount: -142.87 },
  { id: 25, date: '2026-11-18', text: 'School lunch account — top-up', category: 'kids', account: 'cash', amount: -45.00 },
  { id: 26, date: '2026-11-19', text: 'Fuel — highway trip', category: 'transport', account: 'checking', amount: -48.66 },
  { id: 27, date: '2026-11-20', text: 'Freelance logo — Maya for Fern Bakery', category: 'income', account: 'checking', amount: 240.00 },
  { id: 28, date: '2026-11-20', text: 'Dental copay — Theo checkup', category: 'health', account: 'checking', amount: -85.00 },
  { id: 29, date: '2026-11-21', text: 'Gas heating — City Power', category: 'utilities', account: 'checking', amount: -54.30 },
  { id: 30, date: '2026-11-21', text: 'Haircut — Maya', category: 'personal', account: 'cash', amount: -38.00 },
  { id: 31, date: '2026-11-22', text: 'Parking — city centre', category: 'transport', account: 'cash', amount: -14.00 },
  { id: 32, date: '2026-11-23', text: 'Winter coats — June & Theo', category: 'clothing', account: 'card', amount: -89.95 },
  { id: 33, date: '2026-11-24', text: 'Trattoria Lupo — anniversary dinner', category: 'dining', account: 'card', amount: -64.15 },
  { id: 34, date: '2026-11-25', text: 'Juniper Market — weekly shop', category: 'groceries', account: 'checking', amount: -97.55 },
  { id: 35, date: '2026-11-26', text: 'Birthday gift — Grandma Rose', category: 'gifts', account: 'card', amount: -54.30 },
  { id: 36, date: '2026-11-26', text: 'Cleaning supplies & light bulbs', category: 'home', account: 'checking', amount: -31.44 },
  { id: 37, date: '2026-11-27', text: 'Concert tickets — Willow Hall', category: 'fun', account: 'card', amount: -72.00 },
  { id: 38, date: '2026-11-28', text: 'Bakery & deli — weekend', category: 'groceries', account: 'checking', amount: -81.08 },
];

// Bills due in the next 30 days (December 2026), with autopay flags.
export const BILLS = [
  { id: 1, name: 'Rent — 14 Willow Lane', due: '2026-12-01', amount: 1650.00, account: 'Main Checking', autopay: true, category: 'Housing' },
  { id: 2, name: 'Streamly subscription', due: '2026-12-02', amount: 15.99, account: 'Maple Credit Card', autopay: true, category: 'Entertainment' },
  { id: 3, name: 'Gym — Willow Fitness, family plan', due: '2026-12-05', amount: 39.00, account: 'Main Checking', autopay: true, category: 'Health' },
  { id: 4, name: 'Electric bill — City Power (estimate)', due: '2026-12-06', amount: 102.00, account: 'Main Checking', autopay: false, category: 'Utilities' },
  { id: 5, name: 'Internet — Willow Broadband', due: '2026-12-09', amount: 69.99, account: 'Main Checking', autopay: true, category: 'Utilities' },
  { id: 6, name: 'Car insurance — Maple Mutual', due: '2026-12-10', amount: 142.67, account: 'Main Checking', autopay: true, category: 'Insurance' },
  { id: 7, name: 'Water & sewer — City Utilities', due: '2026-12-12', amount: 48.17, account: 'Main Checking', autopay: false, category: 'Utilities' },
  { id: 8, name: 'Credit card payment — Maple ·· 4417', due: '2026-12-18', amount: 250.00, account: 'Main Checking', autopay: true, category: 'Debt' },
];

// Savings goals. saved is in dollars; monthly is the planned contribution.
export const GOALS = [
  { id: 1, name: 'Emergency Fund', target: 12000, saved: 9400, monthly: 400, deadline: 'June 2027', note: 'Six months of essentials, held in Joint Savings.' },
  { id: 2, name: 'Coast Trip — April 2027', target: 3200, saved: 2150, monthly: 150, deadline: 'March 2027', note: 'Five nights in a cottage near Gull Bay, train fares included.' },
  { id: 3, name: 'Christmas Gifts', target: 600, saved: 410, monthly: 95, deadline: '20 December 2026', note: 'Gifts for 11 people, plus wrapping and cards.' },
  { id: 4, name: 'New Laptop for Maya', target: 1400, saved: 860, monthly: 90, deadline: 'February 2027', note: 'Replaces the 2019 laptop used for freelance work.' },
  { id: 5, name: "Kids' Education Fund", target: 10000, saved: 5320, monthly: 120, deadline: 'September 2031', note: 'A steady head start for June and Theo.' },
];

// Six months of household cash flow for the report chart (dollars).
// November's spent column is replaced at run time with the real sum of
// TRANSACTIONS, so the chart always matches the ledger.
export const CASHFLOW = [
  { month: 'Jun', income: 6180, spent: 5124 },
  { month: 'Jul', income: 6245, spent: 5380 },
  { month: 'Aug', income: 6310, spent: 5492 },
  { month: 'Sep', income: 6285, spent: 4975 },
  { month: 'Oct', income: 6490, spent: 5218 },
  { month: 'Nov', income: 6525, spent: 5218 },
];

// October 2026 spending for selected categories, for the report table.
export const LAST_MONTH = {
  groceries: 598.20, dining: 246.10, utilities: 251.35, transport: 205.40,
  fun: 118.50, clothing: 42.00, health: 96.80, home: 121.60,
};

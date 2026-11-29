// In-memory state for The Hearth Ledger. The ledger starts from the seed
// data in data.js and every edit (add, change or delete a transaction, edit
// a budget, add to a goal, change a setting) updates this one store, so all
// pages recompute from the same numbers. Nothing is kept between reloads:
// a fresh visit always opens the November 2026 ledger as published.

import { ACCOUNTS, BILLS, CATEGORIES, GOALS, TRANSACTIONS } from './data.js';

export const state = {
  transactions: TRANSACTIONS.map((t) => ({ ...t })),
  categories: CATEGORIES.map((c) => ({ ...c })),
  accounts: ACCOUNTS.map((a) => ({ ...a })),
  bills: BILLS.map((b) => ({ ...b, paid: false })),
  goals: GOALS.map((g) => ({ ...g })),
  settings: {
    householdName: 'The Ellery Family',
    currency: 'USD',
    monthStart: 1,
    overspendAlerts: true,
    billReminders: true,
    rollover: false,
  },
  nextTxId: Math.max(...TRANSACTIONS.map((t) => t.id)) + 1,
  editingTxId: null,
  txFilter: { category: 'all', query: '' },
  notice: '',
};

export function categoryById(id) {
  if (id === 'income') return { id: 'income', name: 'Income', color: '#15803d', budget: 0 };
  if (id === 'transfer') return { id: 'transfer', name: 'Transfer In', color: '#78716c', budget: 0 };
  return state.categories.find((c) => c.id === id) || { id, name: id, color: '#666', budget: 0 };
}

export function accountById(id) {
  return state.accounts.find((a) => a.id === id) || { id, name: id, opening: 0 };
}

// Sum of expense transactions (positive dollars) in one category.
export function spentInCategory(categoryId) {
  return state.transactions
    .filter((t) => t.category === categoryId && t.amount < 0)
    .reduce((sum, t) => sum - t.amount, 0);
}

export function totalIncome() {
  // Only real income counts: transfers between our own accounts are not
  // income, they just move money the household already has.
  return state.transactions
    .filter((t) => t.category === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function totalSpent() {
  return state.transactions
    .filter((t) => t.amount < 0)
    .reduce((sum, t) => sum - t.amount, 0);
}

// Spending that counts against the monthly budget excludes transfers to
// savings goals, which the budget tracks in their own category instead.
export function accountBalance(accountId) {
  const account = accountById(accountId);
  const moved = state.transactions
    .filter((t) => t.account === accountId)
    .reduce((sum, t) => sum + t.amount, 0);
  return account.opening + moved;
}

export function netWorth() {
  return state.accounts.reduce((sum, a) => sum + accountBalance(a.id), 0);
}

export function addTransaction(tx) {
  state.transactions.push({ ...tx, id: state.nextTxId++ });
  state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id));
}

export function updateTransaction(id, tx) {
  const i = state.transactions.findIndex((t) => t.id === id);
  if (i >= 0) state.transactions[i] = { ...tx, id };
  state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id));
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
}

export function setBudget(categoryId, dollars) {
  const cat = state.categories.find((c) => c.id === categoryId);
  if (cat && dollars >= 0) cat.budget = dollars;
}

export function contributeToGoal(goalId, dollars) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (goal && dollars > 0) goal.saved = Math.min(goal.target, goal.saved + dollars);
}

export function toggleBillPaid(billId) {
  const bill = state.bills.find((b) => b.id === billId);
  if (bill) bill.paid = !bill.paid;
}

export function toggleBillAutopay(billId) {
  const bill = state.bills.find((b) => b.id === billId);
  if (bill) bill.autopay = !bill.autopay;
}

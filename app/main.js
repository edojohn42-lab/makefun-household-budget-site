// The Hearth Ledger — a household budget site on hash routes. The pages are
// built by views.js from the shared ledger in state.js; this file routes,
// renders and wires every control: the transaction form, the filters, the
// budget editors, the bill buttons, the goal contributions and settings.
//
//   #/               dashboard      #/bills         bills & payments
//   #/transactions   transactions   #/goals         savings goals
//   #/budget         monthly budget #/report        monthly report
//                                   #/settings      settings
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { setCurrency } from './format.js';
import {
  addTransaction, contributeToGoal, deleteTransaction, setBudget, state,
  toggleBillAutopay, toggleBillPaid, updateTransaction,
} from './state.js';
import {
  billsView, budgetView, dashboardView, goalsView, notFoundView, reportView,
  settingsView, transactionsView,
} from './views.js';

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('nav a')];

const ROUTES = {
  '/': { title: 'Dashboard', view: dashboardView },
  '/transactions': { title: 'Transactions', view: transactionsView },
  '/budget': { title: 'Budget', view: budgetView },
  '/bills': { title: 'Bills', view: billsView },
  '/goals': { title: 'Goals', view: goalsView },
  '/report': { title: 'Report', view: reportView },
  '/settings': { title: 'Settings', view: settingsView },
};

function routePath() {
  const hash = location.hash.replace(/^#/, '');
  return ROUTES[hash] ? hash : hash === '' || hash === '/' ? '/' : null;
}

function render() {
  window.__shotReady = false;
  setCurrency(state.settings.currency);
  const path = routePath();
  const route = path ? ROUTES[path] : null;
  document.title = route
    ? `${route.title} | The Hearth Ledger`
    : 'Not found | The Hearth Ledger';
  app.innerHTML = route ? route.view() : notFoundView();
  navLinks.forEach((a) => {
    const target = a.getAttribute('href').replace(/^#/, '');
    a.classList.toggle('active', target === path);
  });
  wire(path);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function setNotice(text) {
  state.notice = text;
  render();
}

// ---- control wiring, per page ----

function wire(path) {
  // Row buttons appear on several pages (edit/delete a transaction, bills).
  app.querySelectorAll('[data-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = Number(button.dataset.id);
      const action = button.dataset.action;
      if (action === 'edit-tx') {
        state.editingTxId = id;
        state.notice = '';
        if (routePath() !== '/transactions') location.hash = '#/transactions';
        else render();
      }
      if (action === 'delete-tx') {
        const tx = state.transactions.find((t) => t.id === id);
        deleteTransaction(id);
        if (state.editingTxId === id) state.editingTxId = null;
        setNotice(tx ? `Deleted: ${tx.text}.` : 'Transaction deleted.');
      }
      if (action === 'bill-paid') {
        const bill = state.bills.find((b) => b.id === id);
        toggleBillPaid(id);
        setNotice(bill ? `${bill.name} ${bill.paid ? 'marked as not paid.' : 'marked paid — well done.'}` : '');
      }
      if (action === 'bill-autopay') {
        const bill = state.bills.find((b) => b.id === id);
        toggleBillAutopay(id);
        setNotice(bill ? `Autopay for ${bill.name} is now ${bill.autopay ? 'off' : 'on'}.` : '');
      }
    });
  });

  if (path === '/transactions') wireTransactions();
  if (path === '/budget') wireBudget();
  if (path === '/goals') wireGoals();
  if (path === '/settings') wireSettings();
}

function wireTransactions() {
  const form = document.getElementById('tx-form');
  const editing = state.editingTxId
    ? state.transactions.find((t) => t.id === state.editingTxId)
    : null;
  if (editing) {
    document.getElementById('tx-category').value = editing.category;
    document.getElementById('tx-account').value = editing.account;
    document.getElementById('tx-type').value = editing.amount > 0 ? 'income' : 'expense';
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const amount = Math.abs(Number(document.getElementById('tx-amount').value));
    const type = document.getElementById('tx-type').value;
    const category = document.getElementById('tx-category').value;
    const tx = {
      date: document.getElementById('tx-date').value || '2026-11-28',
      text: document.getElementById('tx-text').value.trim(),
      category: type === 'income' ? 'income' : category === 'income' ? 'groceries' : category,
      account: document.getElementById('tx-account').value,
      amount: type === 'income' ? amount : -amount,
    };
    if (!tx.text || !(amount > 0)) {
      setNotice('A transaction needs a description and an amount above zero.');
      return;
    }
    if (editing) {
      updateTransaction(editing.id, tx);
      state.editingTxId = null;
      setNotice(`Saved changes to: ${tx.text}.`);
    } else {
      addTransaction(tx);
      setNotice(`Added: ${tx.text}.`);
    }
  });
  const cancel = document.getElementById('tx-cancel');
  if (cancel) {
    cancel.addEventListener('click', () => {
      state.editingTxId = null;
      state.notice = '';
      render();
    });
  }
  const filter = document.getElementById('tx-filter-category');
  filter.addEventListener('change', () => {
    state.txFilter.category = filter.value;
    state.notice = '';
    render();
  });
  const search = document.getElementById('tx-search');
  search.addEventListener('input', () => {
    state.txFilter.query = search.value;
    state.notice = '';
    render();
    const again = document.getElementById('tx-search');
    again.focus();
    again.setSelectionRange(again.value.length, again.value.length);
  });
}

function wireBudget() {
  app.querySelectorAll('.budget-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = Number(new FormData(form).get('budget'));
      if (Number.isFinite(value) && value >= 0) {
        setBudget(form.dataset.id, value);
        setNotice('Budget updated — the dashboard and report now use the new amount.');
      }
    });
  });
}

function wireGoals() {
  app.querySelectorAll('.goal-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = Number(new FormData(form).get('amount'));
      const goal = state.goals.find((g) => g.id === Number(form.dataset.id));
      if (Number.isFinite(value) && value > 0 && goal) {
        contributeToGoal(goal.id, value);
        setNotice(`Added to ${goal.name}. One step closer.`);
      }
    });
  });
}

function wireSettings() {
  const form = document.getElementById('settings-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    state.settings.householdName =
      document.getElementById('set-name').value.trim() || state.settings.householdName;
    state.settings.currency = document.getElementById('set-currency').value;
    const start = Number(document.getElementById('set-month-start').value);
    if (start >= 1 && start <= 28) state.settings.monthStart = start;
    state.settings.overspendAlerts = document.getElementById('set-alerts').checked;
    state.settings.billReminders = document.getElementById('set-reminders').checked;
    state.settings.rollover = document.getElementById('set-rollover').checked;
    setNotice('Settings saved.');
  });
}

window.addEventListener('hashchange', render);
render();

// Page views for The Hearth Ledger. Each view is a function that reads the
// shared state (state.js) and returns HTML; main.js wires the controls
// after it puts the HTML on the page. All figures come from the ledger, so
// every page tells the same story.

import { CASHFLOW, HOUSEHOLD, LAST_MONTH } from './data.js';
import { daysUntil, dayLabel, escapeHtml, fullDate, money, money0, pct } from './format.js';
import { cashflowChart, donutChart, progressBar } from './charts.js';
import {
  accountBalance, accountById, categoryById, netWorth, spentInCategory,
  state, totalIncome, totalSpent,
} from './state.js';

const e = escapeHtml;

function categoryRows() {
  return state.categories.map((c) => {
    const spent = spentInCategory(c.id);
    return { ...c, spent, left: c.budget - spent, percent: pct(spent, c.budget) };
  });
}

function txRow(t) {
  const cat = categoryById(t.category);
  const acc = accountById(t.account);
  const cls = t.amount >= 0 ? 'pos' : 'neg';
  return `<tr>
<td data-label="Date">${dayLabel(t.date)}</td>
<td data-label="Description">${e(t.text)}</td>
<td data-label="Category"><span class="chip"><span class="dot" style="background:${cat.color}"></span>${e(cat.name)}</span></td>
<td data-label="Account">${e(acc.name)}</td>
<td data-label="Amount" class="amount ${cls}">${money(t.amount, { sign: true })}</td>
<td class="row-actions"><button type="button" class="mini" data-action="edit-tx" data-id="${t.id}">Edit</button> <button type="button" class="mini danger" data-action="delete-tx" data-id="${t.id}">Delete</button></td>
</tr>`;
}

export function dashboardView() {
  const income = totalIncome();
  const spent = totalSpent();
  const left = income - spent;
  const rows = categoryRows().sort((a, b) => b.percent - a.percent);
  const topRows = rows.slice(0, 6);
  const alerts = rows.filter((r) => r.percent >= 90);
  const slices = categoryRows()
    .filter((r) => r.spent > 0)
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 7)
    .map((r) => ({ name: r.name, value: r.spent, color: r.color }));
  const otherSpent = categoryRows().filter((r) => r.spent > 0).sort((a, b) => b.spent - a.spent).slice(7)
    .reduce((s, r) => s + r.spent, 0);
  if (otherSpent > 0) slices.push({ name: 'Other', value: otherSpent, color: '#a8a29e' });
  const upcoming = state.bills.filter((b) => !b.paid).slice(0, 4);
  const recent = [...state.transactions].slice(-6).reverse();
  const savingsRate = pct(income - spent + spentInCategory('savings'), income);

  return `<section class="hero">
<div>
<p class="eyebrow">${e(HOUSEHOLD.monthLabel)} · ${e(HOUSEHOLD.home)}</p>
<h1>Good evening, Ellerys.</h1>
<p class="lede">You have <strong>${money(left)}</strong> left of November's income after
${money(spent)} of spending and saving. The rent is paid, two salaries are in,
and the Coast Trip fund is two-thirds of the way there.</p>
</div>
<div class="hero-card">
<span class="hero-label">Safe to spend today</span>
<strong>${money(left / 2)}</strong>
<span class="hero-note">Half of what's left, keeping the rest for December's first bills.</span>
</div>
</section>

${state.notice ? `<p class="notice" role="status">${e(state.notice)}</p>` : ''}

<section class="cards" aria-label="Month summary">
<article class="card"><span>Money in</span><strong>${money(income)}</strong><small>3 payments · last: freelance logo, 20 Nov</small></article>
<article class="card"><span>Money out</span><strong>${money(spent)}</strong><small>${state.transactions.filter((t) => t.amount < 0).length} payments in November</small></article>
<article class="card"><span>Left this month</span><strong>${money(left)}</strong><small>Savings rate ${savingsRate}% including goal transfers</small></article>
<article class="card"><span>Net worth</span><strong>${money(netWorth())}</strong><small>All four accounts, below</small></article>
</section>

<section class="grid-two">
<div class="panel">
<h2>Accounts</h2>
<ul class="accounts">
${state.accounts.map((a) => `<li><div><strong>${e(a.name)}</strong><small>${e(a.bank)}</small></div><span class="${accountBalance(a.id) < 0 ? 'neg' : ''}">${money(accountBalance(a.id))}</span></li>`).join('\n')}
</ul>
<p class="note">The Maple card balance is what we owe; the payment of $250.00 is due 18 December (see <a href="#/bills">Bills</a>).</p>
</div>
<div class="panel">
<h2>Where the money went</h2>
<div class="donut-wrap">${donutChart(slices, 'spent in Nov', money0(spent))}
<ul class="legend-list">${slices.map((s) => `<li><span class="dot" style="background:${s.color}"></span>${e(s.name)} <b>${money(s.value)}</b></li>`).join('')}</ul>
</div>
</div>
</section>

<section class="grid-two">
<div class="panel">
<h2>Budget snapshot</h2>
<ul class="budget-list">
${topRows.map((r) => `<li><div class="budget-head"><span><span class="dot" style="background:${r.color}"></span>${e(r.name)}</span><b>${money(r.spent)} of ${money0(r.budget)}</b></div>${progressBar(r.percent, r.percent > 100 ? '#c0392b' : r.percent >= 90 ? '#d97706' : r.color)}<small>${r.left >= 0 ? `${money(r.left)} left` : `${money(-r.left)} over`} · ${r.percent}% used</small></li>`).join('\n')}
</ul>
<p><a class="button" href="#/budget">See the full budget</a></p>
</div>
<div class="panel">
<h2>Coming up</h2>
<ul class="bill-list">
${upcoming.map((b) => `<li><div><strong>${e(b.name)}</strong><small>Due ${fullDate(b.due)} · in ${daysUntil(b.due)} days · ${e(b.account)}</small></div><b>${money(b.amount)}</b></li>`).join('\n')}
</ul>
${alerts.length ? `<div class="alert"><strong>Watch out:</strong> ${alerts.map((r) => `${e(r.name)} is at ${r.percent}% of its ${money0(r.budget)} budget`).join('; ')}. See <a href="#/budget">Budget</a> to adjust.</div>` : ''}
<p><a class="button" href="#/bills">All bills &amp; payments</a> <a class="button ghost" href="#/goals">Savings goals</a></p>
</div>
</section>

<section class="panel">
<h2>Recent activity</h2>
<div class="table-wrap"><table>
<thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Account</th><th class="num">Amount</th><th></th></tr></thead>
<tbody>${recent.map(txRow).join('\n')}</tbody>
</table></div>
<p><a class="button" href="#/transactions">All ${state.transactions.length} transactions</a></p>
</section>`;
}

export function transactionsView() {
  const { category, query } = state.txFilter;
  const list = [...state.transactions].reverse().filter((t) => {
    const inCategory = category === 'all' || t.category === category;
    const inQuery = !query || t.text.toLowerCase().includes(query.toLowerCase());
    return inCategory && inQuery;
  });
  const shownOut = list.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0);
  const shownIn = list.filter((t) => t.category === 'income').reduce((s, t) => s + t.amount, 0);
  const editing = state.editingTxId
    ? state.transactions.find((t) => t.id === state.editingTxId)
    : null;
  const catOptions = [{ id: 'income', name: 'Income' }, ...state.categories]
    .map((c) => `<option value="${c.id}">${e(c.name)}</option>`).join('');
  const accOptions = state.accounts
    .map((a) => `<option value="${a.id}">${e(a.name)}</option>`).join('');

  return `<h1>Transactions</h1>
<p class="lede">Every payment in and out of the Ellery accounts in November 2026.
Add your own, edit a row, or delete one — the dashboard, budget and report
update everywhere at once.</p>
${state.notice ? `<p class="notice" role="status">${e(state.notice)}</p>` : ''}

<section class="panel">
<h2>${editing ? `Edit transaction #${editing.id}` : 'Add a transaction'}</h2>
<form id="tx-form" class="tx-form">
<label>Date <input type="date" id="tx-date" required value="${editing ? editing.date : '2026-11-28'}"></label>
<label class="grow">Description <input type="text" id="tx-text" required maxlength="80" placeholder="e.g. Juniper Market — weekly shop" value="${editing ? e(editing.text) : ''}"></label>
<label>Category <select id="tx-category">${catOptions}</select></label>
<label>Account <select id="tx-account">${accOptions}</select></label>
<label>Type <select id="tx-type"><option value="expense">Money out</option><option value="income">Money in</option></select></label>
<label>Amount <input type="number" id="tx-amount" required min="0.01" step="0.01" placeholder="0.00" value="${editing ? Math.abs(editing.amount) : ''}"></label>
<button type="submit" class="button">${editing ? 'Save changes' : 'Add transaction'}</button>
${editing ? '<button type="button" class="button ghost" id="tx-cancel">Cancel edit</button>' : ''}
</form>
</section>

<section class="panel">
<div class="filter-row">
<label>Category <select id="tx-filter-category">
<option value="all">All categories</option>
${[{ id: 'income', name: 'Income' }, ...state.categories].map((c) => `<option value="${c.id}" ${category === c.id ? 'selected' : ''}>${e(c.name)}</option>`).join('')}
</select></label>
<label class="grow">Search <input type="search" id="tx-search" placeholder="Search descriptions…" value="${e(query)}"></label>
<p class="filter-total">Showing ${list.length} of ${state.transactions.length} · in ${money(shownIn)} · out ${money(shownOut)}</p>
</div>
<div class="table-wrap"><table>
<thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Account</th><th class="num">Amount</th><th></th></tr></thead>
<tbody>${list.length ? list.map(txRow).join('\n') : '<tr><td colspan="6">No transactions match. Clear the search or pick another category.</td></tr>'}</tbody>
</table></div>
</section>`;
}

export function budgetView() {
  const rows = categoryRows();
  const totalBudget = rows.reduce((s, r) => s + r.budget, 0);
  const totalSpentAmt = rows.reduce((s, r) => s + r.spent, 0);
  return `<h1>November budget</h1>
<p class="lede">Fourteen envelopes for November 2026. Spending so far is
<strong>${money(totalSpentAmt)}</strong> of <strong>${money(totalBudget)}</strong> planned
(${pct(totalSpentAmt, totalBudget)}%). Change any monthly amount and save it —
the bars, the dashboard and the safe-to-spend figure all follow.</p>
${state.notice ? `<p class="notice" role="status">${e(state.notice)}</p>` : ''}
<section class="panel">
<ul class="budget-full">
${rows.map((r) => `<li>
<div class="budget-head"><span><span class="dot" style="background:${r.color}"></span><strong>${e(r.name)}</strong></span>
<span>${money(r.spent)} spent · <b class="${r.left < 0 ? 'neg' : ''}">${r.left >= 0 ? `${money(r.left)} left` : `${money(-r.left)} over budget`}</b> · ${r.percent}%</span></div>
${progressBar(r.percent, r.percent > 100 ? '#c0392b' : r.percent >= 90 ? '#d97706' : r.color)}
<form class="budget-form" data-id="${r.id}">
<label>Monthly budget <input type="number" name="budget" min="0" step="1" value="${r.budget}"></label>
<button type="submit" class="mini">Save</button>
</form>
</li>`).join('\n')}
</ul>
<div class="alert tip"><strong>How we plan:</strong> fixed costs (rent, insurance, utilities) are paid first,
then $550.00 moves to savings and goals on the 1st. Dining Out is the envelope to watch —
at ${rows.find((r) => r.id === 'dining').percent}% with three days left, one more family
dinner out would need about ${money(45)} from the Entertainment envelope.</div>
</section>`;
}

export function billsView() {
  const unpaid = state.bills.filter((b) => !b.paid);
  const totalDue = unpaid.reduce((s, b) => s + b.amount, 0);
  return `<h1>Bills &amp; upcoming payments</h1>
<p class="lede">Eight payments fall due between 1 and 18 December, totalling
<strong>${money(totalDue)}</strong> still to pay. Main Checking holds
<strong>${money(accountBalance('checking'))}</strong>, so every one is covered.
Mark a bill paid or switch its autopay — the totals update straight away.</p>
${state.notice ? `<p class="notice" role="status">${e(state.notice)}</p>` : ''}
<section class="panel">
<ul class="bill-full">
${state.bills.map((b) => `<li class="${b.paid ? 'paid' : ''}">
<div class="bill-main"><strong>${e(b.name)}</strong>
<small>${e(b.category)} · pays from ${e(b.account)} · ${b.autopay ? 'Autopay on' : 'Pay by hand'}</small></div>
<div class="bill-due"><b>${money(b.amount)}</b><small>Due ${fullDate(b.due)}${b.paid ? ' · Paid' : ` · in ${daysUntil(b.due)} days`}</small></div>
<div class="bill-actions">
<button type="button" class="mini" data-action="bill-paid" data-id="${b.id}">${b.paid ? 'Undo paid' : 'Mark paid'}</button>
<button type="button" class="mini ghost" data-action="bill-autopay" data-id="${b.id}">Autopay: ${b.autopay ? 'On' : 'Off'}</button>
</div></li>`).join('\n')}
</ul>
<p class="note">Two bills are not on autopay: the electric bill (the amount changes each month, so Maya
checks it first) and water &amp; sewer. Everything else pays itself from Main Checking.</p>
</section>`;
}

export function goalsView() {
  return `<h1>Savings goals</h1>
<p class="lede">Five goals, one habit: money moves on payday, before it can be spent.
Add a contribution to any goal and its bar, its finish date and the dashboard all update.</p>
${state.notice ? `<p class="notice" role="status">${e(state.notice)}</p>` : ''}
<section class="goal-grid">
${state.goals.map((g) => {
    const percent = pct(g.saved, g.target);
    const remaining = g.target - g.saved;
    const months = remaining > 0 ? Math.ceil(remaining / g.monthly) : 0;
    return `<article class="panel goal">
<h2>${e(g.name)}</h2>
<p class="goal-amount"><strong>${money(g.saved)}</strong> of ${money(g.target)} · ${percent}%</p>
${progressBar(percent, '#2f7d4f')}
<p>${e(g.note)}</p>
<p class="note">${remaining > 0 ? `${money(remaining)} to go · ${money(g.monthly)} a month · on track for ${e(g.deadline)} (about ${months} more contribution${months === 1 ? '' : 's'})` : 'Fully funded — well done.'}</p>
<form class="goal-form" data-id="${g.id}">
<label>Add <input type="number" name="amount" min="1" step="1" placeholder="25"></label>
<button type="submit" class="mini">Contribute</button>
</form>
</article>`;
  }).join('\n')}
</section>`;
}

export function reportView() {
  const income = totalIncome();
  const spent = totalSpent();
  const saved = income - spent;
  const flow = CASHFLOW.map((m) => (m.month === 'Nov' ? { ...m, income, spent } : m));
  const compare = Object.keys(LAST_MONTH).map((id) => {
    const cat = categoryById(id);
    const now = spentInCategory(id);
    const was = LAST_MONTH[id];
    const diff = now - was;
    return { name: cat.name, color: cat.color, now, was, diff };
  });
  const top = categoryRows().filter((r) => r.spent > 0).sort((a, b) => b.spent - a.spent).slice(0, 5);
  return `<h1>November report</h1>
<p class="lede">The month in one page: <strong>${money(income)}</strong> came in,
<strong>${money(spent)}</strong> went out, and <strong>${money(saved)}</strong> stayed in the
everyday accounts. Counting the ${money(spentInCategory('savings'))} moved to savings goals,
the month's savings rate is ${pct(saved + spentInCategory('savings'), income)}%.</p>
<section class="panel">
<h2>Income vs spending — June to November</h2>
${cashflowChart(flow)}
<p class="note">November's bars are drawn from the live ledger on this site; the earlier
months are the family's closed monthly totals.</p>
</section>
<section class="grid-two">
<div class="panel">
<h2>Biggest categories</h2>
<ol class="top-list">
${top.map((r) => `<li><span><span class="dot" style="background:${r.color}"></span>${e(r.name)}</span><b>${money(r.spent)}</b><small>${pct(r.spent, spent)}% of all spending</small></li>`).join('\n')}
</ol>
</div>
<div class="panel">
<h2>November vs October</h2>
<div class="table-wrap"><table>
<thead><tr><th>Category</th><th class="num">Oct</th><th class="num">Nov</th><th class="num">Change</th></tr></thead>
<tbody>
${compare.map((r) => `<tr><td><span class="dot" style="background:${r.color}"></span>${e(r.name)}</td><td class="num">${money(r.was)}</td><td class="num">${money(r.now)}</td><td class="num ${r.diff > 0 ? 'neg' : 'pos'}">${r.diff > 0 ? '+' : '−'}${money(Math.abs(r.diff)).slice(0)}</td></tr>`).join('\n')}
</tbody></table></div>
</div>
</section>
<section class="panel">
<h2>What we learned</h2>
<ul class="learned">
<li><strong>Groceries fell ${money(LAST_MONTH.groceries - spentInCategory('groceries'))}</strong> after switching the big weekly shop to Juniper Market's own-brand staples — the third month in a row under the $700.00 envelope.</li>
<li><strong>Dining is the pressure point:</strong> ${money(spentInCategory('dining'))} of a ${money(220)} envelope, helped along by the anniversary dinner at Trattoria Lupo. December's envelope stays at $220.00, with two birthdays already booked inside it.</li>
<li><strong>Fixed costs are steady:</strong> housing, insurance and utilities together were ${money(spentInCategory('housing') + spentInCategory('insurance') + spentInCategory('utilities'))}, ${pct(spentInCategory('housing') + spentInCategory('insurance') + spentInCategory('utilities'), spent)}% of spending — the share we aim to keep under 45%.</li>
<li><strong>The card is under control:</strong> ${money(-accountBalance('card'))} owed on the Maple card against ${money(accountBalance('savings'))} in Joint Savings; the $250.00 December payment clears the November spending on it.</li>
</ul>
<p><a class="button" href="#/budget">Review the budget</a> <a class="button ghost" href="#/goals">Check the goals</a></p>
</section>`;
}

export function settingsView() {
  const s = state.settings;
  return `<h1>Settings</h1>
<p class="lede">How The Hearth Ledger works for the Ellery household. Save a change and
every page — amounts, currency symbols and alerts included — uses it at once.</p>
${state.notice ? `<p class="notice" role="status">${e(state.notice)}</p>` : ''}
<section class="panel">
<form id="settings-form" class="settings-form">
<label>Household name <input type="text" id="set-name" value="${e(s.householdName)}" maxlength="40"></label>
<label>Currency <select id="set-currency">
<option value="USD" ${s.currency === 'USD' ? 'selected' : ''}>US Dollar ($)</option>
<option value="EUR" ${s.currency === 'EUR' ? 'selected' : ''}>Euro (€)</option>
<option value="GBP" ${s.currency === 'GBP' ? 'selected' : ''}>British Pound (£)</option>
</select></label>
<label>Budget month starts on day <input type="number" id="set-month-start" min="1" max="28" value="${s.monthStart}"></label>
<label class="check"><input type="checkbox" id="set-alerts" ${s.overspendAlerts ? 'checked' : ''}> Warn us when a category passes 90% of its budget</label>
<label class="check"><input type="checkbox" id="set-reminders" ${s.billReminders ? 'checked' : ''}> Remind us 3 days before a bill that is not on autopay</label>
<label class="check"><input type="checkbox" id="set-rollover" ${s.rollover ? 'checked' : ''}> Roll unspent envelope money into next month</label>
<button type="submit" class="button">Save settings</button>
</form>
</section>
<section class="panel">
<h2>About this ledger</h2>
<p>The Hearth Ledger is the Ellery family's own budget book for ${e(HOUSEHOLD.home)} —
Maya, Tom, June and Theo. It keeps one month at a time, in plain figures, with no
accounts to connect and nothing leaving the house: every number on these pages is
worked out from the transactions listed under <a href="#/transactions">Transactions</a>.</p>
</section>`;
}

export function notFoundView() {
  return `<h1>Page not found</h1>
<p class="lede">There is no page at this address in The Hearth Ledger.
Try the <a href="#/">dashboard</a>, the <a href="#/budget">budget</a> or the
<a href="#/transactions">transactions</a>.</p>`;
}

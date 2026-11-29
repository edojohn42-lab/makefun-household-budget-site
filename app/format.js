// Formatting helpers: money in the household's chosen currency, dates and
// percentages. Money is stored in US dollars; format.js converts for display
// using the rates in data.js when Settings changes the currency.

import { CURRENCIES } from './data.js';

let currencyCode = 'USD';

export function setCurrency(code) {
  if (CURRENCIES[code]) currencyCode = code;
}

export function getCurrency() {
  return currencyCode;
}

// Format a dollar amount in the active currency, e.g. $1,234.56 or -$42.60.
export function money(dollars, { sign = false } = {}) {
  const c = CURRENCIES[currencyCode];
  const value = dollars * c.rate;
  const body = Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (value < 0) return `-${c.symbol}${body}`;
  return `${sign ? '+' : ''}${c.symbol}${body}`;
}

// Whole-dollar format for chart labels and big totals, e.g. $6,525.
export function money0(dollars) {
  const c = CURRENCIES[currencyCode];
  const value = Math.round(dollars * c.rate);
  const body = Math.abs(value).toLocaleString('en-US');
  return value < 0 ? `-${c.symbol}${body}` : `${c.symbol}${body}`;
}

// '2026-11-04' -> 'Tue 4 Nov'
export function dayLabel(iso) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

// '2026-12-01' -> '1 Dec 2026'
export function fullDate(iso) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Days from 28 Nov 2026 (the ledger's "today") until an ISO date.
export function daysUntil(iso) {
  const today = new Date('2026-11-28T12:00:00');
  const due = new Date(`${iso}T12:00:00`);
  return Math.round((due - today) / 86400000);
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

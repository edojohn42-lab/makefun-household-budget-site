// Charts drawn as inline SVG from the ledger's own numbers: a spending
// donut, a six-month income-versus-spending bar chart, and a safe-to-spend
// gauge. No libraries, no images, no network.

import { money0 } from './format.js';

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(cx, cy, rOuter, rInner, startDeg, endDeg) {
  const [x1, y1] = polar(cx, cy, rOuter, startDeg);
  const [x2, y2] = polar(cx, cy, rOuter, endDeg);
  const [x3, y3] = polar(cx, cy, rInner, endDeg);
  const [x4, y4] = polar(cx, cy, rInner, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
}

// Donut of spending by category. slices: [{name, value, color}]
export function donutChart(slices, centreLabel, centreValue) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  let angle = 0;
  const parts = slices.map((s) => {
    const sweep = (s.value / total) * 360;
    const path = arcPath(110, 110, 100, 62, angle + 0.7, angle + sweep - 0.7);
    angle += sweep;
    return `<path d="${path}" fill="${s.color}"><title>${s.name}: ${money0(s.value)}</title></path>`;
  });
  return `<svg viewBox="0 0 220 220" class="donut" role="img" aria-label="Spending by category">
${parts.join('\n')}
<text x="110" y="104" text-anchor="middle" class="donut-value">${centreValue}</text>
<text x="110" y="126" text-anchor="middle" class="donut-label">${centreLabel}</text>
</svg>`;
}

// Grouped bars: income (green) against spending (terracotta) per month.
export function cashflowChart(months) {
  const w = 640, h = 250, base = 205, top = 18;
  const max = Math.max(...months.flatMap((m) => [m.income, m.spent])) * 1.12;
  const step = w / months.length;
  const barW = 26;
  const bars = months.map((m, i) => {
    const cx = step * i + step / 2;
    const ih = ((m.income / max) * (base - top));
    const sh = ((m.spent / max) * (base - top));
    return `<rect x="${(cx - barW - 3).toFixed(1)}" y="${(base - ih).toFixed(1)}" width="${barW}" height="${ih.toFixed(1)}" rx="4" fill="#2f7d4f"><title>${m.month} income ${money0(m.income)}</title></rect>
<rect x="${(cx + 3).toFixed(1)}" y="${(base - sh).toFixed(1)}" width="${barW}" height="${sh.toFixed(1)}" rx="4" fill="#c65d21"><title>${m.month} spent ${money0(m.spent)}</title></rect>
<text x="${cx}" y="${base + 22}" text-anchor="middle" class="axis-label">${m.month}</text>
<text x="${cx}" y="${base + 40}" text-anchor="middle" class="axis-saved">saved ${money0(m.income - m.spent)}</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" class="cashflow" role="img" aria-label="Income and spending, June to November">
<line x1="8" y1="${base}" x2="${w - 8}" y2="${base}" stroke="#d8cfc0" stroke-width="2"/>
${bars.join('\n')}
</svg>
<p class="legend"><span class="swatch income"></span> Income <span class="swatch spent"></span> Spent</p>`;
}

// A thin progress bar used for budgets and goals.
export function progressBar(percent, color) {
  const width = Math.min(100, Math.max(0, percent));
  return `<span class="bar"><span class="bar-fill" style="width:${width}%;background:${color}"></span></span>`;
}

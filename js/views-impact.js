/* =========================================================
   Share & Care — Impact Dashboard View
   Live metrics computed from collected donations, SVG charts & CSV export
   ========================================================= */

window.ShareCare = window.ShareCare || {};

(function (SC) {
  'use strict';

  const { escapeHtml, ICONS } = SC.utils;

  function renderMonthlyBarChart(series) {
    const width = 560;
    const height = 240;
    const padL = 42;
    const padR = 16;
    const padT = 18;
    const padB = 34;
    const chartW = width - padL - padR;
    const chartH = height - padT - padB;
    const maxVal = Math.max(100, ...series.map((s) => s.meals + s.education)) * 1.12;
    const stepW = chartW / series.length;
    const barW = Math.min(34, stepW * 0.56);

    const gridLines = [0, 0.25, 0.5, 0.75, 1]
      .map((frac) => {
        const y = padT + chartH * (1 - frac);
        const val = Math.round(maxVal * frac);
        return `
          <line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="#EAE3D7" stroke-width="1" />
          <text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#6E7771" font-size="10.5">${val}</text>
        `;
      })
      .join('');

    const bars = series
      .map((s, idx) => {
        const cx = padL + stepW * idx + stepW / 2;
        const mealsH = (s.meals / maxVal) * chartH;
        const eduH = (s.education / maxVal) * chartH;
        const yMeals = padT + chartH - mealsH;
        const yEdu = yMeals - eduH;
        const total = s.meals + s.education;
        return `
          <g>
            <rect x="${cx - barW / 2}" y="${yMeals}" width="${barW}" height="${Math.max(0, mealsH)}" rx="4"
              fill="${s.isCurrent ? '#D4653B' : '#DF9576'}" />
            <rect x="${cx - barW / 2}" y="${yEdu}" width="${barW}" height="${Math.max(0, eduH)}" rx="4"
              fill="${s.isCurrent ? '#245446' : '#7EA395'}" />
            <text x="${cx}" y="${Math.max(12, yEdu - 6)}" text-anchor="middle" fill="${s.isCurrent ? '#16332A' : '#535C56'}" font-size="10.5" font-weight="${s.isCurrent ? '800' : '600'}">${total}</text>
            <text x="${cx}" y="${height - 12}" text-anchor="middle" fill="${s.isCurrent ? '#16332A' : '#6E7771'}" font-size="10.5" font-weight="${s.isCurrent ? '700' : '500'}">${escapeHtml(s.label)}</text>
          </g>
        `;
      })
      .join('');

    return `
      <svg viewBox="0 0 ${width} ${height}" style="width:100%;height:auto;display:block;" role="img" aria-label="Monthly meals and education items chart">
        ${gridLines}
        ${bars}
      </svg>
      <div style="display:flex;gap:1.1rem;font-size:0.78rem;color:var(--ink-secondary);font-weight:600;margin-top:0.5rem;flex-wrap:wrap;">
        <span><span class="legend-dot" style="background:#D4653B;"></span>Meals Rescued (current month highlighted)</span>
        <span><span class="legend-dot" style="background:#245446;"></span>Books &amp; Stationery Kits</span>
      </div>
    `;
  }

  function renderDonut(meals, books, stationery) {
    const total = Math.max(1, meals + books + stationery);
    const segments = [
      { label: 'Surplus Food (Meals)', value: meals, color: '#D4653B' },
      { label: 'Books', value: books, color: '#3D6889' },
      { label: 'Stationery Kits', value: stationery, color: '#245446' },
    ];
    const r = 56;
    const c = 2 * Math.PI * r;
    let offsetAcc = 0;

    const arcs = segments
      .map((seg) => {
        const len = (seg.value / total) * c;
        const dashOffset = -offsetAcc;
        offsetAcc += len;
        return `<circle cx="76" cy="76" r="${r}" fill="none" stroke="${seg.color}" stroke-width="22"
          stroke-dasharray="${len.toFixed(2)} ${c.toFixed(2)}" stroke-dashoffset="${dashOffset.toFixed(2)}" />`;
      })
      .join('');

    return `
      <div class="donut-wrap">
        <svg width="152" height="152" viewBox="0 0 152 152" role="img" aria-label="Category share donut chart">
          <g transform="rotate(-90 76 76)">
            <circle cx="76" cy="76" r="${r}" fill="none" stroke="#ECE4D7" stroke-width="22" />
            ${arcs}
          </g>
          <text x="76" y="72" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="22" font-weight="600" fill="#16332A">${SC.utils.formatNumber(meals + books + stationery)}</text>
          <text x="76" y="90" text-anchor="middle" font-size="10.5" font-weight="700" fill="#6E7771">TOTAL UNITS</text>
        </svg>
        <div class="donut-legend">
          ${segments
            .map((seg) => {
              const pct = Math.round((seg.value / total) * 100);
              return `
              <div class="donut-legend-row">
                <span><span class="legend-dot" style="background:${seg.color};"></span>${escapeHtml(seg.label)}</span>
                <strong class="tabular">${seg.value} (${pct}%)</strong>
              </div>
            `;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  function render() {
    if (!SC.store.getState().demoFlags.impactViewed) {
      setTimeout(() => {
        SC.store.setDemoFlag('impactViewed', true);
        if (SC.app && SC.app.refreshChrome) SC.app.refreshChrome();
      }, 0);
    }

    const state = SC.store.getState();
    const m = SC.store.computeImpactMetrics();
    const last = state.lastImpactEvent;
    const maxRec = Math.max(1, ...m.topRecipients.map((r) => r.total));

    return `
      <div class="page-header">
        <div class="container page-header-row">
          <div>
            <div class="eyebrow">${ICONS.leaf} Live Community Outcomes</div>
            <h1 class="page-title">Impact Dashboard</h1>
            <p class="page-subtitle">
              Every metric on this dashboard is computed directly from <strong>Collected</strong> donations — zero static numbers. Complete another pickup in Tracking to watch totals, CO₂e savings, and charts update instantaneously.
            </p>
          </div>
          <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
            <a href="#/tracking" class="btn btn-outline btn-sm">Go to Tracking</a>
            <button type="button" class="btn btn-primary btn-sm" id="export-impact-csv">
              ${ICONS.download} Download CSV Report
            </button>
          </div>
        </div>
      </div>

      <div class="container">
        ${
          last
            ? `
          <div class="impact-highlight" role="status">
            <div>
              <div style="font-size:0.74rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#BFE3CE;margin-bottom:0.2rem;">Latest Completed Donation · Live Update</div>
              <h3>+${last.quantity} ${escapeHtml(last.unit)} delivered to ${escapeHtml(last.recipientName)}</h3>
              <p>From ${escapeHtml(last.donorName)} · Avoided <strong>+${last.co2Kg} kg CO₂e</strong> · Recorded ${escapeHtml(SC.utils.formatDateTime(last.at))}</p>
            </div>
            <a href="#/tracking" class="btn btn-terra btn-sm">Track More Donations</a>
          </div>
        `
            : `
          <div class="form-banner sage" style="margin-bottom:1.4rem;">
            <div class="form-banner-text">
              <strong>Live calculation active:</strong> Mark any active donation as <strong>Collected</strong> in Tracking to watch these KPIs jump with green <code>+delta</code> indicators.
            </div>
            <a href="#/tracking" class="btn btn-primary btn-sm">Open Tracking →</a>
          </div>
        `
        }

        <!-- KPI Grid -->
        <div class="grid-4" style="margin-bottom:1.4rem;">
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Meals Rescued</span>
              ${m.deltaMeals > 0 ? `<span class="delta-chip tabular">+${m.deltaMeals} new</span>` : ''}
            </div>
            <div class="kpi-value">${SC.utils.formatNumber(m.meals)}</div>
            <div class="kpi-sub">Nourishing children across ${m.recipientsServed} homes</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">CO₂e Avoided</span>
              ${last ? `<span class="delta-chip tabular">+${last.co2Kg} kg</span>` : ''}
            </div>
            <div class="kpi-value">${m.co2Kg} <span style="font-size:1.1rem;font-weight:500;">kg</span></div>
            <div class="kpi-sub">Equivalent to ~${Math.round(m.co2Kg * 4.1)} km car travel offset</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Books &amp; Stationery</span>
              ${m.deltaEdu > 0 ? `<span class="delta-chip tabular">+${m.deltaEdu} new</span>` : ''}
            </div>
            <div class="kpi-value">${SC.utils.formatNumber(m.eduTotal)}</div>
            <div class="kpi-sub">${m.books} books · ${m.stationery} stationery kits</div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Estimated Value</span>
            </div>
            <div class="kpi-value">₹${SC.utils.formatNumber(m.estValueInr)}</div>
            <div class="kpi-sub">${m.completedCount} collected handovers · ${m.donorsActive} active donors</div>
          </div>
        </div>

        <!-- Charts Row -->
        <div class="grid-2" style="margin-bottom:1.4rem;">
          <div class="chart-card">
            <h3>Monthly Sharing Trend</h3>
            <p class="chart-sub">Historical city activity plus live current-month collected totals</p>
            ${renderMonthlyBarChart(m.monthlySeries)}
          </div>

          <div class="chart-card">
            <h3>Donation Category Breakdown</h3>
            <p class="chart-sub">Share of all collected meals, books, and stationery kits</p>
            ${renderDonut(m.meals, m.books, m.stationery)}
            <div style="margin-top:1.15rem;padding-top:0.85rem;border-top:1px solid var(--border);font-size:0.79rem;color:var(--ink-muted);">
              <strong>Methodology:</strong> ${SC.data.IMPACT_FACTORS.foodCo2PerMealKg} kg CO₂e/meal · ${SC.data.IMPACT_FACTORS.bookCo2PerUnitKg} kg CO₂e/book · ${SC.data.IMPACT_FACTORS.stationeryCo2PerKitKg} kg CO₂e/stationery kit (conservative lifecycle estimates).
            </div>
          </div>
        </div>

        <!-- Top Homes + Impact Ledger -->
        <div class="chart-card" style="margin-bottom:1.4rem;">
          <h3>Organisations Supported (Collected Units)</h3>
          <p class="chart-sub">Combined meals, books, and stationery kits received by each orphanage</p>
          <div class="hbar-list">
            ${m.topRecipients
              .map(
                (r) => `
              <div class="hbar-row">
                <div class="hbar-head">
                  <span>${escapeHtml(r.name)}</span>
                  <span class="tabular">${r.total} units</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${Math.round((r.total / maxRec) * 100)}%"></div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="section-head" style="margin-bottom:0.8rem;">
          <div>
            <h2 class="section-title" style="font-size:1.45rem;">Completed Handover Ledger</h2>
            <p class="section-sub">Verified donations contributing to the metrics above.</p>
          </div>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Donation</th>
                <th>Donor → Recipient</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>CO₂e Saved</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${m.collectedMatches
                .map((row) => {
                  const co2 =
                    row.category === 'food'
                      ? (row.quantityAllocated * SC.data.IMPACT_FACTORS.foodCo2PerMealKg).toFixed(1)
                      : row.category === 'books'
                      ? (row.quantityAllocated * SC.data.IMPACT_FACTORS.bookCo2PerUnitKg).toFixed(1)
                      : (row.quantityAllocated * SC.data.IMPACT_FACTORS.stationeryCo2PerKitKg).toFixed(1);
                  return `
                  <tr class="${row.isRecentImpact ? 'row-new' : ''}">
                    <td class="tabular">${escapeHtml(SC.utils.formatDateTime(row.collectedAt || row.updatedAt))}</td>
                    <td>
                      <strong>${escapeHtml(row.title)}</strong>
                      ${row.isRecentImpact ? `<span class="delta-chip" style="margin-left:6px;">New</span>` : ''}
                    </td>
                    <td>${escapeHtml(row.donorName)} → <strong>${escapeHtml(row.recipientName)}</strong></td>
                    <td>${SC.components.categoryBadge(row.category)}</td>
                    <td class="tabular"><strong>${row.quantityAllocated}</strong> ${escapeHtml(row.unit)}</td>
                    <td class="tabular">${co2} kg</td>
                    <td>${SC.components.statusBadge('collected')}</td>
                  </tr>
                `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function bindEvents(container) {
    const csvBtn = container.querySelector('#export-impact-csv');
    if (csvBtn) {
      csvBtn.addEventListener('click', () => {
        const m = SC.store.computeImpactMetrics();
        const rows = [
          ['Date', 'Title', 'Donor', 'Recipient', 'Category', 'Quantity', 'Unit', 'CO2e Saved (kg)', 'Status'],
          ...m.collectedMatches.map((r) => {
            const co2 =
              r.category === 'food'
                ? (r.quantityAllocated * SC.data.IMPACT_FACTORS.foodCo2PerMealKg).toFixed(1)
                : r.category === 'books'
                ? (r.quantityAllocated * SC.data.IMPACT_FACTORS.bookCo2PerUnitKg).toFixed(1)
                : (r.quantityAllocated * SC.data.IMPACT_FACTORS.stationeryCo2PerKitKg).toFixed(1);
            return [
              SC.utils.formatDateTime(r.collectedAt || r.updatedAt),
              r.title,
              r.donorName,
              r.recipientName,
              SC.utils.categoryLabel(r.category),
              r.quantityAllocated,
              r.unit,
              co2,
              'Collected',
            ];
          }),
        ];
        SC.utils.downloadCsv('share-and-care-impact-report.csv', rows);
        SC.components.showToast('CSV exported', 'Downloaded share-and-care-impact-report.csv', { variant: 'success' });
      });
    }
  }

  SC.views = SC.views || {};
  SC.views.impact = { render, bindEvents };
})(window.ShareCare);

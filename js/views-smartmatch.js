/* =========================================================
   Share & Care — SmartMatch View
   Interactive weights, SVG proximity map, transparent rankings & allocation
   ========================================================= */

window.ShareCare = window.ShareCare || {};

(function (SC) {
  'use strict';

  const { escapeHtml, ICONS } = SC.utils;

  function renderScoreRing(score, eligible) {
    const r = 26;
    const c = 2 * Math.PI * r;
    const pct = eligible ? Math.max(0, Math.min(100, score)) : 0;
    const offset = c * (1 - pct / 100);
    const stroke = !eligible
      ? '#EED97B'
      : score >= 85
      ? '#15803D'
      : score >= 68
      ? '#2563EB'
      : '#EAB308';
    return `
      <div class="score-ring" aria-label="SmartMatch score ${eligible ? score + '%' : 'N/A'}">
        <svg width="62" height="62" viewBox="0 0 62 62">
          <circle cx="31" cy="31" r="${r}" fill="none" stroke="#E5DDD0" stroke-width="6" />
          <circle cx="31" cy="31" r="${r}" fill="none" stroke="${stroke}" stroke-width="6"
            stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
            transform="rotate(-90 31 31)" />
        </svg>
        <span class="score-ring-val tabular">${eligible ? score : '—'}</span>
      </div>
    `;
  }

  function renderProximityMap(donation, ranked) {
    const width = 520;
    const height = 290;
    const pad = 42;

    const allPoints = [
      { lat: donation.lat, lng: donation.lng },
      ...ranked.map((r) => ({ lat: r.need.lat, lng: r.need.lng })),
    ];
    const minLat = Math.min(...allPoints.map((p) => p.lat)) - 0.015;
    const maxLat = Math.max(...allPoints.map((p) => p.lat)) + 0.015;
    const minLng = Math.min(...allPoints.map((p) => p.lng)) - 0.02;
    const maxLng = Math.max(...allPoints.map((p) => p.lng)) + 0.02;

    const project = (lat, lng) => {
      const x = pad + ((lng - minLng) / Math.max(0.01, maxLng - minLng)) * (width - pad * 2);
      const y = height - pad - ((lat - minLat) / Math.max(0.01, maxLat - minLat)) * (height - pad * 2);
      return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
    };

    const donorPt = project(donation.lat, donation.lng);
    const eligibleRanked = ranked.filter((r) => r.eligible);
    const topMatch = eligibleRanked[0] || null;

    // Subtle organic neighborhood grid background
    const gridLines = [];
    for (let i = 1; i < 6; i++) {
      const y = (height / 6) * i;
      gridLines.push(`<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="#E6DEC8" stroke-width="1" />`);
    }
    for (let i = 1; i < 8; i++) {
      const x = (width / 8) * i;
      gridLines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${height}" stroke="#E6DEC8" stroke-width="1" />`);
    }

    const linesSvg = eligibleRanked
      .map((r, idx) => {
        const pt = project(r.need.lat, r.need.lng);
        const isTop = idx === 0;
        const dx = pt.x - donorPt.x;
        const dy = pt.y - donorPt.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        const nx = -dy / len;
        const ny = dx / len;
        const midX = (donorPt.x + pt.x) / 2 + (isTop ? nx * 16 : 0);
        const midY = (donorPt.y + pt.y) / 2 + (isTop ? ny * 16 : 0);
        return `
          <line x1="${donorPt.x}" y1="${donorPt.y}" x2="${pt.x}" y2="${pt.y}"
            stroke="${isTop ? '#15803D' : '#93C5FD'}"
            stroke-width="${isTop ? 2.8 : 1.4}"
            stroke-dasharray="${isTop ? '6 4' : '3 4'}" />
          ${
            isTop
              ? `<rect x="${Math.max(8, Math.min(width - 64, midX - 28))}" y="${Math.max(8, Math.min(height - 26, midY - 10))}" width="56" height="19" rx="9" fill="#15803D" />
                 <text x="${Math.max(36, Math.min(width - 36, midX))}" y="${Math.max(21, Math.min(height - 13, midY + 3))}" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">${r.distanceKm.toFixed(1)} km</text>`
              : ''
          }
        `;
      })
      .join('');

    const recPins = ranked
      .map((r) => {
        const pt = project(r.need.lat, r.need.lng);
        const isTop = topMatch && r.need.id === topMatch.need.id;
        const color = !r.eligible ? '#9CA3AF' : isTop ? '#15803D' : '#2563EB';
        const shortName =
          r.need.recipientName.length > 18
            ? r.need.recipientName.slice(0, 17) + '…'
            : r.need.recipientName;
        const labelY = pt.y > height - 56 ? pt.y - 16 : pt.y + 20;
        return `
          <g>
            ${isTop ? `<circle cx="${pt.x}" cy="${pt.y}" r="18" fill="rgba(36,84,70,0.16)" />` : ''}
            <circle cx="${pt.x}" cy="${pt.y}" r="${isTop ? 10 : 7}" fill="${color}" stroke="#fff" stroke-width="2.5" />
            ${isTop ? `<text x="${pt.x}" y="${pt.y + 3.5}" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="800">#1</text>` : ''}
            <text x="${pt.x}" y="${labelY}" text-anchor="middle" fill="#1E2421" font-size="10.5" font-weight="${isTop ? '700' : '600'}">${escapeHtml(shortName)}</text>
            ${r.eligible ? `<text x="${pt.x}" y="${labelY + 11.5}" text-anchor="middle" fill="#535C56" font-size="9.5" font-weight="600">${r.score}% · ${r.need.neighborhood}</text>` : ''}
          </g>
        `;
      })
      .join('');

    const donorLabelY = donorPt.y < 52 ? donorPt.y + 24 : donorPt.y - 16;

    return `
      <div class="map-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.65rem;">
          <h3 style="font-family:var(--font-display);font-size:1.12rem;color:var(--sage-900);">Proximity &amp; Routing Map</h3>
          <span class="tag-chip">${escapeHtml(donation.neighborhood)} Hub</span>
        </div>
        <svg class="map-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="SmartMatch neighborhood proximity map">
          <rect width="${width}" height="${height}" fill="#FEFCE8" />
          ${gridLines.join('')}
          ${linesSvg}
          ${recPins}
          <g>
            <circle cx="${donorPt.x}" cy="${donorPt.y}" r="16" fill="rgba(234,179,8,0.34)" />
            <circle cx="${donorPt.x}" cy="${donorPt.y}" r="9.5" fill="#EAB308" stroke="#1C1917" stroke-width="2.2" />
            <text x="${donorPt.x}" y="${donorLabelY}" text-anchor="middle" fill="#854D0E" font-size="11" font-weight="800">Donor: ${escapeHtml(donation.neighborhood)}</text>
          </g>
        </svg>
        <div class="map-legend">
          <span><span class="legend-dot" style="background:#EAB308;border:1px solid #1C1917;"></span>Donor Pickup</span>
          <span><span class="legend-dot" style="background:#15803D;"></span>#1 SmartMatch</span>
          <span><span class="legend-dot" style="background:#2563EB;"></span>Eligible Candidate</span>
          <span><span class="legend-dot" style="background:#9CA3AF;"></span>Different Category</span>
        </div>
      </div>
    `;
  }

  function render(params) {
    // Mark SmartMatch step viewed and update demo dock badge immediately
    if (!SC.store.getState().demoFlags.smartMatchViewed) {
      setTimeout(() => {
        SC.store.setDemoFlag('smartMatchViewed', true);
        if (SC.app && SC.app.refreshChrome) SC.app.refreshChrome();
      }, 0);
    }

    const state = SC.store.getState();
    const available = state.donations.filter((d) => d.status === 'available');
    const weights = state.ui.smartMatchWeights || { need: 40, distance: 30, urgency: 30 };

    if (!available.length) {
      return `
        <div class="page-header">
          <div class="container">
            <div class="eyebrow">Intelligent Routing</div>
            <h1 class="page-title">SmartMatch Engine</h1>
          </div>
        </div>
        <div class="container">
          <div class="empty-state">
            <h3>No available donations waiting to be matched</h3>
            <p>Post a surplus meal, book, or stationery listing to see SmartMatch rank suitable orphanages in real time.</p>
            <a href="#/post?type=donation&preset=40meals" class="btn btn-terra">Post 40 Surplus Meals</a>
          </div>
        </div>
      `;
    }

    // Select donation (explicit param -> stored selection -> newest user-created -> first food)
    let selectedId = (params && params.donation) || state.ui.selectedDonationId;
    let selected = available.find((d) => d.id === selectedId);
    if (!selected) {
      selected =
        available.find((d) => d.isUserCreated && d.category === 'food') ||
        available.find((d) => d.category === 'food') ||
        available[0];
      state.ui.selectedDonationId = selected.id;
    }

    const ranked = SC.smartMatch.rankRecipientsForDonation(selected, state.needs, weights);
    const eligibleCount = ranked.filter((r) => r.eligible).length;
    const totalW = Math.max(1, weights.need + weights.distance + weights.urgency);
    const wPct = {
      need: Math.round((weights.need / totalW) * 100),
      distance: Math.round((weights.distance / totalW) * 100),
      urgency: Math.round((weights.urgency / totalW) * 100),
    };

    return `
      <div class="page-header">
        <div class="container page-header-row">
          <div>
            <div class="eyebrow">${ICONS.sparkles} Transparent Recommendation Engine</div>
            <h1 class="page-title">SmartMatch</h1>
            <p class="page-subtitle">
              Ranks every open orphanage request against the selected donation using <strong>Need Fit</strong>, <strong>Distance (Haversine km)</strong>, and <strong>Urgency / Deadline Alignment</strong>. Drag the weight sliders to test how rankings adapt live.
            </p>
          </div>
          <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
            <a href="#/post?type=donation&preset=40meals" class="btn btn-outline btn-sm">${ICONS.plus} Post Donation</a>
            <a href="#/register?role=recipient&preset=30meals" class="btn btn-outline btn-sm">${ICONS.plus} Add 30-Meal Recipient</a>
          </div>
        </div>
      </div>

      <div class="container sm-layout">
        <!-- Left Column: Donation Picker, Weight Controls & Map -->
        <div style="display:grid;gap:1.15rem;">
          <div class="card">
            <label class="form-label" for="sm-donation-select" style="display:block;margin-bottom:0.45rem;">Select Donation to Match</label>
            <select id="sm-donation-select" class="select">
              ${available
                .map(
                  (d) =>
                    `<option value="${escapeHtml(d.id)}" ${d.id === selected.id ? 'selected' : ''}>
                      [${escapeHtml(SC.utils.categoryLabel(d.category))}] ${escapeHtml(d.title)} — ${d.quantity} ${escapeHtml(d.unit)} (${escapeHtml(d.neighborhood)})
                    </option>`
                )
                .join('')}
            </select>

            <div style="margin-top:0.95rem;display:grid;gap:0.45rem;padding:0.85rem;border-radius:var(--radius-md);background:var(--bg);border:1px solid var(--border);">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
                <strong style="font-size:0.95rem;color:var(--sage-900);">${escapeHtml(selected.donorName)}</strong>
                ${SC.components.categoryBadge(selected.category)}
              </div>
              <div style="font-size:0.85rem;color:var(--ink-secondary);">
                <strong class="tabular">${selected.quantity} ${escapeHtml(selected.unit)}</strong> · ${escapeHtml(selected.neighborhood)} · Deadline: <strong>${escapeHtml(SC.utils.formatCountdown(selected.deadline))}</strong>
              </div>
              <div class="tag-row">
                ${(selected.dietary || []).map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join('')}
              </div>
            </div>
          </div>

          ${renderProximityMap(selected, ranked)}

          <div class="sm-weights-card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <h3 style="font-family:var(--font-display);font-size:1.1rem;color:var(--sage-900);">Scoring Weights</h3>
              <button type="button" class="btn btn-ghost btn-sm" id="sm-reset-weights">Reset (40/30/30)</button>
            </div>
            <div class="weight-row">
              <div class="weight-label">
                <span>Need &amp; Quantity Fit</span>
                <span class="tabular">${wPct.need}%</span>
              </div>
              <input type="range" id="sm-w-need" min="0" max="100" value="${weights.need}" />
            </div>
            <div class="weight-row">
              <div class="weight-label">
                <span>Proximity / Distance</span>
                <span class="tabular">${wPct.distance}%</span>
              </div>
              <input type="range" id="sm-w-dist" min="0" max="100" value="${weights.distance}" />
            </div>
            <div class="weight-row">
              <div class="weight-label">
                <span>Urgency &amp; Deadline Alignment</span>
                <span class="tabular">${wPct.urgency}%</span>
              </div>
              <input type="range" id="sm-w-urg" min="0" max="100" value="${weights.urgency}" />
            </div>
          </div>
        </div>

        <!-- Right Column: Ranked Recipients -->
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.9rem;flex-wrap:wrap;gap:0.5rem;">
            <div>
              <h2 style="font-family:var(--font-display);font-size:1.45rem;color:var(--sage-900);">
                Recommended Recipients
              </h2>
              <p style="font-size:0.86rem;color:var(--ink-secondary);">
                <strong class="tabular">${eligibleCount}</strong> compatible ${SC.utils.categoryLabel(selected.category).toLowerCase()} need${eligibleCount === 1 ? '' : 's'} ranked out of ${ranked.length} open requests.
              </p>
            </div>
          </div>

          ${
            !eligibleCount
              ? `
            <div class="empty-state">
              <h3>No open ${escapeHtml(SC.utils.categoryLabel(selected.category))} needs yet</h3>
              <p>Register an orphanage requesting ${escapeHtml(selected.unit)} (e.g., 30 meals) to see SmartMatch rank it right here.</p>
              <a href="#/register?role=recipient&preset=30meals" class="btn btn-primary">Open as Recipient (30 Meals)</a>
            </div>
          `
              : `
            <div class="sm-candidates">
              ${ranked
                .map((r, idx) => {
                  const isTop = r.eligible && idx === 0;
                  const radioName = `surplus_${escapeHtml(r.need.id)}`;
                  return `
                    <article class="match-card ${isTop ? 'top-match' : ''} ${!r.eligible ? 'ineligible' : ''}">
                      <div class="match-head">
                        <div style="min-width:0;flex:1;">
                          <div class="match-rank">
                            ${
                              isTop
                                ? `${ICONS.sparkles} #1 Top Recommendation`
                                : r.eligible
                                ? `Rank #${idx + 1} Candidate`
                                : 'Ineligible Category'
                            }
                          </div>
                          <h3 style="font-family:var(--font-display);font-size:1.25rem;color:var(--sage-900);">
                            ${escapeHtml(r.need.recipientName)}
                          </h3>
                          <div style="font-size:0.85rem;color:var(--ink-secondary);margin-top:0.2rem;">
                            ${escapeHtml(r.need.title)} · Needs <strong class="tabular">${r.remainingNeed} ${escapeHtml(r.need.unit)}</strong>
                          </div>
                          <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin-top:0.5rem;">
                            ${SC.components.categoryBadge(r.need.category)}
                            ${SC.components.urgencyBadge(r.need.urgency)}
                            ${(() => {
                              const recAcc = state.accounts.find((a) => a.id === r.need.recipientId);
                              return SC.components.verificationBadge(recAcc ? recAcc.verificationStatus : 'pending');
                            })()}
                            <span class="tag-chip">${ICONS.pin} ${escapeHtml(r.need.neighborhood)} · ${r.distanceKm.toFixed(1)} km (~${r.estMins} min)</span>
                          </div>
                        </div>
                        ${renderScoreRing(r.score, r.eligible)}
                      </div>

                      ${
                        r.eligible
                          ? `
                        <div class="breakdown-bars">
                          <div class="breakdown-item">
                            <div class="breakdown-item-head"><span>Need Fit</span><span class="tabular">${r.breakdown.needFit}</span></div>
                            <div class="progress-track"><div class="progress-fill" style="width:${r.breakdown.needFit}%"></div></div>
                          </div>
                          <div class="breakdown-item">
                            <div class="breakdown-item-head"><span>Distance</span><span class="tabular">${r.breakdown.distanceScore}</span></div>
                            <div class="progress-track"><div class="progress-fill slate" style="width:${r.breakdown.distanceScore}%"></div></div>
                          </div>
                          <div class="breakdown-item">
                            <div class="breakdown-item-head"><span>Urgency</span><span class="tabular">${r.breakdown.urgencyScore}</span></div>
                            <div class="progress-track"><div class="progress-fill terra" style="width:${r.breakdown.urgencyScore}%"></div></div>
                          </div>
                        </div>

                        <div class="match-rationale">${escapeHtml(r.rationale)}</div>

                        ${
                          r.surplusRemaining > 0
                            ? `
                          <div class="surplus-note">
                            <strong>Surplus handling: ${selected.quantity} offered vs ${r.remainingNeed} needed (${r.surplusRemaining} extra ${escapeHtml(selected.unit)})</strong>
                            <div class="surplus-radios">
                              <label>
                                <input type="radio" name="${radioName}" value="split" checked />
                                Assign ${r.allocatedQty} &amp; keep ${r.surplusRemaining} listed
                              </label>
                              <label>
                                <input type="radio" name="${radioName}" value="all" />
                                Include all ${selected.quantity} as extra servings
                              </label>
                            </div>
                          </div>
                        `
                            : ''
                        }

                        <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
                          <button type="button" class="btn ${isTop ? 'btn-primary' : 'btn-outline'} btn-sm"
                            data-action="propose-match"
                            data-donation="${escapeHtml(selected.id)}"
                            data-need="${escapeHtml(r.need.id)}"
                            data-recipient="${escapeHtml(r.need.recipientId)}"
                            data-allocated="${r.allocatedQty}"
                            data-total="${selected.quantity}"
                            data-score="${r.score}"
                            data-dist="${r.distanceKm}"
                            data-accept="false">
                            Send Match Proposal
                          </button>
                          <button type="button" class="btn btn-terra btn-sm"
                            data-action="propose-match"
                            data-donation="${escapeHtml(selected.id)}"
                            data-need="${escapeHtml(r.need.id)}"
                            data-recipient="${escapeHtml(r.need.recipientId)}"
                            data-allocated="${r.allocatedQty}"
                            data-total="${selected.quantity}"
                            data-score="${r.score}"
                            data-dist="${r.distanceKm}"
                            data-accept="true">
                            Switch to Recipient &amp; Accept
                          </button>
                        </div>
                      `
                          : `<p style="font-size:0.84rem;color:var(--ink-muted);">${escapeHtml(r.rationale)}</p>`
                      }
                    </article>
                  `;
                })
                .join('')}
            </div>
          `
          }
        </div>
      </div>
    `;
  }

  function bindEvents(container) {
    const sel = container.querySelector('#sm-donation-select');
    if (sel) {
      sel.addEventListener('change', (e) => {
        SC.store.setSelectedDonation(e.target.value);
        SC.app.renderCurrentView();
      });
    }

    const wNeed = container.querySelector('#sm-w-need');
    const wDist = container.querySelector('#sm-w-dist');
    const wUrg = container.querySelector('#sm-w-urg');
    const resetBtn = container.querySelector('#sm-reset-weights');

    const applyWeights = () => {
      SC.store.setSmartMatchWeights({
        need: Number(wNeed.value),
        distance: Number(wDist.value),
        urgency: Number(wUrg.value),
      });
      SC.app.renderCurrentView();
    };

    if (wNeed && wDist && wUrg) {
      wNeed.addEventListener('change', applyWeights);
      wDist.addEventListener('change', applyWeights);
      wUrg.addEventListener('change', applyWeights);
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        SC.store.setSmartMatchWeights({ need: 40, distance: 30, urgency: 30 });
        SC.app.renderCurrentView();
      });
    }
  }

  SC.views = SC.views || {};
  SC.views.smartmatch = { render, bindEvents };
})(window.ShareCare);

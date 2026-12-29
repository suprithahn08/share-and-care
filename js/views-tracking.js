/* =========================================================
   Share & Care — Tracking View
   Lifecycle: Matched -> Accepted -> Pickup Confirmed -> Collected
   Live timeline, pickup confirmation modal & handover verification
   ========================================================= */

window.ShareCare = window.ShareCare || {};

(function (SC) {
  'use strict';

  const { escapeHtml, ICONS } = SC.utils;

  let statusFilter = 'active'; // 'active' | 'all' | 'matched' | 'accepted' | 'pickup_confirmed' | 'collected'

  function render() {
    const state = SC.store.getState();
    const highlightId = state.ui.highlightMatchId;
    const activeCount = state.matches.filter((m) => m.status !== 'collected').length;
    const counts = {
      all: state.matches.length,
      active: activeCount,
      matched: state.matches.filter((m) => m.status === 'matched').length,
      accepted: state.matches.filter((m) => m.status === 'accepted').length,
      pickup_confirmed: state.matches.filter((m) => m.status === 'pickup_confirmed').length,
      collected: state.matches.filter((m) => m.status === 'collected').length,
    };

    const filtered = state.matches
      .filter((m) => {
        if (statusFilter === 'all') return true;
        if (statusFilter === 'active') return m.status !== 'collected';
        return m.status === statusFilter;
      })
      .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));

    return `
      <div class="page-header">
        <div class="container page-header-row">
          <div>
            <div class="eyebrow">Live Coordination</div>
            <h1 class="page-title">Donation Tracking</h1>
            <p class="page-subtitle">
              Move donations step-by-step from <strong>Accepted</strong> to <strong>Pickup Confirmed</strong> to <strong>Collected</strong>. Completing a pickup immediately updates the Impact Dashboard.
            </p>
          </div>
          <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
            <a href="#/smartmatch" class="btn btn-outline btn-sm">${ICONS.sparkles} SmartMatch</a>
            <a href="#/impact" class="btn btn-primary btn-sm">Impact Dashboard ${ICONS.arrowRight}</a>
          </div>
        </div>
      </div>

      <div class="container">
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap;margin-bottom:1.25rem;">
          ${[
            { key: 'active', label: `Active (${counts.active})` },
            { key: 'all', label: `All (${counts.all})` },
            { key: 'matched', label: `Matched / Pending (${counts.matched})` },
            { key: 'accepted', label: `Accepted (${counts.accepted})` },
            { key: 'pickup_confirmed', label: `Pickup Confirmed (${counts.pickup_confirmed})` },
            { key: 'collected', label: `Collected (${counts.collected})` },
          ]
            .map(
              (f) => `
            <button type="button" class="btn ${statusFilter === f.key ? 'btn-primary' : 'btn-outline'} btn-sm" data-action="track-filter" data-filter="${f.key}">
              ${escapeHtml(f.label)}
            </button>
          `
            )
            .join('')}
        </div>

        ${
          !filtered.length
            ? `
          <div class="empty-state">
            <h3>No donations in this tracking stage</h3>
            <p>Try viewing <strong>All</strong> records, or send a new SmartMatch proposal to start tracking a live handover.</p>
            <div style="display:flex;gap:0.6rem;justify-content:center;flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" data-action="track-filter" data-filter="all">Show All Records</button>
              <a href="#/smartmatch" class="btn btn-primary btn-sm">Go to SmartMatch</a>
            </div>
          </div>
        `
            : `
          <div class="tracking-list">
            ${filtered
              .map((m) => renderTrackCard(m, m.id === highlightId))
              .join('')}
          </div>
        `
        }
      </div>
    `;
  }

  function renderTrackCard(m, isHighlighted) {
    let nextCta = '';
    if (m.status === 'matched') {
      nextCta = `
        <button type="button" class="btn btn-primary btn-sm" data-action="track-accept" data-id="${escapeHtml(m.id)}">
          ${ICONS.check} Accept Donation
        </button>
      `;
    } else if (m.status === 'accepted') {
      nextCta = `
        <button type="button" class="btn btn-terra btn-sm" data-action="track-open-pickup" data-id="${escapeHtml(m.id)}">
          ${ICONS.truck} Confirm Pickup
        </button>
      `;
    } else if (m.status === 'pickup_confirmed') {
      nextCta = `
        <button type="button" class="btn btn-primary btn-sm" data-action="track-open-collect" data-id="${escapeHtml(m.id)}">
          ${ICONS.check} Mark as Collected
        </button>
      `;
    } else {
      nextCta = `
        <a href="#/impact" class="btn btn-outline btn-sm">
          ${ICONS.leaf} View Impact Contribution
        </a>
      `;
    }

    return `
      <article class="track-card ${isHighlighted ? 'highlighted' : ''}" id="track-${escapeHtml(m.id)}">
        <div class="track-top">
          <div>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;align-items:center;margin-bottom:0.35rem;">
              ${SC.components.categoryBadge(m.category)}
              ${SC.components.statusBadge(m.status)}
              <span class="tag-chip tabular">${m.quantityAllocated} ${escapeHtml(m.unit)}</span>
              ${m.score ? `<span class="tag-chip tabular">${m.score}% SmartMatch</span>` : ''}
            </div>
            <h3 style="font-family:var(--font-display);font-size:1.3rem;color:var(--sage-900);">${escapeHtml(m.title)}</h3>
            <div class="track-parties">
              <span>From <strong>${escapeHtml(m.donorName)}</strong></span>
              <span>→</span>
              <span>To <strong>${escapeHtml(m.recipientName)}</strong></span>
              ${m.distanceKm ? `<span>· ${Number(m.distanceKm).toFixed(1)} km</span>` : ''}
            </div>
          </div>
          <div style="text-align:right;font-size:0.78rem;color:var(--ink-muted);">
            <div>Updated ${escapeHtml(SC.utils.formatDateTime(m.updatedAt || m.createdAt))}</div>
            ${m.surplusRemaining > 0 ? `<div style="margin-top:3px;color:var(--amber-700);font-weight:700;">+${m.surplusRemaining} extra kept available</div>` : ''}
          </div>
        </div>

        ${SC.components.renderStepper(m)}

        <div class="track-actions-bar">
          <div class="track-meta-strip">
            <span><strong>Pickup Contact:</strong> ${escapeHtml(m.pickupContact || 'To be assigned')}</span>
            ${m.pickupVehicle ? `<span><strong>Mode:</strong> ${escapeHtml(m.pickupVehicle)}</span>` : ''}
            ${m.pickupEta ? `<span><strong>ETA:</strong> ${escapeHtml(m.pickupEta)}</span>` : ''}
            ${m.handoverNote && m.status === 'collected' ? `<span><strong>Handover:</strong> ${escapeHtml(m.handoverNote)}</span>` : ''}
          </div>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            ${nextCta}
          </div>
        </div>

        ${
          m.timeline && m.timeline.length
            ? `
          <div class="track-timeline">
            ${m.timeline
              .slice()
              .reverse()
              .map(
                (ev) => `
              <div class="timeline-event">
                <span class="timeline-dot"></span>
                <span class="timeline-time">${escapeHtml(SC.utils.formatDateTime(ev.at))}</span>
                <span><strong>${escapeHtml(ev.actor)}:</strong> ${escapeHtml(ev.label)}</span>
              </div>
            `
              )
              .join('')}
          </div>
        `
            : ''
        }
      </article>
    `;
  }

  function openPickupModal(matchId) {
    const match = SC.store.getState().matches.find((m) => m.id === matchId);
    if (!match) return;
    SC.components.openModal(`
      <div class="modal-header">
        <div>
          <h2 class="modal-title">Confirm Pickup Details</h2>
          <p class="modal-sub">Update status to <strong>Pickup Confirmed</strong> for ${escapeHtml(match.quantityAllocated)} ${escapeHtml(match.unit)} → ${escapeHtml(match.recipientName)}.</p>
        </div>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Close modal">${ICONS.close}</button>
      </div>
      <form id="modal-pickup-form">
        <div class="form-grid">
          <div class="form-field full">
            <label class="form-label" for="pu-contact">Volunteer / Coordinator Name</label>
            <input id="pu-contact" name="pickupContact" class="input" required value="${escapeHtml(match.pickupContact || 'Ramesh Kumar (Volunteer)')}" />
          </div>
          <div class="form-field">
            <label class="form-label" for="pu-vehicle">Pickup Mode / Vehicle</label>
            <select id="pu-vehicle" name="pickupVehicle" class="select">
              <option value="Insulated Van">Insulated Van</option>
              <option value="Auto-rickshaw">Auto-rickshaw</option>
              <option value="Two-wheeler Tote Carrier">Two-wheeler Tote Carrier</option>
              <option value="Electric Cargo Bike">Electric Cargo Bike</option>
              <option value="Walk-in Pickup">Walk-in Pickup</option>
            </select>
          </div>
          <div class="form-field">
            <label class="form-label" for="pu-eta">Estimated Arrival</label>
            <input id="pu-eta" name="pickupEta" class="input" required value="In 20 mins" />
          </div>
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-ghost btn-sm" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn btn-terra">Confirm Pickup Status</button>
        </div>
      </form>
    `);

    const form = document.getElementById('modal-pickup-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      SC.store.transitionMatchStatus(matchId, 'pickup_confirmed', {
        pickupContact: String(fd.get('pickupContact') || '').trim(),
        pickupVehicle: String(fd.get('pickupVehicle') || '').trim(),
        pickupEta: String(fd.get('pickupEta') || '').trim(),
      });
      SC.components.closeModal();
      SC.components.showToast(
        'Status: Pickup Confirmed',
        `${fd.get('pickupContact')} is scheduled (${fd.get('pickupEta')}). Next step: mark as Collected on arrival.`,
        { variant: 'success' }
      );
      SC.app.renderCurrentView();
    });
  }

  function openCollectModal(matchId) {
    const match = SC.store.getState().matches.find((m) => m.id === matchId);
    if (!match) return;
    const co2Est =
      match.category === 'food'
        ? (match.quantityAllocated * SC.data.IMPACT_FACTORS.foodCo2PerMealKg).toFixed(1)
        : match.category === 'books'
        ? (match.quantityAllocated * SC.data.IMPACT_FACTORS.bookCo2PerUnitKg).toFixed(1)
        : match.category === 'clothing'
        ? (match.quantityAllocated * SC.data.IMPACT_FACTORS.clothingCo2PerItemKg).toFixed(1)
        : (match.quantityAllocated * SC.data.IMPACT_FACTORS.stationeryCo2PerKitKg).toFixed(1);

    SC.components.openModal(`
      <div class="modal-header">
        <div>
          <h2 class="modal-title">Complete Handover &amp; Mark Collected</h2>
          <p class="modal-sub">Verify the received count to update the live <strong>Impact Dashboard</strong> immediately.</p>
        </div>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Close modal">${ICONS.close}</button>
      </div>
      <div class="form-banner sage">
        <div class="form-banner-text">
          <strong>Impact preview:</strong> +${match.quantityAllocated} ${escapeHtml(match.unit)} · <strong>+${co2Est} kg CO₂e</strong> avoided · Served to ${escapeHtml(match.recipientName)}
        </div>
      </div>
      <form id="modal-collect-form">
        <div class="form-grid">
          <div class="form-field full">
            <label class="form-label" for="col-qty">Actual ${escapeHtml(match.unit)} collected</label>
            <input id="col-qty" name="actualQuantity" type="number" min="1" max="1000" class="input tabular" required value="${match.quantityAllocated}" />
          </div>
          <div class="form-field full">
            <label class="form-label" for="col-note">Handover / Quality Note</label>
            <textarea id="col-note" name="handoverNote" class="textarea" placeholder="Temperature checked, count verified, feedback...">Safe handover verified. All boxes warm and ready to serve.</textarea>
          </div>
          <div class="form-field full">
            <label class="checkbox-row">
              <input type="checkbox" required checked />
              <span>I confirm these items passed quality &amp; count inspection and have been safely received.</span>
            </label>
          </div>
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-ghost btn-sm" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn btn-primary">${ICONS.check} Mark as Collected &amp; Update Impact</button>
        </div>
      </form>
    `);

    const form = document.getElementById('modal-collect-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const updated = SC.store.transitionMatchStatus(matchId, 'collected', {
        actualQuantity: Number(fd.get('actualQuantity')),
        handoverNote: String(fd.get('handoverNote') || '').trim(),
      });
      SC.components.closeModal();
      setFilter('all');
      const evt = SC.store.getState().lastImpactEvent;
      SC.components.showToast(
        'Donation Collected! Impact Updated',
        `+${updated.quantityAllocated} ${updated.unit} rescued${evt ? ` · +${evt.co2Kg} kg CO₂e avoided` : ''}.`,
        {
          variant: 'success',
          linkHref: '#/impact',
          linkLabel: 'View Impact Dashboard',
          duration: 7000,
        }
      );
      SC.app.refreshChrome();
      SC.app.renderCurrentView();
    });
  }

  function setFilter(f) {
    statusFilter = f;
  }

  SC.views = SC.views || {};
  SC.views.tracking = { render, setFilter, openPickupModal, openCollectModal };
})(window.ShareCare);

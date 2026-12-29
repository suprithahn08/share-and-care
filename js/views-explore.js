/* =========================================================
   Share & Care — Explore Listings & Orphanage Needs View
   Full search, multi-filter, distance slider, sort & request modal
   ========================================================= */

window.ShareCare = window.ShareCare || {};

(function (SC) {
  'use strict';

  const { escapeHtml, ICONS } = SC.utils;

  const filters = {
    tab: 'donations',
    search: '',
    category: 'all',
    urgency: 'all',
    status: 'all',
    maxDistance: 25,
    sort: 'recommended',
  };

  function applyParams(params) {
    if (params.tab) filters.tab = params.tab === 'needs' ? 'needs' : 'donations';
    if (params.category) filters.category = params.category;
  }

  function render(params) {
    if (params && (params.tab || params.category)) {
      applyParams(params);
    }
    const state = SC.store.getState();
    const active = SC.store.getActiveAccount();

    const header = `
      <div class="page-header">
        <div class="container page-header-row">
          <div>
            <div class="eyebrow">Discover &amp; Connect</div>
            <h1 class="page-title">Explore donations &amp; orphanage needs</h1>
            <p class="page-subtitle">
              Search surplus meals, textbooks, stationery kits, and <strong>unused clothing</strong> — or browse open requests from verified children’s homes. Distance is calculated from <strong>${escapeHtml(active.name)} (${escapeHtml(active.neighborhood)})</strong>.
            </p>
          </div>
          <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
            <div class="segmented" role="tablist" aria-label="Listing type">
              <button type="button" role="tab" aria-selected="${filters.tab === 'donations'}" class="${filters.tab === 'donations' ? 'active' : ''}" data-action="explore-tab" data-tab="donations">
                Donations (${state.donations.length})
              </button>
              <button type="button" role="tab" aria-selected="${filters.tab === 'needs'}" class="${filters.tab === 'needs' ? 'active' : ''}" data-action="explore-tab" data-tab="needs">
                Orphanage Needs (${state.needs.filter((n) => n.status === 'open').length})
              </button>
            </div>
            <a href="#/post?type=${filters.tab === 'needs' ? 'need' : 'donation'}" class="btn btn-primary btn-sm">
              ${ICONS.plus} ${filters.tab === 'needs' ? 'Post Need' : 'Post Donation'}
            </a>
          </div>
        </div>
      </div>
    `;

    const filterBar = `
      <div class="filter-bar">
        <div class="filter-top">
          <div class="search-input-wrap">
            ${ICONS.search}
            <input id="explore-search" class="input" type="search" placeholder="${
              filters.tab === 'donations'
                ? 'Search meals, books, stationery, clothing, donor, area...'
                : 'Search orphanage, meals, clothes, books, location...'
            }" value="${escapeHtml(filters.search)}" />
          </div>
          <select id="explore-category" class="select" aria-label="Filter by category">
            <option value="all" ${filters.category === 'all' ? 'selected' : ''}>All Categories</option>
            <option value="food" ${filters.category === 'food' ? 'selected' : ''}>Food &amp; Meals</option>
            <option value="books" ${filters.category === 'books' ? 'selected' : ''}>Books</option>
            <option value="stationery" ${filters.category === 'stationery' ? 'selected' : ''}>Stationery</option>
            <option value="clothing" ${filters.category === 'clothing' ? 'selected' : ''}>Unused Clothing</option>
          </select>
          <select id="explore-urgency" class="select" aria-label="Filter by urgency">
            <option value="all" ${filters.urgency === 'all' ? 'selected' : ''}>Any Urgency</option>
            <option value="critical" ${filters.urgency === 'critical' ? 'selected' : ''}>Critical (&lt;4h)</option>
            <option value="high" ${filters.urgency === 'high' ? 'selected' : ''}>High</option>
            <option value="standard" ${filters.urgency === 'standard' ? 'selected' : ''}>Standard</option>
          </select>
        </div>
        <div class="filter-controls">
          ${
            filters.tab === 'donations'
              ? `
            <select id="explore-status" class="select" aria-label="Filter by status">
              <option value="all" ${filters.status === 'all' ? 'selected' : ''}>All Statuses</option>
              <option value="available" ${filters.status === 'available' ? 'selected' : ''}>Available</option>
              <option value="matched" ${filters.status === 'matched' ? 'selected' : ''}>Matched</option>
              <option value="accepted" ${filters.status === 'accepted' ? 'selected' : ''}>Accepted</option>
              <option value="pickup_confirmed" ${filters.status === 'pickup_confirmed' ? 'selected' : ''}>Pickup Confirmed</option>
              <option value="collected" ${filters.status === 'collected' ? 'selected' : ''}>Collected</option>
            </select>
          `
              : ''
          }
          <label class="range-pill" for="explore-distance">
            <span>Within</span>
            <input id="explore-distance" type="range" min="2" max="25" step="1" value="${filters.maxDistance}" />
            <strong class="tabular" id="explore-distance-val">${filters.maxDistance} km</strong>
          </label>
          <select id="explore-sort" class="select" aria-label="Sort results">
            <option value="recommended" ${filters.sort === 'recommended' ? 'selected' : ''}>Sort: Recommended</option>
            <option value="nearest" ${filters.sort === 'nearest' ? 'selected' : ''}>Sort: Nearest</option>
            <option value="urgent" ${filters.sort === 'urgent' ? 'selected' : ''}>Sort: Most Urgent</option>
            <option value="quantity" ${filters.sort === 'quantity' ? 'selected' : ''}>Sort: Largest Quantity</option>
            <option value="newest" ${filters.sort === 'newest' ? 'selected' : ''}>Sort: Newest First</option>
          </select>
          <button type="button" class="btn btn-ghost btn-sm" id="explore-clear-btn">Clear filters</button>
        </div>
      </div>
    `;

    return `
      ${header}
      <div class="container">
        ${filterBar}
        <div id="explore-results">
          ${renderResults()}
        </div>
      </div>
    `;
  }

  function renderResults() {
    const state = SC.store.getState();
    const active = SC.store.getActiveAccount();
    const q = filters.search.trim().toLowerCase();

    if (filters.tab === 'donations') {
      let items = state.donations.map((d) => {
        const dist = SC.utils.haversineKm(d.lat, d.lng, active.lat, active.lng);
        const urg = SC.utils.urgencyFromHours(SC.utils.hoursUntil(d.deadline));
        const best =
          d.status === 'available'
            ? SC.smartMatch.getBestScoreForDonation(d, state.needs, state.ui.smartMatchWeights)
            : null;
        return { d, dist, urg, score: best ? best.score : 0 };
      });

      items = items.filter(({ d, dist, urg }) => {
        if (filters.category !== 'all' && d.category !== filters.category) return false;
        if (filters.urgency !== 'all' && urg !== filters.urgency) return false;
        if (filters.status !== 'all' && d.status !== filters.status) return false;
        if (dist > filters.maxDistance) return false;
        if (q) {
          const hay = [
            d.title,
            d.donorName,
            d.description,
            d.neighborhood,
            d.category,
            (d.dietary || []).join(' '),
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const urgOrder = { critical: 0, high: 1, standard: 2 };
      items.sort((a, b) => {
        if (filters.sort === 'nearest') return a.dist - b.dist;
        if (filters.sort === 'urgent') {
          return urgOrder[a.urg] - urgOrder[b.urg] || SC.utils.hoursUntil(a.d.deadline) - SC.utils.hoursUntil(b.d.deadline);
        }
        if (filters.sort === 'quantity') return b.d.quantity - a.d.quantity;
        if (filters.sort === 'newest') return new Date(b.d.createdAt) - new Date(a.d.createdAt);
        // recommended: available first, then SmartMatch score, then newest
        if ((a.d.status === 'available') !== (b.d.status === 'available')) {
          return a.d.status === 'available' ? -1 : 1;
        }
        return b.score - a.score || new Date(b.d.createdAt) - new Date(a.d.createdAt);
      });

      if (!items.length) {
        return `
          <div class="empty-state">
            <div style="font-size:2rem;">🔍</div>
            <h3>No donations match your current filters</h3>
            <p>Try widening the distance slider, clearing the search term, or post a new surplus donation.</p>
            <button type="button" class="btn btn-outline btn-sm" id="explore-empty-clear">Reset filters</button>
          </div>
        `;
      }

      return `
        <div class="results-meta">
          <span>Showing <strong class="tabular">${items.length}</strong> donation${items.length === 1 ? '' : 's'}</span>
          <span>Tip: Click <strong>SmartMatch</strong> on any available item to compare recipient rankings</span>
        </div>
        <div class="grid-3">
          ${items.map(({ d, dist }) => SC.components.renderDonationCard(d, { distanceKm: dist })).join('')}
        </div>
      `;
    }

    // Needs tab
    let items = state.needs
      .filter((n) => n.status === 'open')
      .map((n) => ({
        n,
        dist: SC.utils.haversineKm(n.lat, n.lng, active.lat, active.lng),
      }));

    items = items.filter(({ n, dist }) => {
      if (filters.category !== 'all' && n.category !== filters.category) return false;
      if (filters.urgency !== 'all' && n.urgency !== filters.urgency) return false;
      if (dist > filters.maxDistance) return false;
      if (q) {
        const hay = [n.title, n.recipientName, n.neighborhood, n.notes, n.category]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const urgRank = { critical: 0, high: 1, standard: 2 };
    items.sort((a, b) => {
      if (filters.sort === 'nearest') return a.dist - b.dist;
      if (filters.sort === 'quantity') return b.n.quantity - a.n.quantity;
      if (filters.sort === 'newest') return new Date(b.n.createdAt) - new Date(a.n.createdAt);
      return urgRank[a.n.urgency] - urgRank[b.n.urgency] || a.dist - b.dist;
    });

    if (!items.length) {
      return `
        <div class="empty-state">
          <h3>No open orphanage requests match</h3>
          <p>Broaden your filters or register a new recipient request.</p>
          <a href="#/post?type=need" class="btn btn-primary btn-sm">Post a Need Request</a>
        </div>
      `;
    }

    return `
      <div class="results-meta">
        <span>Showing <strong class="tabular">${items.length}</strong> open request${items.length === 1 ? '' : 's'}</span>
      </div>
      <div class="grid-3">
        ${items.map(({ n }) => SC.components.renderNeedCard(n)).join('')}
      </div>
    `;
  }

  function refreshResults() {
    const el = document.getElementById('explore-results');
    if (el) el.innerHTML = renderResults();
  }

  function bindEvents(container) {
    const search = container.querySelector('#explore-search');
    const cat = container.querySelector('#explore-category');
    const urg = container.querySelector('#explore-urgency');
    const status = container.querySelector('#explore-status');
    const dist = container.querySelector('#explore-distance');
    const distVal = container.querySelector('#explore-distance-val');
    const sort = container.querySelector('#explore-sort');
    const clearBtn = container.querySelector('#explore-clear-btn');

    if (search) {
      search.addEventListener('input', (e) => {
        filters.search = e.target.value;
        refreshResults();
      });
    }
    if (cat) {
      cat.addEventListener('change', (e) => {
        filters.category = e.target.value;
        if (SC.app.clearRouteParam) SC.app.clearRouteParam('category');
        refreshResults();
      });
    }
    if (urg) {
      urg.addEventListener('change', (e) => {
        filters.urgency = e.target.value;
        refreshResults();
      });
    }
    if (status) {
      status.addEventListener('change', (e) => {
        filters.status = e.target.value;
        refreshResults();
      });
    }
    if (dist) {
      dist.addEventListener('input', (e) => {
        filters.maxDistance = Number(e.target.value);
        if (distVal) distVal.textContent = `${filters.maxDistance} km`;
        refreshResults();
      });
    }
    if (sort) {
      sort.addEventListener('change', (e) => {
        filters.sort = e.target.value;
        refreshResults();
      });
    }
    const resetFilters = () => {
      filters.search = '';
      filters.category = 'all';
      filters.urgency = 'all';
      filters.status = 'all';
      filters.maxDistance = 25;
      filters.sort = 'recommended';
      SC.app.renderCurrentView();
    };
    if (clearBtn) clearBtn.addEventListener('click', resetFilters);
    container.addEventListener('click', (e) => {
      if (e.target.closest('#explore-empty-clear')) resetFilters();
    });
  }

  function setTab(tab) {
    filters.tab = tab;
  }

  SC.views = SC.views || {};
  SC.views.explore = { render, bindEvents, setTab };
})(window.ShareCare);

/* =========================================================
   Share & Care — Application Shell, Router & Event Delegation
   ========================================================= */

window.ShareCare = window.ShareCare || {};

(function (SC) {
  'use strict';

  const { escapeHtml, ICONS } = SC.utils;
  let roleMenuOpen = false;
  let currentPath = 'home';
  let currentParams = {};

  function navigate(hash) {
    if (window.location.hash === hash) {
      handleRoute();
    } else {
      window.location.hash = hash;
    }
  }

  function handleRoute() {
    const parsed = SC.utils.parseQuery(window.location.hash);
    const validRoutes = ['home', 'explore', 'register', 'verify', 'post', 'smartmatch', 'tracking', 'impact'];
    currentPath = validRoutes.includes(parsed.path) ? parsed.path : 'home';
    currentParams = parsed.params;

    // Close mobile nav & role dropdown on route change
    const mobileNav = document.getElementById('mobile-nav');
    const mobileBtn = document.getElementById('mobile-menu-btn');
    if (mobileNav) mobileNav.hidden = true;
    if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
    roleMenuOpen = false;

    renderCurrentView();
    refreshChrome();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderCurrentView() {
    const container = document.getElementById('app-view');
    if (!container) return;
    const view = SC.views[currentPath] || SC.views.home;
    container.innerHTML = view.render(currentParams);
    if (typeof view.bindEvents === 'function') {
      view.bindEvents(container);
    }
    refreshChrome();
  }

  function refreshChrome() {
    const state = SC.store.getState();

    // Update active nav highlighting
    document.querySelectorAll('[data-nav]').forEach((link) => {
      const target = link.getAttribute('data-nav');
      const active = target === currentPath;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    // Update Tracking active badge count
    const badge = document.getElementById('nav-active-count');
    if (badge) {
      const activeCount = state.matches.filter((m) => m.status !== 'collected').length;
      badge.textContent = String(activeCount);
      badge.hidden = activeCount === 0;
    }

    // Update role switcher
    const roleHost = document.getElementById('role-switcher');
    if (roleHost) {
      roleHost.innerHTML = SC.components.renderRoleSwitcher(roleMenuOpen);
    }

    // Update collapsible demo dock
    const dockHost = document.getElementById('demo-dock-root');
    if (dockHost) {
      dockHost.innerHTML = SC.components.renderDemoDock();
    }
  }

  function openRequestModal(donationId) {
    const state = SC.store.getState();
    const donation = state.donations.find((d) => d.id === donationId);
    if (!donation) return;
    const active = SC.store.getActiveAccount();
    const recipients = state.accounts.filter((a) => a.role === 'recipient');
    const defaultRecipient =
      active.role === 'recipient' ? active : recipients[0];

    SC.components.openModal(`
      <div class="modal-header">
        <div>
          <h2 class="modal-title">Request Donation</h2>
          <p class="modal-sub">Request <strong>${escapeHtml(donation.title)}</strong> from ${escapeHtml(donation.donorName)} (${donation.quantity} ${escapeHtml(donation.unit)} available).</p>
        </div>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Close modal">${ICONS.close}</button>
      </div>
      <form id="request-donation-form">
        <div class="form-grid">
          <div class="form-field full">
            <label class="form-label" for="req-recipient">Requesting Organisation</label>
            <select id="req-recipient" name="recipientId" class="select">
              ${recipients
                .map(
                  (r) =>
                    `<option value="${escapeHtml(r.id)}" ${defaultRecipient && r.id === defaultRecipient.id ? 'selected' : ''}>${escapeHtml(r.name)} (${escapeHtml(r.neighborhood)})</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="form-field">
            <label class="form-label" for="req-qty">Quantity Requested</label>
            <input id="req-qty" name="quantity" type="number" min="1" max="${donation.quantity}" class="input tabular" required value="${Math.min(30, donation.quantity)}" />
          </div>
          <div class="form-field">
            <label class="form-label" for="req-status">Request Action</label>
            <select id="req-status" name="initialStatus" class="select">
              <option value="matched">Send Request (Pending Acceptance)</option>
              <option value="accepted">Claim &amp; Mark Accepted Now</option>
            </select>
          </div>
          <div class="form-field full">
            <label class="form-label" for="req-note">Message to Donor</label>
            <textarea id="req-note" name="note" class="textarea" placeholder="Share who this will support and how fast you can pick up...">We can arrange pickup quickly for our evening service. Thank you!</textarea>
          </div>
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-ghost btn-sm" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn btn-primary">Submit Request</button>
        </div>
      </form>
    `);

    const form = document.getElementById('request-donation-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const recId = String(fd.get('recipientId'));
      const qty = Number(fd.get('quantity'));
      const initStatus = String(fd.get('initialStatus'));
      const note = String(fd.get('note') || '').trim();
      const rec = state.accounts.find((a) => a.id === recId);
      const dist = rec ? SC.utils.haversineKm(donation.lat, donation.lng, rec.lat, rec.lng) : 2.0;

      // Switch session smoothly to selected recipient
      if (rec) SC.store.switchAccount(rec.id);

      const match = SC.store.createMatch({
        donationId: donation.id,
        recipientId: recId,
        allocateQty: qty,
        score: 90,
        distanceKm: dist,
        splitSurplus: qty < donation.quantity,
        initiatedBy: 'recipient',
        initialStatus: initStatus,
        note,
      });

      SC.components.closeModal();
      if (match) {
        SC.components.showToast(
          initStatus === 'accepted' ? 'Donation Accepted!' : 'Request Submitted!',
          `${qty} ${match.unit} routed to ${match.recipientName}. Track pickup progress anytime.`,
          { variant: 'success' }
        );
        navigate('#/tracking');
      }
    });
  }

  function bindGlobalEvents() {
    window.addEventListener('hashchange', handleRoute);

    // Cross-tab updates redraw view gracefully
    SC.store.subscribe((state, reason) => {
      if (reason === 'external_sync') {
        refreshChrome();
        renderCurrentView();
      }
    });

    // Mobile nav toggle
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileNav = document.getElementById('mobile-nav');
    if (mobileBtn && mobileNav) {
      mobileBtn.addEventListener('click', () => {
        const willOpen = mobileNav.hidden;
        mobileNav.hidden = !willOpen;
        mobileBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
    }

    // Footer reset button
    const footerReset = document.getElementById('footer-reset-btn');
    if (footerReset) {
      footerReset.addEventListener('click', () => {
        SC.store.resetAll();
        SC.components.showToast('Sample data restored', 'All demo donations, accounts, and metrics are reset.');
        navigate('#/home');
      });
    }

    // Escape closes modal & dropdowns
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        SC.components.closeModal();
        if (roleMenuOpen) {
          roleMenuOpen = false;
          refreshChrome();
        }
      }
    });

    // Global click delegation
    document.addEventListener('click', (e) => {
      // Role switcher trigger
      if (e.target.closest('#role-trigger-btn')) {
        roleMenuOpen = !roleMenuOpen;
        refreshChrome();
        return;
      }

      // Click outside role switcher closes it
      if (roleMenuOpen && !e.target.closest('#role-switcher')) {
        roleMenuOpen = false;
        refreshChrome();
      }

      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;
      const action = actionEl.getAttribute('data-action');

      switch (action) {
        case 'close-modal':
          SC.components.closeModal();
          break;

        case 'navigate': {
          const href = actionEl.getAttribute('data-href');
          SC.store.setDemoDockOpen(false);
          if (href) navigate(href);
          break;
        }

        case 'toggle-demo-dock':
          SC.store.setDemoDockOpen(!SC.store.getState().ui.demoDockOpen);
          refreshChrome();
          break;

        case 'switch-account': {
          const id = actionEl.getAttribute('data-id');
          const acc = SC.store.switchAccount(id);
          roleMenuOpen = false;
          if (acc) {
            SC.components.showToast(
              `Switched to ${acc.name}`,
              `Acting as ${
                acc.role === 'recipient'
                  ? 'Recipient (Orphanage)'
                  : acc.donorType === 'student'
                  ? 'Student Donor'
                  : acc.donorType === 'community'
                  ? 'Clothing / Community Donor'
                  : 'Restaurant Donor'
              } · ${acc.neighborhood}`
            );
          }
          renderCurrentView();
          break;
        }

        case 'reset-demo':
          SC.store.resetAll();
          roleMenuOpen = false;
          SC.components.showToast('Demo reset', 'Sample dataset restored cleanly.');
          navigate('#/home');
          break;

        case 'explore-tab': {
          const nextTab = actionEl.getAttribute('data-tab');
          SC.views.explore.setTab(nextTab);
          currentParams = { ...currentParams, tab: nextTab };
          renderCurrentView();
          break;
        }

        case 'verify-account': {
          const id = actionEl.getAttribute('data-id');
          const status = actionEl.getAttribute('data-status');
          const updated = SC.store.setAccountVerification(id, status);
          if (updated) {
            const label = SC.utils.verificationLabel(status);
            SC.components.showToast(
              `Verification updated: ${label}`,
              `${updated.name} (${updated.registrationId || 'Member'}) is now marked ${label}.`,
              { variant: status === 'verified' ? 'success' : 'terra' }
            );
            renderCurrentView();
          }
          break;
        }

        case 'reg-role': {
          const nextRole = actionEl.getAttribute('data-role');
          SC.views.register.setRole(nextRole);
          currentParams = { role: nextRole };
          renderCurrentView();
          break;
        }

        case 'reg-donor-type': {
          const nextType = actionEl.getAttribute('data-type');
          SC.views.register.setDonorType(nextType);
          currentParams = { role: 'donor', type: nextType };
          renderCurrentView();
          break;
        }

        case 'post-mode': {
          const nextMode = actionEl.getAttribute('data-mode');
          SC.views.post.setMode(nextMode);
          currentParams = { type: nextMode === 'need' ? 'need' : 'donation' };
          renderCurrentView();
          break;
        }

        case 'open-request-modal':
          openRequestModal(actionEl.getAttribute('data-id'));
          break;

        case 'go-smartmatch': {
          const donId = actionEl.getAttribute('data-id');
          SC.store.setSelectedDonation(donId);
          navigate(`#/smartmatch?donation=${encodeURIComponent(donId)}`);
          break;
        }

        case 'match-for-need': {
          const cat = actionEl.getAttribute('data-category');
          const matchDon = SC.store
            .getState()
            .donations.find((d) => d.status === 'available' && d.category === cat);
          if (matchDon) {
            SC.store.setSelectedDonation(matchDon.id);
            navigate(`#/smartmatch?donation=${encodeURIComponent(matchDon.id)}`);
          } else {
            navigate(`#/post?type=donation&category=${encodeURIComponent(cat)}`);
          }
          break;
        }

        case 'go-tracking-donation': {
          const donId = actionEl.getAttribute('data-id');
          const m = SC.store.getState().matches.find((x) => x.donationId === donId);
          if (m) {
            SC.store.getState().ui.highlightMatchId = m.id;
            SC.views.tracking.setFilter(m.status === 'collected' ? 'all' : 'active');
          }
          navigate('#/tracking');
          break;
        }

        case 'propose-match': {
          const donationId = actionEl.getAttribute('data-donation');
          const needId = actionEl.getAttribute('data-need');
          const recipientId = actionEl.getAttribute('data-recipient');
          const allocated = Number(actionEl.getAttribute('data-allocated'));
          const total = Number(actionEl.getAttribute('data-total'));
          const score = Number(actionEl.getAttribute('data-score'));
          const dist = Number(actionEl.getAttribute('data-dist'));
          const autoAccept = actionEl.getAttribute('data-accept') === 'true';

          // Check surplus handling radio choice
          const radio = document.querySelector(`input[name="surplus_${needId}"]:checked`);
          const includeAll = radio && radio.value === 'all';
          const finalQty = includeAll ? total : allocated;

          if (autoAccept) {
            SC.store.switchAccount(recipientId);
          }

          const match = SC.store.createMatch({
            donationId,
            needId,
            recipientId,
            allocateQty: finalQty,
            score,
            distanceKm: dist,
            splitSurplus: !includeAll && total > allocated,
            initiatedBy: autoAccept ? 'recipient' : 'donor',
            initialStatus: autoAccept ? 'accepted' : 'matched',
          });

          if (match) {
            SC.views.tracking.setFilter('active');
            SC.components.showToast(
              autoAccept ? 'Match Accepted!' : 'SmartMatch Proposal Sent!',
              autoAccept
                ? `Switched to ${match.recipientName} and accepted ${match.quantityAllocated} ${match.unit}. Confirm pickup next!`
                : `Sent ${match.quantityAllocated} ${match.unit} proposal to ${match.recipientName} (${score}% match).`,
              {
                variant: 'success',
                linkHref: '#/tracking',
                linkLabel: 'Open Tracking',
              }
            );
            navigate('#/tracking');
          }
          break;
        }

        case 'track-filter':
          SC.views.tracking.setFilter(actionEl.getAttribute('data-filter'));
          renderCurrentView();
          break;

        case 'track-accept': {
          const matchId = actionEl.getAttribute('data-id');
          const match = SC.store.getState().matches.find((m) => m.id === matchId);
          if (match) {
            SC.store.switchAccount(match.recipientId);
            SC.store.transitionMatchStatus(matchId, 'accepted', {
              note: 'Confirmed capacity and ready to coordinate pickup.',
            });
            SC.components.showToast(
              'Status: Accepted',
              `${match.recipientName} accepted ${match.quantityAllocated} ${match.unit}. Now confirm pickup details!`,
              { variant: 'success' }
            );
            renderCurrentView();
          }
          break;
        }

        case 'track-open-pickup':
          SC.views.tracking.openPickupModal(actionEl.getAttribute('data-id'));
          break;

        case 'track-open-collect':
          SC.views.tracking.openCollectModal(actionEl.getAttribute('data-id'));
          break;
      }
    });
  }

  function init() {
    bindGlobalEvents();
    if (!window.location.hash) {
      window.location.hash = '#/home';
    } else {
      handleRoute();
    }
  }

  function clearRouteParam(key) {
    if (currentParams && Object.prototype.hasOwnProperty.call(currentParams, key)) {
      const next = { ...currentParams };
      delete next[key];
      currentParams = next;
    }
  }

  SC.app = {
    navigate,
    renderCurrentView,
    refreshChrome,
    clearRouteParam,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window.ShareCare);

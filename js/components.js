/* =========================================================
   Share & Care — Reusable UI Components
   Badges, cards, stepper, role switcher, demo dock, modals
   ========================================================= */

window.ShareCare = window.ShareCare || {};

(function (SC) {
  'use strict';

  const { escapeHtml, ICONS } = SC.utils;

  function categoryBadge(cat) {
    return `<span class="badge badge-${escapeHtml(cat)}">${escapeHtml(
      SC.utils.categoryLabel(cat)
    )}</span>`;
  }

  function urgencyBadge(u) {
    return `<span class="badge badge-${escapeHtml(u)}"><span class="badge-dot"></span>${escapeHtml(
      SC.utils.urgencyLabel(u)
    )}</span>`;
  }

  function statusBadge(status) {
    return `<span class="badge badge-${escapeHtml(status)}">${escapeHtml(
      SC.utils.statusLabel(status)
    )}</span>`;
  }

  function verificationBadge(status) {
    const s = status || 'pending';
    const label = SC.utils.verificationLabel(s);
    const icon = s === 'verified' ? ICONS.badgeCheck : s === 'rejected' ? '!' : ICONS.clock;
    return `<span class="badge badge-${escapeHtml(s)}">${icon} ${escapeHtml(label)}</span>`;
  }

  function renderDonationCard(donation, options) {
    const opts = options || {};
    const state = SC.store.getState();
    const activeAccount = SC.store.getActiveAccount();
    const donorAccount = state.accounts.find((a) => a.id === donation.donorId);
    const isVerified = donorAccount ? donorAccount.verificationStatus === 'verified' : true;
    const dist =
      typeof opts.distanceKm === 'number'
        ? opts.distanceKm
        : SC.utils.haversineKm(
            donation.lat,
            donation.lng,
            activeAccount.lat,
            activeAccount.lng
          );
    const bestMatch =
      donation.status === 'available'
        ? SC.smartMatch.getBestScoreForDonation(
            donation,
            state.needs,
            state.ui.smartMatchWeights
          )
        : null;
    const hrs = SC.utils.hoursUntil(donation.deadline);
    const urg = SC.utils.urgencyFromHours(hrs);

    const donorRoleLabel =
      donation.donorType === 'student'
        ? 'Student Donor'
        : donation.donorType === 'community'
        ? 'Community Donor'
        : 'Restaurant';

    const primaryAction =
      donation.status === 'available'
        ? activeAccount.role === 'recipient'
          ? `<button class="btn btn-primary btn-sm" data-action="open-request-modal" data-id="${escapeHtml(
              donation.id
            )}">Request Donation</button>`
          : `<button class="btn btn-primary btn-sm" data-action="go-smartmatch" data-id="${escapeHtml(
              donation.id
            )}">${ICONS.sparkles} SmartMatch</button>`
        : `<button class="btn btn-outline btn-sm" data-action="go-tracking-donation" data-id="${escapeHtml(
            donation.id
          )}">View Tracking</button>`;

    const secondaryAction =
      donation.status === 'available'
        ? activeAccount.role === 'recipient'
          ? `<button class="btn btn-outline btn-sm" data-action="go-smartmatch" data-id="${escapeHtml(
              donation.id
            )}">Match View</button>`
          : `<button class="btn btn-outline btn-sm" data-action="open-request-modal" data-id="${escapeHtml(
              donation.id
            )}">Request</button>`
        : '';

    return `
      <article class="card card-interactive donation-card">
        <div class="donation-media">
          <img src="${escapeHtml(donation.image)}" alt="${escapeHtml(
            donation.title
          )}" loading="lazy" />
          <div class="donation-media-badges">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${categoryBadge(donation.category)}
              ${donation.status === 'available' && donation.category === 'food' ? urgencyBadge(urg) : statusBadge(donation.status)}
            </div>
            ${
              bestMatch
                ? `<span class="badge badge-score" title="Top SmartMatch score for this listing">${bestMatch.score}% Match</span>`
                : ''
            }
          </div>
        </div>
        <div class="donation-body">
          <div class="donation-donor" style="justify-content:space-between;flex-wrap:wrap;">
            <span style="display:inline-flex;align-items:center;gap:0.35rem;">
              ${ICONS.shield}
              <span>${escapeHtml(donation.donorName)} · ${escapeHtml(donorRoleLabel)}</span>
            </span>
            ${verificationBadge(isVerified ? 'verified' : 'pending')}
          </div>
          <h3 class="donation-title">${escapeHtml(donation.title)}</h3>
          <p class="donation-desc">${escapeHtml(donation.description)}</p>
          <div class="donation-meta-grid">
            <div class="donation-meta-item">
              <span class="donation-meta-label">Quantity</span>
              <span class="donation-meta-value tabular">${escapeHtml(
                donation.quantity
              )} ${escapeHtml(donation.unit)}</span>
            </div>
            <div class="donation-meta-item">
              <span class="donation-meta-label">Deadline</span>
              <span class="donation-meta-value">${escapeHtml(
                SC.utils.formatCountdown(donation.deadline)
              )}</span>
            </div>
            <div class="donation-meta-item">
              <span class="donation-meta-label">Location</span>
              <span class="donation-meta-value">${escapeHtml(
                donation.neighborhood
              )}</span>
            </div>
            <div class="donation-meta-item">
              <span class="donation-meta-label">Distance</span>
              <span class="donation-meta-value tabular">${dist.toFixed(1)} km</span>
            </div>
          </div>
          ${
            donation.dietary && donation.dietary.length
              ? `<div class="tag-row">${donation.dietary
                  .slice(0, 3)
                  .map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`)
                  .join('')}</div>`
              : ''
          }
          <div class="donation-actions">
            ${primaryAction}
            ${secondaryAction}
          </div>
        </div>
      </article>
    `;
  }

  function renderNeedCard(need) {
    const active = SC.store.getActiveAccount();
    const dist = SC.utils.haversineKm(need.lat, need.lng, active.lat, active.lng);
    const pct = Math.min(100, Math.round(((need.fulfilled || 0) / Math.max(1, need.quantity)) * 100));
    const remaining = Math.max(0, need.quantity - (need.fulfilled || 0));
    const fillClass =
      need.category === 'food'
        ? 'green'
        : need.category === 'books'
        ? 'blue'
        : 'terra';
    const recAccount = SC.store.getState().accounts.find((a) => a.id === need.recipientId);
    const recVerStatus = recAccount ? recAccount.verificationStatus : 'verified';

    return `
      <article class="card card-interactive need-card">
        <div class="need-top">
          <div>
            <div style="display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;">
              <div class="need-org">${escapeHtml(need.recipientName)}</div>
              ${verificationBadge(recVerStatus)}
            </div>
            <h3 class="need-title">${escapeHtml(need.title)}</h3>
          </div>
          ${urgencyBadge(need.urgency)}
        </div>
        <div style="display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;">
          ${categoryBadge(need.category)}
          <span class="tag-chip">${ICONS.pin} ${escapeHtml(need.neighborhood)} (${dist.toFixed(1)} km)</span>
          <span class="tag-chip">${ICONS.clock} ${escapeHtml(SC.utils.formatCountdown(need.neededBy))}</span>
        </div>
        <p style="font-size:0.88rem;color:var(--ink-secondary);">${escapeHtml(
          need.notes || 'Seeking community support to serve our children.'
        )}</p>
        <div>
          <div class="progress-label">
            <span class="tabular">${need.fulfilled || 0} of ${need.quantity} ${escapeHtml(need.unit)} fulfilled</span>
            <span class="tabular">${remaining} needed</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${fillClass}" style="width:${pct}%"></div>
          </div>
        </div>
        <div style="display:flex;gap:0.5rem;margin-top:auto;padding-top:0.25rem;">
          <button class="btn btn-primary btn-sm" style="flex:1;" data-action="match-for-need" data-category="${escapeHtml(need.category)}">
            ${ICONS.sparkles} Find Matching Donation
          </button>
          <a href="#/post?type=donation&category=${escapeHtml(need.category)}" class="btn btn-outline btn-sm">Donate</a>
        </div>
      </article>
    `;
  }

  function renderStepper(match) {
    const stages = [
      { key: 'listed', label: 'Listed' },
      { key: 'matched', label: 'Matched' },
      { key: 'accepted', label: 'Accepted' },
      { key: 'pickup_confirmed', label: 'Pickup Confirmed' },
      { key: 'collected', label: 'Collected' },
    ];
    const orderMap = {
      listed: 0,
      matched: 1,
      accepted: 2,
      pickup_confirmed: 3,
      collected: 4,
    };
    const currentIdx = orderMap[match.status] ?? 1;

    return `
      <div class="stepper" role="list" aria-label="Donation tracking status">
        ${stages
          .map((s, idx) => {
            const cls =
              idx < currentIdx || (s.key === 'collected' && match.status === 'collected')
                ? 'done'
                : idx === currentIdx
                ? 'current'
                : '';
            const ev = (match.timeline || []).find((t) => t.status === s.key);
            const timeText = ev ? SC.utils.formatShortTime(ev.at) : s.key === 'listed' ? SC.utils.formatShortTime(match.createdAt) : '';
            return `
              <div class="step-node ${cls}" role="listitem">
                <div class="step-circle">${idx < currentIdx || (s.key === 'collected' && match.status === 'collected') ? '✓' : idx + 1}</div>
                <div class="step-label">${escapeHtml(s.label)}</div>
                <div class="step-time">${escapeHtml(timeText)}</div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  function getDemoChecklist() {
    const state = SC.store.getState();
    const f = state.demoFlags || {};
    const has40Donation =
      f.posted40Meals ||
      state.donations.some((d) => d.isUserCreated && d.category === 'food' && d.quantity >= 30);
    const has30Need =
      f.needed30Meals ||
      state.needs.some((n) => n.isUserCreated && n.category === 'food' && n.quantity >= 20);
    const hasAccepted =
      f.matchAccepted ||
      state.matches.some((m) => ['accepted', 'pickup_confirmed', 'collected'].includes(m.status) && !m.id.startsWith('match_active_') && !m.id.startsWith('match_hist_'));
    const hasPickup =
      f.pickupConfirmed ||
      state.matches.some((m) => ['pickup_confirmed', 'collected'].includes(m.status) && !m.id.startsWith('match_active_') && !m.id.startsWith('match_hist_'));
    const hasCollected =
      f.collected ||
      state.matches.some((m) => m.status === 'collected' && !m.id.startsWith('match_hist_'));

    return [
      {
        num: 1,
        title: 'Open as Donor & Post 40 Meals',
        sub: 'Register restaurant & deadline',
        href: f.donorRegistered ? '#/post?type=donation&preset=40meals' : '#/register?role=donor&preset=restaurant',
        done: Boolean(has40Donation),
      },
      {
        num: 2,
        title: 'Open as Recipient & Verify',
        sub: '30-meal need + ID verification',
        href: '#/register?role=recipient&preset=30meals',
        done: Boolean(has30Need),
      },
      {
        num: 3,
        title: 'Show SmartMatch',
        sub: 'Need, distance & urgency score',
        href: '#/smartmatch',
        done: Boolean(f.smartMatchViewed),
      },
      {
        num: 4,
        title: 'Accept the Donation',
        sub: 'Recipient accepts the match',
        href: '#/tracking',
        done: Boolean(hasAccepted),
      },
      {
        num: 5,
        title: 'Track Pickup to Collected',
        sub: 'Accepted → Confirmed → Collected',
        href: '#/tracking',
        done: Boolean(hasPickup && hasCollected),
      },
      {
        num: 6,
        title: 'Show Impact Dashboard',
        sub: 'Live KPIs, CO₂ & ledger update',
        href: '#/impact',
        done: Boolean(f.impactViewed && hasCollected),
      },
    ];
  }

  function renderRoleSwitcher(isOpen) {
    const state = SC.store.getState();
    const active = SC.store.getActiveAccount();
    const avatarKind =
      active.role === 'recipient'
        ? 'recipient'
        : active.donorType === 'student' || active.donorType === 'community'
        ? 'student'
        : 'donor';
    const roleLabel =
      active.role === 'recipient'
        ? 'Recipient'
        : active.donorType === 'student'
        ? 'Student Donor'
        : active.donorType === 'community'
        ? 'Clothing Donor'
        : 'Restaurant Donor';

    return `
      <button class="role-trigger" type="button" id="role-trigger-btn" aria-expanded="${isOpen ? 'true' : 'false'}" aria-haspopup="true">
        <span class="role-avatar ${avatarKind}">${escapeHtml(SC.utils.initials(active.name))}</span>
        <span class="role-meta">
          <span class="role-name">${escapeHtml(active.name)}</span>
          <span class="role-kind">${escapeHtml(roleLabel)}</span>
        </span>
        ${ICONS.chevronDown}
      </button>
      ${
        isOpen
          ? `
        <div class="role-menu" role="menu">
          <div class="role-menu-header">
            <strong>Switch Session or Register</strong>
          </div>
          <div class="role-menu-actions">
            <a href="#/register?role=donor&preset=restaurant" class="btn btn-terra btn-sm">Open as Donor</a>
            <a href="#/register?role=recipient&preset=30meals" class="btn btn-primary btn-sm">Open as Recipient</a>
          </div>
          <div class="role-menu-list">
            ${state.accounts
              .map((acc) => {
                const kind =
                  acc.role === 'recipient'
                    ? 'recipient'
                    : acc.donorType === 'student'
                    ? 'student'
                    : 'donor';
                const kindText =
                  acc.role === 'recipient'
                    ? 'Orphanage'
                    : acc.donorType === 'student'
                    ? 'Student'
                    : 'Restaurant';
                return `
                  <button class="role-option ${acc.id === active.id ? 'current' : ''}" type="button" data-action="switch-account" data-id="${escapeHtml(acc.id)}">
                    <span class="role-avatar ${kind}" style="width:28px;height:28px;font-size:0.7rem;">${escapeHtml(SC.utils.initials(acc.name))}</span>
                    <span class="role-option-info">
                      <span class="role-option-name">${escapeHtml(acc.name)}</span>
                      <span class="role-option-sub">${escapeHtml(kindText)} · ${escapeHtml(acc.neighborhood)}</span>
                    </span>
                    ${acc.id === active.id ? `<span style="color:var(--sage-700);font-weight:800;font-size:0.78rem;">Active</span>` : ''}
                  </button>
                `;
              })
              .join('')}
          </div>
          <div class="role-menu-footer">
            <span style="font-size:0.73rem;color:var(--ink-muted);">Synced across tabs</span>
            <button type="button" class="btn btn-danger-ghost btn-sm" data-action="reset-demo">Reset Data</button>
          </div>
        </div>
      `
          : ''
      }
    `;
  }

  function renderDemoDock() {
    const state = SC.store.getState();
    const isOpen = Boolean(state.ui.demoDockOpen);
    const steps = getDemoChecklist();
    const doneCount = steps.filter((s) => s.done).length;

    return `
      <div class="demo-dock">
        ${
          isOpen
            ? `
          <div class="demo-dock-panel" role="dialog" aria-label="Interactive walkthrough guide">
            <div class="demo-dock-head">
              <h4>Demo Walkthrough</h4>
              <button type="button" class="icon-btn" style="width:30px;height:30px;" data-action="toggle-demo-dock" aria-label="Close guide">
                ${ICONS.close}
              </button>
            </div>
            <p style="font-size:0.79rem;color:var(--ink-secondary);margin-bottom:0.7rem;">
              Complete each step below or use the quick-fill buttons inside every form to demonstrate the full <strong>ShareHope</strong> loop.
            </p>
            <div class="demo-steps-mini">
              ${steps
                .map(
                  (s) => `
                <button type="button" class="demo-step-mini ${s.done ? 'completed' : ''}" data-action="navigate" data-href="${escapeHtml(s.href)}">
                  <span class="demo-step-num">${s.done ? '✓' : s.num}</span>
                  <span class="demo-step-text">${escapeHtml(s.title)}</span>
                  <span class="demo-step-arrow">→</span>
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }
        <button type="button" class="demo-dock-toggle" data-action="toggle-demo-dock" aria-expanded="${isOpen ? 'true' : 'false'}">
          ${ICONS.sparkles}
          <span>Demo Guide</span>
          <span class="demo-dock-progress tabular">${doneCount}/6</span>
        </button>
      </div>
    `;
  }

  function openModal(html) {
    const root = document.getElementById('modal-root');
    root.innerHTML = `<div class="modal-backdrop" id="modal-backdrop">${html}</div>`;
    const backdrop = document.getElementById('modal-backdrop');
    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) closeModal();
    });
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  function showToast(title, message, options) {
    const opts = options || {};
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = `toast ${opts.variant || ''}`;
    el.innerHTML = `
      <div class="toast-body">
        <strong>${escapeHtml(title)}</strong>
        <div>${escapeHtml(message)}</div>
        ${
          opts.linkHref
            ? `<a class="toast-link" href="${escapeHtml(opts.linkHref)}">${escapeHtml(opts.linkLabel || 'Open')} →</a>`
            : ''
        }
      </div>
      <button type="button" class="toast-close" aria-label="Dismiss">&times;</button>
    `;
    el.querySelector('.toast-close').addEventListener('click', () => el.remove());
    if (el.querySelector('.toast-link')) {
      el.querySelector('.toast-link').addEventListener('click', () => el.remove());
    }
    root.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, opts.duration || 5200);
  }

  SC.components = {
    categoryBadge,
    urgencyBadge,
    statusBadge,
    verificationBadge,
    renderDonationCard,
    renderNeedCard,
    renderStepper,
    getDemoChecklist,
    renderRoleSwitcher,
    renderDemoDock,
    openModal,
    closeModal,
    showToast,
  };
})(window.ShareCare);

/* =========================================================
   ShareHope — Happy Connections | Registration & Verification View
   Full account directory with Registration ID, Document Type & Verification Controls
   ========================================================= */

window.ShareCare = window.ShareCare || {};

(function (SC) {
  'use strict';

  const { escapeHtml, ICONS } = SC.utils;

  let filterStatus = 'all'; // 'all' | 'verified' | 'pending' | 'rejected'
  let filterRole = 'all';   // 'all' | 'donor' | 'recipient'
  let search = '';

  function render() {
    const state = SC.store.getState();
    const total = state.accounts.length;
    const verified = state.accounts.filter((a) => a.verificationStatus === 'verified').length;
    const pending = state.accounts.filter((a) => a.verificationStatus === 'pending').length;
    const recipients = state.accounts.filter((a) => a.role === 'recipient').length;

    const q = search.trim().toLowerCase();
    const order = { pending: 0, rejected: 1, verified: 2 };
    const filtered = state.accounts
      .filter((a) => {
        if (filterStatus !== 'all' && (a.verificationStatus || 'pending') !== filterStatus) return false;
        if (filterRole !== 'all' && a.role !== filterRole) return false;
        if (q) {
          const hay = [a.name, a.registrationId, a.contactName, a.docType, a.docNumber, a.neighborhood, a.email]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (order[a.verificationStatus] ?? 0) - (order[b.verificationStatus] ?? 0));

    return `
      <div class="page-header">
        <div class="container page-header-row">
          <div>
            <div class="eyebrow">${ICONS.badgeCheck} Trust &amp; Safety Column</div>
            <h1 class="page-title">Registration &amp; Verification</h1>
            <p class="page-subtitle">
              Every restaurant, student, clothing donor, and orphanage on <strong>ShareHope</strong> completes registration with an identity or compliance document. Approve pending members or flag records for re-check right here.
            </p>
          </div>
          <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
            <a href="#/register?role=donor&preset=restaurant" class="btn btn-yellow btn-sm">${ICONS.plus} Register Donor</a>
            <a href="#/register?role=recipient&preset=30meals" class="btn btn-primary btn-sm">${ICONS.plus} Register Orphanage</a>
          </div>
        </div>
      </div>

      <div class="container">
        <div class="grid-4" style="margin-bottom:1.4rem;">
          <div class="kpi-card" style="border-top:4px solid var(--yellow-400);">
            <span class="kpi-label">Total Registered</span>
            <div class="kpi-value">${total}</div>
            <div class="kpi-sub">${recipients} orphanages · ${total - recipients} donors</div>
          </div>
          <div class="kpi-card" style="border-top:4px solid var(--sage-600);">
            <span class="kpi-label">Verified Members</span>
            <div class="kpi-value" style="color:var(--sage-800);">${verified}</div>
            <div class="kpi-sub">${Math.round((verified / Math.max(1, total)) * 100)}% trust completion</div>
          </div>
          <div class="kpi-card" style="border-top:4px solid var(--yellow-500);">
            <span class="kpi-label">Pending Verification</span>
            <div class="kpi-value" style="color:var(--yellow-700);">${pending}</div>
            <div class="kpi-sub">Awaiting document check</div>
          </div>
          <div class="kpi-card" style="border-top:4px solid var(--slate-600);">
            <span class="kpi-label">Document Standards</span>
            <div class="kpi-value" style="font-size:1.3rem;padding-top:0.4rem;">FSSAI · 80G · ID</div>
            <div class="kpi-sub">Checked before high-volume drops</div>
          </div>
        </div>

        <div class="filter-bar">
          <div class="filter-top">
            <div class="search-input-wrap">
              ${ICONS.search}
              <input id="verify-search" class="input" type="search" placeholder="Search name, Reg. ID (SH-...), document number, neighborhood..." value="${escapeHtml(search)}" />
            </div>
            <select id="verify-role" class="select" aria-label="Filter by role">
              <option value="all" ${filterRole === 'all' ? 'selected' : ''}>All Roles</option>
              <option value="donor" ${filterRole === 'donor' ? 'selected' : ''}>Donors (Food / Books / Clothing)</option>
              <option value="recipient" ${filterRole === 'recipient' ? 'selected' : ''}>Recipients (Orphanages)</option>
            </select>
            <select id="verify-status" class="select" aria-label="Filter by verification status">
              <option value="all" ${filterStatus === 'all' ? 'selected' : ''}>All Statuses</option>
              <option value="verified" ${filterStatus === 'verified' ? 'selected' : ''}>Verified</option>
              <option value="pending" ${filterStatus === 'pending' ? 'selected' : ''}>Pending Review</option>
              <option value="rejected" ${filterStatus === 'rejected' ? 'selected' : ''}>Needs Re-check</option>
            </select>
          </div>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Reg. ID</th>
                <th>Member / Organisation</th>
                <th>Role</th>
                <th>Document Type &amp; ID</th>
                <th>Registered</th>
                <th>Verification Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${
                !filtered.length
                  ? `<tr><td colspan="7" style="text-align:center;padding:2rem;color:var(--ink-muted);">No members match this filter.</td></tr>`
                  : filtered
                      .map((acc) => {
                        const roleText =
                          acc.role === 'recipient'
                            ? 'Orphanage'
                            : acc.donorType === 'student'
                            ? 'Student Donor'
                            : acc.donorType === 'community'
                            ? 'Clothing / Community'
                            : 'Restaurant';
                        const vStatus = acc.verificationStatus || 'pending';
                        return `
                    <tr class="${vStatus === 'pending' ? 'row-new' : ''}" style="${vStatus === 'pending' ? 'background:#FEFCE8;' : ''}">
                      <td class="tabular"><strong>${escapeHtml(acc.registrationId || 'SH-MEM')}</strong></td>
                      <td>
                        <div style="font-weight:700;color:var(--sage-900);">${escapeHtml(acc.name)}</div>
                        <div style="font-size:0.78rem;color:var(--ink-muted);">${escapeHtml(acc.contactName)} · ${escapeHtml(acc.neighborhood)}</div>
                      </td>
                      <td><span class="tag-chip">${escapeHtml(roleText)}</span></td>
                      <td>
                        <div style="font-weight:600;font-size:0.84rem;">${escapeHtml(acc.docType || 'Submitted ID')}</div>
                        <div class="tabular" style="font-size:0.77rem;color:var(--ink-muted);">${escapeHtml(acc.docNumber || acc.license || '—')}</div>
                      </td>
                      <td class="tabular" style="font-size:0.8rem;">${escapeHtml(SC.utils.formatDateTime(acc.createdAt))}</td>
                      <td>
                        ${SC.components.verificationBadge(vStatus)}
                        ${
                          vStatus === 'verified' && acc.verifiedBy
                            ? `<div style="font-size:0.72rem;color:var(--ink-muted);margin-top:3px;">by ${escapeHtml(acc.verifiedBy)}</div>`
                            : ''
                        }
                      </td>
                      <td>
                        <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                          ${
                            vStatus !== 'verified'
                              ? `<button type="button" class="btn btn-primary btn-sm" data-action="verify-account" data-id="${escapeHtml(acc.id)}" data-status="verified">Verify</button>`
                              : `<button type="button" class="btn btn-outline btn-sm" data-action="verify-account" data-id="${escapeHtml(acc.id)}" data-status="pending">Unverify</button>`
                          }
                          ${
                            vStatus !== 'rejected'
                              ? `<button type="button" class="btn btn-ghost btn-sm" data-action="verify-account" data-id="${escapeHtml(acc.id)}" data-status="rejected">Re-check</button>`
                              : ''
                          }
                        </div>
                      </td>
                    </tr>
                  `;
                      })
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function bindEvents(container) {
    const sInput = container.querySelector('#verify-search');
    const rSel = container.querySelector('#verify-role');
    const stSel = container.querySelector('#verify-status');
    if (sInput) {
      sInput.addEventListener('input', (e) => {
        search = e.target.value;
        SC.app.renderCurrentView();
      });
    }
    if (rSel) {
      rSel.addEventListener('change', (e) => {
        filterRole = e.target.value;
        SC.app.renderCurrentView();
      });
    }
    if (stSel) {
      stSel.addEventListener('change', (e) => {
        filterStatus = e.target.value;
        SC.app.renderCurrentView();
      });
    }
  }

  SC.views = SC.views || {};
  SC.views.verify = { render, bindEvents };
})(window.ShareCare);

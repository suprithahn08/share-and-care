/* =========================================================
   ShareHope — Happy Connections | Registration & Verification Column View
   Open as Donor (Restaurant / Student / Clothing) or Recipient (Orphanage)
   with live side-by-side Verification Column
   ========================================================= */

window.ShareCare = window.ShareCare || {};

(function (SC) {
  'use strict';

  const { escapeHtml, ICONS } = SC.utils;

  let currentRole = 'donor';
  let currentDonorType = 'restaurant';

  function renderVerificationColumn() {
    const accounts = SC.store.getState().accounts;
    const verified = accounts.filter((a) => a.verificationStatus === 'verified').length;
    const pending = accounts.filter((a) => a.verificationStatus === 'pending').length;

    return `
      <aside class="verify-column-card" aria-label="Registration and Verification column">
        <div class="verify-column-head">
          <div>
            <div class="eyebrow" style="margin-bottom:0.2rem;">${ICONS.badgeCheck} Registration &amp; Verification</div>
            <h2 style="font-family:var(--font-display);font-size:1.3rem;color:var(--sage-900);">Live Verification Queue</h2>
          </div>
          <a href="#/verify" class="btn btn-blue btn-sm">Full Table →</a>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.65rem;">
          <div style="padding:0.7rem 0.85rem;border-radius:var(--radius-md);background:var(--sage-50);border:1px solid rgba(22,163,74,0.28);">
            <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;color:var(--sage-800);">Verified</div>
            <div class="font-display tabular" style="font-size:1.6rem;font-weight:700;color:var(--sage-900);">${verified}</div>
          </div>
          <div style="padding:0.7rem 0.85rem;border-radius:var(--radius-md);background:var(--yellow-100);border:1px solid var(--yellow-500);">
            <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;color:var(--yellow-700);">Pending Check</div>
            <div class="font-display tabular" style="font-size:1.6rem;font-weight:700;color:var(--ink);">${pending}</div>
          </div>
        </div>

        <div class="verify-account-list">
          ${accounts
            .slice()
            .sort((a, b) => {
              const order = { pending: 0, rejected: 1, verified: 2 };
              return (order[a.verificationStatus] ?? 0) - (order[b.verificationStatus] ?? 0);
            })
            .map((acc) => {
              const vStatus = acc.verificationStatus || 'pending';
              const roleText =
                acc.role === 'recipient'
                  ? 'Orphanage'
                  : acc.donorType === 'student'
                  ? 'Student'
                  : acc.donorType === 'community'
                  ? 'Clothing Donor'
                  : 'Restaurant';
              return `
                <div class="verify-item is-${escapeHtml(vStatus)}">
                  <div class="verify-item-top">
                    <div style="min-width:0;">
                      <strong style="font-size:0.9rem;color:var(--ink);">${escapeHtml(acc.name)}</strong>
                      <div style="font-size:0.75rem;color:var(--ink-muted);">
                        ${escapeHtml(acc.registrationId || 'SH-MEM')} · ${escapeHtml(roleText)} · ${escapeHtml(acc.neighborhood)}
                      </div>
                    </div>
                    ${SC.components.verificationBadge(vStatus)}
                  </div>
                  <div class="verify-item-meta">
                    <span><strong>Doc:</strong> ${escapeHtml(acc.docType || 'ID Submitted')} (${escapeHtml(acc.docNumber || '—')})</span>
                  </div>
                  <div class="verify-item-actions">
                    ${
                      vStatus !== 'verified'
                        ? `<button type="button" class="btn btn-primary btn-sm" data-action="verify-account" data-id="${escapeHtml(acc.id)}" data-status="verified">${ICONS.check} Approve &amp; Verify</button>`
                        : `<button type="button" class="btn btn-outline btn-sm" data-action="verify-account" data-id="${escapeHtml(acc.id)}" data-status="pending">Mark Pending</button>`
                    }
                    <button type="button" class="btn btn-ghost btn-sm" data-action="switch-account" data-id="${escapeHtml(acc.id)}">Use Account</button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>

        <p style="font-size:0.78rem;color:var(--ink-muted);">
          New registrations appear immediately in this column as <strong>Pending Review</strong> (unless fast-verified below). Click <strong>Approve &amp; Verify</strong> to award the green Verified badge across ShareHope.
        </p>
      </aside>
    `;
  }

  function render(params) {
    if (params.role === 'recipient') currentRole = 'recipient';
    else if (params.role === 'donor') currentRole = 'donor';
    if (params.type === 'student' || params.type === 'community' || params.type === 'restaurant') {
      currentDonorType = params.type;
    } else if (params.preset === 'restaurant') {
      currentDonorType = 'restaurant';
    }

    const presetRestaurant = params.preset === 'restaurant' && currentRole === 'donor' && currentDonorType === 'restaurant';
    const preset30Meals = params.preset === '30meals' && currentRole === 'recipient';

    const neighborhoods = SC.data.NEIGHBORHOODS;
    const defaultNb =
      currentRole === 'recipient'
        ? 'Ulsoor'
        : currentDonorType === 'student'
        ? 'Koramangala'
        : currentDonorType === 'community'
        ? 'Domlur'
        : 'Indiranagar';

    const defaultDocType =
      currentRole === 'recipient'
        ? 'NGO Darpan / 80G Reg.'
        : currentDonorType === 'student'
        ? 'College / Student ID'
        : currentDonorType === 'community'
        ? 'Government ID (Masked)'
        : 'FSSAI Food Safety License';

    return `
      <div class="page-header">
        <div class="container page-header-row">
          <div>
            <div class="eyebrow">ShareHope · Happy Connections</div>
            <h1 class="page-title">
              ${currentRole === 'donor' ? 'Open as a Donor' : 'Open as a Recipient'}
            </h1>
            <p class="page-subtitle">
              Register on the left with verification details, and inspect or approve registered members live in the <strong>Registration &amp; Verification column</strong> on the right.
            </p>
          </div>
          <div class="segmented" role="tablist" aria-label="Account role">
            <button type="button" role="tab" class="${currentRole === 'donor' ? 'active' : ''}" data-action="reg-role" data-role="donor">Donor</button>
            <button type="button" role="tab" class="${currentRole === 'recipient' ? 'active' : ''}" data-action="reg-role" data-role="recipient">Recipient (Orphanage)</button>
          </div>
        </div>
      </div>

      <div class="container register-layout">
        <!-- Left Column: Registration Form -->
        <div class="form-card">
          ${
            currentRole === 'donor'
              ? `
            <div class="form-banner">
              <div class="form-banner-text">
                ${
                  currentDonorType === 'student'
                    ? '<strong>Fast demo fill:</strong> Populate a student donor profile with College ID to donate books &amp; stationery.'
                    : currentDonorType === 'community'
                    ? '<strong>Fast demo fill:</strong> Populate a clothing donor profile with masked ID to share unused clothing.'
                    : '<strong>Fast demo fill:</strong> Populate a restaurant profile with FSSAI verification to post 40 surplus meals.'
                }
              </div>
              ${
                currentDonorType === 'student'
                  ? '<button type="button" class="btn btn-blue btn-sm" id="fill-student-btn">Fill Student Example</button>'
                  : currentDonorType === 'community'
                  ? '<button type="button" class="btn btn-yellow btn-sm" id="fill-clothing-donor-btn">Fill Clothing Donor Example</button>'
                  : '<button type="button" class="btn btn-yellow btn-sm" id="fill-restaurant-btn">Fill Restaurant Example</button>'
              }
            </div>
            <div class="role-choice-grid role-choice-grid-3">
              <button type="button" class="role-choice ${currentDonorType === 'restaurant' ? 'active' : ''}" data-action="reg-donor-type" data-type="restaurant">
                <strong>🍽 Restaurant</strong>
                <span>Excess food &amp; trays</span>
              </button>
              <button type="button" class="role-choice ${currentDonorType === 'student' ? 'active' : ''}" data-action="reg-donor-type" data-type="student">
                <strong>📚 Stationery &amp; Books</strong>
                <span>Student notebooks &amp; kits</span>
              </button>
              <button type="button" class="role-choice ${currentDonorType === 'community' ? 'active' : ''}" data-action="reg-donor-type" data-type="community">
                <strong>👕 Clothing</strong>
                <span>Unused apparel &amp; wear</span>
              </button>
            </div>
          `
              : `
            <div class="form-banner sage">
              <div class="form-banner-text">
                <strong>Fast demo fill:</strong> Pre-fill an orphanage in <strong>Ulsoor</strong> (~1.4 km from Indiranagar) needing <strong>30 meals</strong> + NGO Darpan ID.
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="fill-recipient-btn">Fill 30-Meal Org Example</button>
            </div>
          `
          }

          <form id="register-form" novalidate>
            <div class="form-grid">
              <div class="form-field full">
                <label class="form-label" for="reg-name">
                  ${
                    currentRole === 'recipient'
                      ? 'Organisation / Orphanage Name'
                      : currentDonorType === 'student'
                      ? 'Full Name / Student Club'
                      : currentDonorType === 'community'
                      ? 'Name / Clothing Drive Group'
                      : 'Restaurant / Business Name'
                  }<span class="req">*</span>
                </label>
                <input id="reg-name" name="name" class="input" required
                  placeholder="${
                    currentRole === 'recipient'
                      ? "e.g., Hope Haven Children's Home"
                      : currentDonorType === 'student'
                      ? 'e.g., Priya Nair (RV College)'
                      : currentDonorType === 'community'
                      ? 'e.g., Sunshine Apartments Closet Drive'
                      : 'e.g., Saffron Courtyard Kitchen'
                  }"
                  value="${
                    presetRestaurant
                      ? 'Saffron Courtyard Kitchen'
                      : preset30Meals
                      ? "Hope Haven Children's Home"
                      : ''
                  }" />
              </div>

              <div class="form-field">
                <label class="form-label" for="reg-contact">Contact Person<span class="req">*</span></label>
                <input id="reg-contact" name="contactName" class="input" required
                  placeholder="Primary coordinator name"
                  value="${
                    presetRestaurant
                      ? 'Vikram Deshmukh'
                      : preset30Meals
                      ? 'Sister Anita Joseph'
                      : ''
                  }" />
              </div>

              <div class="form-field">
                <label class="form-label" for="reg-phone">Phone Number<span class="req">*</span></label>
                <input id="reg-phone" name="phone" class="input" required
                  placeholder="+91 98450 XXXXX"
                  value="${
                    presetRestaurant
                      ? '+91 98801 45210'
                      : preset30Meals
                      ? '+91 99007 30301'
                      : ''
                  }" />
              </div>

              <div class="form-field">
                <label class="form-label" for="reg-email">Email Address<span class="req">*</span></label>
                <input id="reg-email" name="email" type="email" class="input" required
                  placeholder="you@organisation.example"
                  value="${
                    presetRestaurant
                      ? 'kitchen@saffroncourtyard.example'
                      : preset30Meals
                      ? 'care@hopehaven.example'
                      : ''
                  }" />
              </div>

              <div class="form-field">
                <label class="form-label" for="reg-nb">Neighborhood (SmartMatch)<span class="req">*</span></label>
                <select id="reg-nb" name="neighborhood" class="select">
                  ${neighborhoods
                    .map(
                      (nb) =>
                        `<option value="${escapeHtml(nb.name)}" ${nb.name === defaultNb ? 'selected' : ''}>${escapeHtml(nb.name)}</option>`
                    )
                    .join('')}
                </select>
              </div>

              <div class="form-field full">
                <label class="form-label" for="reg-address">Pickup / Delivery Address</label>
                <input id="reg-address" name="address" class="input"
                  placeholder="Street, landmark, area"
                  value="${
                    presetRestaurant
                      ? '12th Main Road, Indiranagar, Bengaluru'
                      : preset30Meals
                      ? 'Cambridge Layout, Ulsoor, Bengaluru'
                      : ''
                  }" />
              </div>

              <!-- Explicit Verification Document Section -->
              <div class="form-field full" style="padding:0.95rem;border-radius:var(--radius-md);background:var(--yellow-100);border:1.5px solid var(--border-strong);display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0.9rem;">
                <div class="form-field full" style="margin-bottom:-0.25rem;">
                  <strong style="font-size:0.86rem;color:var(--sage-900);">Verification Details (Required for Trust Badge)</strong>
                </div>
                <div class="form-field">
                  <label class="form-label" for="reg-doc-type">Verification Document Type<span class="req">*</span></label>
                  <select id="reg-doc-type" name="docType" class="select">
                    <option value="FSSAI Food Safety License" ${defaultDocType === 'FSSAI Food Safety License' ? 'selected' : ''}>FSSAI Food Safety License</option>
                    <option value="NGO Darpan / 80G Reg." ${defaultDocType === 'NGO Darpan / 80G Reg.' ? 'selected' : ''}>NGO Darpan / 80G Reg.</option>
                    <option value="Trust Deed & 12A Reg." ${defaultDocType === 'Trust Deed & 12A Reg.' ? 'selected' : ''}>Trust Deed &amp; 12A Reg.</option>
                    <option value="College / Student ID" ${defaultDocType === 'College / Student ID' ? 'selected' : ''}>College / Student ID</option>
                    <option value="Government ID (Masked)" ${defaultDocType === 'Government ID (Masked)' ? 'selected' : ''}>Government ID (Masked)</option>
                  </select>
                </div>
                <div class="form-field">
                  <label class="form-label" for="reg-doc-number">Document / Registration ID<span class="req">*</span></label>
                  <input id="reg-doc-number" name="docNumber" class="input" required
                    placeholder="e.g., FSSAI-2122600814 / KA/2026/00921"
                    value="${
                      presetRestaurant
                        ? 'FSSAI-2122600814'
                        : preset30Meals
                        ? 'KA/2026/0381920'
                        : ''
                    }" />
                </div>
                <div class="form-field full">
                  <label class="checkbox-row" style="background:#fff;border-color:var(--border-strong);">
                    <input type="checkbox" id="reg-auto-verify" name="autoVerify" />
                    <span>
                      <strong>Fast-verify this demo account immediately</strong>
                      <div class="form-hint">Leave unchecked to add as <em>Pending Review</em> so you can approve it manually in the Verification column.</div>
                    </span>
                  </label>
                </div>
              </div>

              ${
                currentRole === 'recipient'
                  ? `
                <div class="form-field">
                  <label class="form-label" for="reg-children">Children Supported</label>
                  <input id="reg-children" name="childrenCount" type="number" min="1" max="500" class="input" value="${preset30Meals ? '34' : '30'}" />
                </div>
                <div class="form-field">
                  <label class="form-label" for="reg-dietary">Dietary / Supply Preference</label>
                  <input id="reg-dietary" name="dietaryPreference" class="input" value="${preset30Meals ? 'Vegetarian meals preferred' : ''}" placeholder="e.g., Vegetarian meals / ages 6–13 clothes" />
                </div>

                <div class="form-field full" style="margin-top:0.25rem;">
                  <label class="checkbox-row">
                    <input type="checkbox" id="reg-create-need" name="createNeedNow" checked />
                    <span>
                      <strong>Post an active need immediately after registering</strong>
                      <div class="form-hint">Makes this organisation instantly eligible inside SmartMatch!</div>
                    </span>
                  </label>
                </div>

                <div id="reg-need-fields" class="form-field full" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;padding:1rem;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-md);">
                  <div class="form-field full">
                    <label class="form-label" for="reg-need-title">Need Request Title</label>
                    <input id="reg-need-title" name="needTitle" class="input" value="Urgent Dinner Meals for 30 Children" placeholder="e.g., Urgent Dinner Meals for 30 Children" />
                  </div>
                  <div class="form-field">
                    <label class="form-label" for="reg-need-cat">Category Needed</label>
                    <select id="reg-need-cat" name="needCategory" class="select">
                      <option value="food" selected>Food &amp; Meals</option>
                      <option value="clothing">Unused Clothing</option>
                      <option value="books">Books</option>
                      <option value="stationery">Stationery Kits</option>
                    </select>
                  </div>
                  <div class="form-field">
                    <label class="form-label" for="reg-need-qty">Quantity Needed</label>
                    <input id="reg-need-qty" name="needQuantity" type="number" min="1" max="500" class="input tabular" value="30" />
                  </div>
                  <div class="form-field">
                    <label class="form-label" for="reg-need-urgency">Urgency Level</label>
                    <select id="reg-need-urgency" name="needUrgency" class="select">
                      <option value="critical" ${preset30Meals ? 'selected' : ''}>Critical (needed tonight)</option>
                      <option value="high" ${!preset30Meals ? 'selected' : ''}>High (within 6 hours)</option>
                      <option value="standard">Standard (flexible)</option>
                    </select>
                  </div>
                  <div class="form-field">
                    <label class="form-label" for="reg-need-deadline">Needed By</label>
                    <input id="reg-need-deadline" name="needDeadline" type="datetime-local" class="input" value="${SC.utils.formatDateInputValue(3.5)}" />
                  </div>
                  <div class="form-field full">
                    <label class="form-label" for="reg-need-notes">Special Notes</label>
                    <input id="reg-need-notes" name="needNotes" class="input" value="Vegetarian preferred; pickup van ready within 15 minutes." placeholder="Allergies, pickup capability, clothing sizes..." />
                  </div>
                </div>
              `
                  : ''
              }
            </div>

            <div class="form-actions">
              <a href="#/verify" class="btn btn-ghost btn-sm">Open Full Verification Table</a>
              <button type="submit" class="btn ${currentRole === 'donor' ? 'btn-yellow' : 'btn-primary'} btn-lg">
                ${
                  currentRole === 'donor'
                    ? `Register &amp; Post Donation ${ICONS.arrowRight}`
                    : `Register Organisation &amp; Open SmartMatch ${ICONS.arrowRight}`
                }
              </button>
            </div>
          </form>
        </div>

        <!-- Right Column: Live Registration & Verification Column -->
        ${renderVerificationColumn()}
      </div>
    `;
  }

  function bindEvents(container) {
    const form = container.querySelector('#register-form');
    const fillRest = container.querySelector('#fill-restaurant-btn');
    const fillStudent = container.querySelector('#fill-student-btn');
    const fillClothing = container.querySelector('#fill-clothing-donor-btn');
    const fillRec = container.querySelector('#fill-recipient-btn');
    const createNeedToggle = container.querySelector('#reg-create-need');
    const needFields = container.querySelector('#reg-need-fields');

    if (fillRest) {
      fillRest.addEventListener('click', () => {
        container.querySelector('#reg-name').value = 'Saffron Courtyard Kitchen';
        container.querySelector('#reg-contact').value = 'Vikram Deshmukh';
        container.querySelector('#reg-phone').value = '+91 98801 45210';
        container.querySelector('#reg-email').value = 'kitchen@saffroncourtyard.example';
        container.querySelector('#reg-nb').value = 'Indiranagar';
        container.querySelector('#reg-address').value = '12th Main Road, Indiranagar, Bengaluru';
        container.querySelector('#reg-doc-type').value = 'FSSAI Food Safety License';
        container.querySelector('#reg-doc-number').value = 'FSSAI-2122600814';
      });
    }

    if (fillStudent) {
      fillStudent.addEventListener('click', () => {
        container.querySelector('#reg-name').value = 'Priya Nair (RV College)';
        container.querySelector('#reg-contact').value = 'Priya Nair';
        container.querySelector('#reg-phone').value = '+91 97412 66304';
        container.querySelector('#reg-email').value = 'priya.nair@college.example';
        container.querySelector('#reg-nb').value = 'Koramangala';
        container.querySelector('#reg-address').value = 'Hostel Block B, Koramangala, Bengaluru';
        container.querySelector('#reg-doc-type').value = 'College / Student ID';
        container.querySelector('#reg-doc-number').value = 'RVC-2026-EC114';
      });
    }

    if (fillClothing) {
      fillClothing.addEventListener('click', () => {
        container.querySelector('#reg-name').value = 'Sunshine Apartments Closet Drive';
        container.querySelector('#reg-contact').value = 'Deepa Rao';
        container.querySelector('#reg-phone').value = '+91 98445 77109';
        container.querySelector('#reg-email').value = 'closetdrive@sunshine.example';
        container.querySelector('#reg-nb').value = 'Domlur';
        container.querySelector('#reg-address').value = '2nd Stage, Domlur Layout, Bengaluru';
        container.querySelector('#reg-doc-type').value = 'Government ID (Masked)';
        container.querySelector('#reg-doc-number').value = 'ID-KA-XXXX-8204';
      });
    }

    if (fillRec) {
      fillRec.addEventListener('click', () => {
        container.querySelector('#reg-name').value = "Hope Haven Children's Home";
        container.querySelector('#reg-contact').value = 'Sister Anita Joseph';
        container.querySelector('#reg-phone').value = '+91 99007 30301';
        container.querySelector('#reg-email').value = 'care@hopehaven.example';
        container.querySelector('#reg-nb').value = 'Ulsoor';
        container.querySelector('#reg-address').value = 'Cambridge Layout, Ulsoor, Bengaluru';
        container.querySelector('#reg-doc-type').value = 'NGO Darpan / 80G Reg.';
        container.querySelector('#reg-doc-number').value = 'KA/2026/0381920';
        container.querySelector('#reg-children').value = '34';
        container.querySelector('#reg-dietary').value = 'Vegetarian meals preferred';
        container.querySelector('#reg-need-title').value = 'Urgent Dinner Meals for 30 Children';
        container.querySelector('#reg-need-cat').value = 'food';
        container.querySelector('#reg-need-qty').value = '30';
        container.querySelector('#reg-need-urgency').value = 'critical';
        container.querySelector('#reg-need-deadline').value = SC.utils.formatDateInputValue(3.5);
        container.querySelector('#reg-need-notes').value =
          'Vegetarian preferred; pickup van ready within 15 minutes.';
        if (createNeedToggle) createNeedToggle.checked = true;
        if (needFields) needFields.style.display = 'grid';
      });
    }

    if (createNeedToggle && needFields) {
      createNeedToggle.addEventListener('change', () => {
        needFields.style.display = createNeedToggle.checked ? 'grid' : 'none';
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const name = String(fd.get('name') || '').trim();
        const contactName = String(fd.get('contactName') || '').trim();
        const email = String(fd.get('email') || '').trim();
        const phone = String(fd.get('phone') || '').trim();
        const docNumber = String(fd.get('docNumber') || '').trim();

        if (!name || !contactName || !email || !phone || !docNumber) {
          SC.components.showToast(
            'Missing required details',
            'Complete all required fields including Document / Registration ID.',
            { variant: 'terra' }
          );
          return;
        }

        const { account, createdNeed } = SC.store.registerAccount({
          role: currentRole,
          donorType: currentDonorType,
          name,
          contactName,
          email,
          phone,
          neighborhood: fd.get('neighborhood'),
          address: fd.get('address'),
          docType: fd.get('docType'),
          docNumber,
          autoVerify: Boolean(fd.get('autoVerify')),
          childrenCount: fd.get('childrenCount'),
          dietaryPreference: fd.get('dietaryPreference'),
          createNeedNow: currentRole === 'recipient' && Boolean(createNeedToggle && createNeedToggle.checked),
          needTitle: fd.get('needTitle'),
          needCategory: fd.get('needCategory'),
          needQuantity: fd.get('needQuantity'),
          needUrgency: fd.get('needUrgency'),
          needDeadline: fd.get('needDeadline'),
          needNotes: fd.get('needNotes'),
        });

        SC.app.refreshChrome();

        const verNote = account.verified ? 'Verified ✓' : 'Pending Review (approve anytime in Verify)';
        if (account.role === 'donor') {
          SC.components.showToast(
            'Donor registered!',
            `${account.registrationId} · ${verNote}. Post your donation next!`,
            { variant: 'success', linkHref: '#/verify', linkLabel: 'Open Verify' }
          );
          SC.app.navigate(
            account.donorType === 'student'
              ? '#/post?type=donation&category=stationery'
              : account.donorType === 'community'
              ? '#/post?type=donation&category=clothing'
              : '#/post?type=donation&preset=40meals'
          );
        } else {
          SC.components.showToast(
            'Organisation registered!',
            createdNeed
              ? `${account.registrationId} (${verNote}) posted need for ${createdNeed.quantity} ${createdNeed.unit}.`
              : `${account.registrationId} · ${verNote}.`,
            { variant: 'success', linkHref: '#/verify', linkLabel: 'Approve in Verify' }
          );
          SC.app.navigate('#/smartmatch');
        }
      });
    }
  }

  function setRole(role) {
    currentRole = role;
  }

  function setDonorType(type) {
    currentDonorType = type;
  }

  SC.views = SC.views || {};
  SC.views.register = { render, bindEvents, setRole, setDonorType };
})(window.ShareCare);

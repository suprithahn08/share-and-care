/* =========================================================
   Share & Care — Registration View
   Open as a Donor (Restaurant / Student) OR Open as a Recipient (Orphanage)
   ========================================================= */

window.ShareCare = window.ShareCare || {};

(function (SC) {
  'use strict';

  const { escapeHtml, ICONS } = SC.utils;

  let currentRole = 'donor';
  let currentDonorType = 'restaurant';

  function render(params) {
    if (params.role === 'recipient') currentRole = 'recipient';
    else if (params.role === 'donor') currentRole = 'donor';
    if (params.type === 'student') currentDonorType = 'student';
    else if (params.preset === 'restaurant' || params.type === 'restaurant') currentDonorType = 'restaurant';

    const presetRestaurant = params.preset === 'restaurant' && currentRole === 'donor';
    const preset30Meals = params.preset === '30meals' && currentRole === 'recipient';

    const neighborhoods = SC.data.NEIGHBORHOODS;
    const defaultNb =
      currentRole === 'recipient'
        ? 'Ulsoor' // ~1.4 km from Indiranagar so a restaurant in Indiranagar gets a realistic super-close match!
        : 'Indiranagar';

    return `
      <div class="page-header">
        <div class="container page-header-row">
          <div>
            <div class="eyebrow">Join the Network</div>
            <h1 class="page-title">
              ${currentRole === 'donor' ? 'Open as a Donor' : 'Open as a Recipient'}
            </h1>
            <p class="page-subtitle">
              ${
                currentRole === 'donor'
                  ? 'Register your restaurant, café, or student profile to post surplus food, books, or stationery and get matched to verified orphanages nearby.'
                  : 'Register your orphanage or community learning home to list urgent meal or study-supply needs and receive SmartMatch recommendations.'
              }
            </p>
          </div>
          <div class="segmented" role="tablist" aria-label="Account role">
            <button type="button" role="tab" class="${currentRole === 'donor' ? 'active' : ''}" data-action="reg-role" data-role="donor">Donor</button>
            <button type="button" role="tab" class="${currentRole === 'recipient' ? 'active' : ''}" data-action="reg-role" data-role="recipient">Recipient (Orphanage)</button>
          </div>
        </div>
      </div>

      <div class="container register-layout">
        <aside class="register-aside">
          <div class="card card-soft">
            <div class="eyebrow" style="margin-bottom:0.35rem;">${currentRole === 'donor' ? 'For Donors' : 'For Recipients'}</div>
            <h3 style="font-family:var(--font-display);font-size:1.3rem;color:var(--sage-900);">
              ${currentRole === 'donor' ? 'Turn today’s surplus into nourishment & learning' : 'Receive safe, timely donations matched to your needs'}
            </h3>
            <ul class="benefit-list">
              ${
                currentRole === 'donor'
                  ? `
                <li><span class="benefit-check">✓</span><span>Post <strong>40+ surplus meals</strong> with clear collection deadlines and food tags.</span></li>
                <li><span class="benefit-check">✓</span><span>Students can donate textbooks, notebooks, and stationery kits in 60 seconds.</span></li>
                <li><span class="benefit-check">✓</span><span><strong>SmartMatch</strong> recommends the closest urgent orphanage with full score transparency.</span></li>
                <li><span class="benefit-check">✓</span><span>Track handover from <strong>Accepted</strong> to <strong>Pickup Confirmed</strong> to <strong>Collected</strong>.</span></li>
              `
                  : `
                <li><span class="benefit-check">✓</span><span>Register your home and immediately declare an urgent need (e.g., <strong>30 meals</strong>).</span></li>
                <li><span class="benefit-check">✓</span><span>SmartMatch calculates real neighborhood distance, coverage fit, and urgency.</span></li>
                <li><span class="benefit-check">✓</span><span>Accept suitable donation proposals and coordinate pickups cleanly.</span></li>
                <li><span class="benefit-check">✓</span><span>Every collected delivery automatically updates your community Impact ledger.</span></li>
              `
              }
            </ul>
          </div>
          <div class="card">
            <div style="font-size:0.8rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--ink-muted);margin-bottom:0.4rem;">Quick Demo Tip</div>
            <p style="font-size:0.88rem;color:var(--ink-secondary);">
              Already registered? Use the <strong>account switcher</strong> in the top-right header anytime to hop between Donor and Recipient views — or open two browser tabs side by side to watch changes sync live.
            </p>
          </div>
        </aside>

        <div class="form-card">
          ${
            currentRole === 'donor'
              ? `
            <div class="form-banner">
              <div class="form-banner-text">
                <strong>Fast demo fill:</strong> Populate a sample restaurant profile to jump right into posting 40 surplus meals.
              </div>
              <button type="button" class="btn btn-terra btn-sm" id="fill-restaurant-btn">Fill Restaurant Example</button>
            </div>
            <div class="role-choice-grid">
              <button type="button" class="role-choice ${currentDonorType === 'restaurant' ? 'active' : ''}" data-action="reg-donor-type" data-type="restaurant">
                <strong>🍽 Restaurant / Bakery / Café</strong>
                <span>Donate excess cooked meals, trays, or same-day baked items</span>
              </button>
              <button type="button" class="role-choice ${currentDonorType === 'student' ? 'active' : ''}" data-action="reg-donor-type" data-type="student">
                <strong>📚 Student / Campus Group</strong>
                <span>Donate unused textbooks, notebooks &amp; stationery kits</span>
              </button>
            </div>
          `
              : `
            <div class="form-banner sage">
              <div class="form-banner-text">
                <strong>Fast demo fill:</strong> Pre-fill an orphanage in <strong>Ulsoor</strong> (~1.4 km from Indiranagar) that urgently needs <strong>30 meals</strong>.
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
                      : 'Restaurant / Business Name'
                  }<span class="req">*</span>
                </label>
                <input id="reg-name" name="name" class="input" required
                  placeholder="${
                    currentRole === 'recipient'
                      ? "e.g., Hope Haven Children's Home"
                      : currentDonorType === 'student'
                      ? 'e.g., Priya Nair (RV College)'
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
                <label class="form-label" for="reg-nb">Neighborhood (for SmartMatch distance)<span class="req">*</span></label>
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

              ${
                currentRole === 'donor' && currentDonorType === 'restaurant'
                  ? `
                <div class="form-field full">
                  <label class="form-label" for="reg-license">Food Safety / FSSAI Number (Optional)</label>
                  <input id="reg-license" name="license" class="input" placeholder="e.g., FSSAI-2122600814" value="${presetRestaurant ? 'FSSAI-2122600814' : ''}" />
                </div>
              `
                  : currentRole === 'donor' && currentDonorType === 'student'
                  ? `
                <div class="form-field full">
                  <label class="form-label" for="reg-school">School / College / Community Group</label>
                  <input id="reg-school" name="school" class="input" placeholder="e.g., St. Joseph's University" />
                </div>
              `
                  : `
                <div class="form-field">
                  <label class="form-label" for="reg-children">Children Supported</label>
                  <input id="reg-children" name="childrenCount" type="number" min="1" max="500" class="input" value="${preset30Meals ? '34' : '30'}" />
                </div>
                <div class="form-field">
                  <label class="form-label" for="reg-dietary">Dietary / Supply Preference</label>
                  <input id="reg-dietary" name="dietaryPreference" class="input" value="${preset30Meals ? 'Vegetarian meals preferred' : ''}" placeholder="e.g., Vegetarian meals preferred" />
                </div>

                <div class="form-field full" style="margin-top:0.35rem;">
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
                    <input id="reg-need-notes" name="needNotes" class="input" value="Vegetarian preferred; pickup van ready within 15 minutes." placeholder="Allergies, pickup capability, grade levels..." />
                  </div>
                </div>
              `
              }
            </div>

            <div class="form-actions">
              <a href="#/home" class="btn btn-ghost btn-sm">Cancel</a>
              <button type="submit" class="btn ${currentRole === 'donor' ? 'btn-terra' : 'btn-primary'} btn-lg">
                ${
                  currentRole === 'donor'
                    ? `Register &amp; Post Donation ${ICONS.arrowRight}`
                    : `Register Organisation &amp; Open SmartMatch ${ICONS.arrowRight}`
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function bindEvents(container) {
    const form = container.querySelector('#register-form');
    const fillRest = container.querySelector('#fill-restaurant-btn');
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
        const lic = container.querySelector('#reg-license');
        if (lic) lic.value = 'FSSAI-2122600814';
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

        if (!name || !contactName || !email || !phone) {
          SC.components.showToast('Missing details', 'Please fill in all required fields marked with *.', {
            variant: 'terra',
          });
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
          license: fd.get('license'),
          school: fd.get('school'),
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

        if (account.role === 'donor') {
          SC.components.showToast(
            'Donor account registered!',
            `Signed in as ${account.name}. Now post your surplus meals with a collection deadline.`,
            { variant: 'success' }
          );
          SC.app.navigate(
            account.donorType === 'student'
              ? '#/post?type=donation&category=books'
              : '#/post?type=donation&preset=40meals'
          );
        } else {
          SC.components.showToast(
            'Organisation registered!',
            createdNeed
              ? `${account.name} is live with a need for ${createdNeed.quantity} ${createdNeed.unit}. See SmartMatch recommendations!`
              : `Signed in as ${account.name}.`,
            { variant: 'success' }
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

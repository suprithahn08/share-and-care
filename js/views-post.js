/* =========================================================
   Share & Care — Post Donation & Need Request Forms
   Dynamic fields for food vs books/stationery + quick-fill presets
   ========================================================= */

window.ShareCare = window.ShareCare || {};

(function (SC) {
  'use strict';

  const { escapeHtml, ICONS } = SC.utils;

  let mode = 'donation'; // 'donation' | 'need'
  let category = 'food';

  function render(params) {
    if (params.type === 'need') mode = 'need';
    else if (params.type === 'donation') mode = 'donation';
    if (params.category && ['food', 'books', 'stationery', 'clothing'].includes(params.category)) {
      category = params.category;
    }
    if (params.preset === '40meals') {
      mode = 'donation';
      category = 'food';
    }
    if (params.preset === '30meals') {
      mode = 'need';
      category = 'food';
    }
    if (params.preset === 'clothing') {
      mode = 'donation';
      category = 'clothing';
    }

    const active = SC.store.getActiveAccount();
    const is40Preset = params.preset === '40meals';
    const is30Preset = params.preset === '30meals';
    const isClothingPreset = params.preset === 'clothing' || category === 'clothing';
    const neighborhoods = SC.data.NEIGHBORHOODS;

    return `
      <div class="page-header">
        <div class="container page-header-row">
          <div>
            <div class="eyebrow">Publish to ShareHope · Happy Connections</div>
            <h1 class="page-title">${mode === 'donation' ? 'Post a Surplus Donation' : 'Post a Need Request'}</h1>
            <p class="page-subtitle">
              Currently acting as <strong>${escapeHtml(active.name)}</strong> (${escapeHtml(active.neighborhood)}). Listings appear instantly in Explore and feed directly into SmartMatch.
            </p>
          </div>
          <div class="segmented" role="tablist">
            <button type="button" role="tab" class="${mode === 'donation' ? 'active' : ''}" data-action="post-mode" data-mode="donation">Post Donation</button>
            <button type="button" role="tab" class="${mode === 'need' ? 'active' : ''}" data-action="post-mode" data-mode="need">Post Need Request</button>
          </div>
        </div>
      </div>

      <div class="container" style="max-width:860px;">
        <div class="form-card">
          ${
            mode === 'donation'
              ? `
            <div class="form-banner">
              <div class="form-banner-text">
                <strong>Quick Demo Presets:</strong> One-click fill for food, books/stationery, or unused clothing.
              </div>
              <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                <button type="button" class="btn btn-yellow btn-sm" id="preset-40-btn">Fill 40 Meals</button>
                <button type="button" class="btn btn-outline btn-sm" id="preset-stationery-btn">Fill Stationery</button>
                <button type="button" class="btn btn-blue btn-sm" id="preset-clothing-btn">Fill Clothing</button>
              </div>
            </div>
            <form id="post-donation-form" novalidate>
              <div class="form-grid">
                <div class="form-field full">
                  <label class="form-label" for="don-cat">Donation Category<span class="req">*</span></label>
                  <select id="don-cat" name="category" class="select">
                    <option value="food" ${category === 'food' ? 'selected' : ''}>Surplus Food &amp; Meals (Restaurant / Bakery)</option>
                    <option value="books" ${category === 'books' ? 'selected' : ''}>Textbooks &amp; Storybooks (Student Donor)</option>
                    <option value="stationery" ${category === 'stationery' ? 'selected' : ''}>Notebooks &amp; Stationery Kits (Student Donor)</option>
                    <option value="clothing" ${category === 'clothing' ? 'selected' : ''}>Unused Clothing &amp; Warm Wear (Community / Student)</option>
                  </select>
                </div>

                <div class="form-field full">
                  <label class="form-label" for="don-title">Listing Title<span class="req">*</span></label>
                  <input id="don-title" name="title" class="input" required
                    placeholder="${
                      category === 'food'
                        ? 'e.g., Fresh Paneer Pulao & Dal Meal Boxes'
                        : category === 'clothing'
                        ? "e.g., Clean Kids' Cotton Shirts & Warm Sweaters (Ages 6–13)"
                        : 'e.g., NCERT Science Textbooks Grades 6–10'
                    }"
                    value="${
                      is40Preset
                        ? 'Fresh Veg Biryani, Dal Makhani & Raita Boxes (40 Surplus Meals)'
                        : isClothingPreset && params.preset === 'clothing'
                        ? "Unused Cotton T-Shirts, Hoodies & Shorts Bundle (Ages 6–14)"
                        : ''
                    }" />
                </div>

                <div class="form-field">
                  <label class="form-label" for="don-qty">
                    Quantity (${escapeHtml(SC.utils.unitLabel(category, 2))})<span class="req">*</span>
                  </label>
                  <input id="don-qty" name="quantity" type="number" min="1" max="1000" class="input tabular" required
                    value="${is40Preset ? '40' : category === 'food' ? '40' : '20'}" />
                </div>

                <div class="form-field">
                  <label class="form-label" for="don-deadline">Collection Deadline<span class="req">*</span></label>
                  <input id="don-deadline" name="deadline" type="datetime-local" class="input" required
                    value="${SC.utils.formatDateInputValue(category === 'food' ? 3 : 96)}" />
                  <span class="form-hint">${category === 'food' ? 'Recommended within 3–6 hours for peak freshness.' : 'Flexible multi-day pickup window works great.'}</span>
                </div>

                <div class="form-field">
                  <label class="form-label" for="don-nb">Pickup Neighborhood<span class="req">*</span></label>
                  <select id="don-nb" name="neighborhood" class="select">
                    ${neighborhoods
                      .map(
                        (nb) =>
                          `<option value="${escapeHtml(nb.name)}" ${nb.name === (is40Preset ? 'Indiranagar' : active.neighborhood) ? 'selected' : ''}>${escapeHtml(nb.name)}</option>`
                      )
                      .join('')}
                  </select>
                </div>

                <div class="form-field">
                  <label class="form-label" for="don-condition">Condition / Preparation</label>
                  <input id="don-condition" name="condition" class="input"
                    value="${is40Preset ? 'Freshly cooked today · insulated trays' : category === 'food' ? 'Freshly prepared' : 'Clean, gently used'}" />
                </div>

                <div class="form-field full">
                  <label class="form-label" for="don-address">Pickup Address</label>
                  <input id="don-address" name="address" class="input"
                    value="${escapeHtml(is40Preset ? '12th Main Road, Indiranagar, Bengaluru' : active.address || active.neighborhood)}"
                    placeholder="Exact pickup entrance or counter notes" />
                </div>

                <div class="form-field full">
                  <label class="form-label" for="don-tags">Tags (comma-separated)</label>
                  <input id="don-tags" name="tags" class="input"
                    value="${is40Preset ? 'Vegetarian, Nut-Free, Hot Sealed Boxes, FSSAI Verified' : category === 'food' ? 'Vegetarian, Sealed' : 'Clean Condition, Ready to Share'}"
                    placeholder="Vegetarian, Nut-Free, Grade 8, Brand New..." />
                </div>

                <div class="form-field full">
                  <label class="form-label" for="don-desc">Description &amp; Handover Notes<span class="req">*</span></label>
                  <textarea id="don-desc" name="description" class="textarea" required
                    placeholder="Include what's inside, packing style, allergens, or grade levels...">${
                      is40Preset
                        ? '40 freshly prepared vegetarian meal boxes left over after a lunch catering event. Hygienically packed in biodegradable sealed containers and kept warm at safe holding temperature.'
                        : ''
                    }</textarea>
                </div>
              </div>

              <div class="form-actions">
                <a href="#/explore" class="btn btn-ghost btn-sm">Back to Explore</a>
                <button type="submit" class="btn btn-terra btn-lg">
                  Publish Donation &amp; Run SmartMatch ${ICONS.arrowRight}
                </button>
              </div>
            </form>
          `
              : `
            <div class="form-banner sage">
              <div class="form-banner-text">
                <strong>Quick Demo Preset:</strong> Fill an urgent request for <strong>30 meals</strong> needed within 4 hours.
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="preset-30-btn">Fill 30 Meals Need</button>
            </div>
            <form id="post-need-form" novalidate>
              <div class="form-grid">
                <div class="form-field">
                  <label class="form-label" for="need-cat">Category Needed<span class="req">*</span></label>
                  <select id="need-cat" name="category" class="select">
                    <option value="food" ${category === 'food' ? 'selected' : ''}>Food &amp; Meals</option>
                    <option value="clothing" ${category === 'clothing' ? 'selected' : ''}>Unused Clothing</option>
                    <option value="books" ${category === 'books' ? 'selected' : ''}>Books</option>
                    <option value="stationery" ${category === 'stationery' ? 'selected' : ''}>Stationery Kits</option>
                  </select>
                </div>

                <div class="form-field">
                  <label class="form-label" for="need-qty">Quantity Needed<span class="req">*</span></label>
                  <input id="need-qty" name="quantity" type="number" min="1" max="500" class="input tabular" required
                    value="${is30Preset ? '30' : '30'}" />
                </div>

                <div class="form-field full">
                  <label class="form-label" for="need-title">Request Title<span class="req">*</span></label>
                  <input id="need-title" name="title" class="input" required
                    value="${is30Preset ? 'Urgent Dinner Meals for 30 Children' : ''}"
                    placeholder="e.g., Nutritious Dinner for 30 Children" />
                </div>

                <div class="form-field">
                  <label class="form-label" for="need-urgency">Urgency<span class="req">*</span></label>
                  <select id="need-urgency" name="urgency" class="select">
                    <option value="critical" selected>Critical (needed tonight)</option>
                    <option value="high">High (within 6–12h)</option>
                    <option value="standard">Standard (flexible)</option>
                  </select>
                </div>

                <div class="form-field">
                  <label class="form-label" for="need-deadline">Needed By<span class="req">*</span></label>
                  <input id="need-deadline" name="deadline" type="datetime-local" class="input" required
                    value="${SC.utils.formatDateInputValue(3.5)}" />
                </div>

                <div class="form-field full">
                  <label class="form-label" for="need-nb">Organisation Neighborhood<span class="req">*</span></label>
                  <select id="need-nb" name="neighborhood" class="select">
                    ${neighborhoods
                      .map(
                        (nb) =>
                          `<option value="${escapeHtml(nb.name)}" ${nb.name === active.neighborhood ? 'selected' : ''}>${escapeHtml(nb.name)}</option>`
                      )
                      .join('')}
                  </select>
                </div>

                <div class="form-field full">
                  <label class="form-label" for="need-notes">Dietary / Pickup Notes</label>
                  <textarea id="need-notes" name="notes" class="textarea"
                    placeholder="Dietary needs, age group, volunteer pickup availability...">${
                      is30Preset ? 'Vegetarian meals preferred; pickup volunteer available right away.' : ''
                    }</textarea>
                </div>
              </div>

              <div class="form-actions">
                <a href="#/explore?tab=needs" class="btn btn-ghost btn-sm">View All Needs</a>
                <button type="submit" class="btn btn-primary btn-lg">
                  Publish Need Request ${ICONS.arrowRight}
                </button>
              </div>
            </form>
          `
          }
        </div>
      </div>
    `;
  }

  function bindEvents(container) {
    const donCat = container.querySelector('#don-cat');
    if (donCat) {
      donCat.addEventListener('change', (e) => {
        category = e.target.value;
        if (SC.app.clearRouteParam) {
          SC.app.clearRouteParam('preset');
          SC.app.clearRouteParam('category');
        }
        SC.app.renderCurrentView();
      });
    }

    const preset40 = container.querySelector('#preset-40-btn');
    if (preset40) {
      preset40.addEventListener('click', () => {
        container.querySelector('#don-cat').value = 'food';
        container.querySelector('#don-title').value =
          'Fresh Veg Biryani, Dal Makhani & Raita Boxes (40 Surplus Meals)';
        container.querySelector('#don-qty').value = '40';
        container.querySelector('#don-deadline').value = SC.utils.formatDateInputValue(3);
        container.querySelector('#don-nb').value = 'Indiranagar';
        container.querySelector('#don-condition').value = 'Freshly cooked today · insulated trays';
        container.querySelector('#don-address').value = '12th Main Road, Indiranagar, Bengaluru';
        container.querySelector('#don-tags').value =
          'Vegetarian, Nut-Free, Hot Sealed Boxes, FSSAI Verified';
        container.querySelector('#don-desc').value =
          '40 freshly prepared vegetarian meal boxes left over after a lunch catering event. Hygienically packed in biodegradable sealed containers and kept warm at safe holding temperature.';
      });
    }

    const presetStat = container.querySelector('#preset-stationery-btn');
    if (presetStat) {
      presetStat.addEventListener('click', () => {
        container.querySelector('#don-cat').value = 'stationery';
        container.querySelector('#don-title').value =
          'Unused Ruled Notebooks, Pens & Geometry Boxes (18 Kits)';
        container.querySelector('#don-qty').value = '18';
        container.querySelector('#don-deadline').value = SC.utils.formatDateInputValue(120);
        container.querySelector('#don-nb').value = 'Koramangala';
        container.querySelector('#don-condition').value = 'Brand new / unopened stationery packs';
        container.querySelector('#don-address').value = 'Hostel Block B, Koramangala, Bengaluru';
        container.querySelector('#don-tags').value =
          'Brand New, Grades 5–10, Notebooks, Geometry Kits';
        container.querySelector('#don-desc').value =
          '18 complete stationery kits with 180-page ruled notebooks, pencils, pens, erasers, rulers, and compass boxes ready for students.';
      });
    }

    const presetCloth = container.querySelector('#preset-clothing-btn');
    if (presetCloth) {
      presetCloth.addEventListener('click', () => {
        container.querySelector('#don-cat').value = 'clothing';
        container.querySelector('#don-title').value =
          "Unused Kids' Cotton Shirts, Sweaters & Shorts (25 Garments)";
        container.querySelector('#don-qty').value = '25';
        container.querySelector('#don-deadline').value = SC.utils.formatDateInputValue(120);
        container.querySelector('#don-nb').value = 'Domlur';
        container.querySelector('#don-condition').value = 'Unused / freshly washed & folded';
        container.querySelector('#don-address').value = '2nd Stage, Domlur Layout, Bengaluru';
        container.querySelector('#don-tags').value =
          'Ages 6–13, Clean & Folded, Cotton Wear, All Seasons';
        container.querySelector('#don-desc').value =
          '25 clean unused cotton shirts, warm knit sweaters, and casual shorts sorted by age group and packed neatly in reusable canvas bags for children’s homes.';
      });
    }

    const preset30 = container.querySelector('#preset-30-btn');
    if (preset30) {
      preset30.addEventListener('click', () => {
        container.querySelector('#need-cat').value = 'food';
        container.querySelector('#need-qty').value = '30';
        container.querySelector('#need-title').value = 'Urgent Dinner Meals for 30 Children';
        container.querySelector('#need-urgency').value = 'critical';
        container.querySelector('#need-deadline').value = SC.utils.formatDateInputValue(3.5);
        container.querySelector('#need-notes').value =
          'Vegetarian meals preferred; pickup volunteer available right away.';
      });
    }

    const donForm = container.querySelector('#post-donation-form');
    if (donForm) {
      donForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(donForm);
        const title = String(fd.get('title') || '').trim();
        const desc = String(fd.get('description') || '').trim();
        const qty = Number(fd.get('quantity') || 0);
        if (!title || !desc || qty < 1) {
          SC.components.showToast('Complete required fields', 'Add a title, quantity, and description.', { variant: 'terra' });
          return;
        }
        const donation = SC.store.addDonation({
          category: fd.get('category'),
          title,
          quantity: qty,
          deadline: fd.get('deadline'),
          neighborhood: fd.get('neighborhood'),
          condition: fd.get('condition'),
          address: fd.get('address'),
          tags: fd.get('tags'),
          description: desc,
        });
        SC.components.showToast(
          'Donation posted!',
          `${donation.quantity} ${donation.unit} listed with deadline ${SC.utils.formatCountdown(donation.deadline)}.`,
          {
            variant: 'success',
            linkHref: '#/smartmatch',
            linkLabel: 'See SmartMatch',
          }
        );
        SC.app.navigate('#/smartmatch');
      });
    }

    const needForm = container.querySelector('#post-need-form');
    if (needForm) {
      needForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(needForm);
        const title = String(fd.get('title') || '').trim();
        const qty = Number(fd.get('quantity') || 0);
        if (!title || qty < 1) {
          SC.components.showToast('Complete required fields', 'Add a request title and quantity needed.', { variant: 'terra' });
          return;
        }
        const need = SC.store.addNeed({
          category: fd.get('category'),
          title,
          quantity: qty,
          urgency: fd.get('urgency'),
          deadline: fd.get('deadline'),
          neighborhood: fd.get('neighborhood'),
          notes: fd.get('notes'),
        });
        SC.components.showToast(
          'Need request posted!',
          `Seeking ${need.quantity} ${need.unit}. SmartMatch has updated rankings live.`,
          { variant: 'success' }
        );
        SC.app.navigate('#/smartmatch');
      });
    }
  }

  function setMode(nextMode) {
    mode = nextMode;
  }

  SC.views = SC.views || {};
  SC.views.post = { render, bindEvents, setMode };
})(window.ShareCare);

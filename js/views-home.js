/* =========================================================
   Share & Care — Home View
   Editorial hero, role entry, 6-step demo roadmap & featured listings
   ========================================================= */

window.ShareCare = window.ShareCare || {};

(function (SC) {
  'use strict';

  const { escapeHtml, ICONS } = SC.utils;

  function render() {
    const state = SC.store.getState();
    const impact = SC.store.computeImpactMetrics();
    const checklist = SC.components.getDemoChecklist();
    const availableDonations = state.donations
      .filter((d) => d.status === 'available')
      .slice(0, 3);
    const urgentNeeds = state.needs
      .filter((n) => n.status === 'open')
      .slice(0, 3);
    const doneCount = checklist.filter((c) => c.done).length;

    const topSampleFood = state.donations.find(
      (d) => d.status === 'available' && d.category === 'food'
    );
    const topFloatMatch = topSampleFood
      ? SC.smartMatch.getBestScoreForDonation(
          topSampleFood,
          state.needs,
          state.ui.smartMatchWeights
        )
      : null;

    return `
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="container hero-grid">
          <div>
            <span class="hero-pill">${ICONS.sparkles} SmartMatch Community Network · Live Demo</span>
            <h1 class="hero-title">
              Good food &amp; books belong in <em>caring hands</em>, never wasted.
            </h1>
            <p class="hero-lead">
              Share &amp; Care connects local restaurants donating fresh surplus meals and students passing on unused textbooks and stationery with orphanages in real time — matched intelligently by need, distance, and urgency.
            </p>
            <div class="hero-cta-row">
              <a href="#/register?role=donor&preset=restaurant" class="btn btn-terra btn-lg">
                ${ICONS.utensils} Open as a Donor
              </a>
              <a href="#/register?role=recipient&preset=30meals" class="btn btn-primary btn-lg">
                ${ICONS.home} Open as a Recipient
              </a>
              <a href="#/smartmatch" class="btn btn-outline btn-lg">
                ${ICONS.sparkles} Show SmartMatch
              </a>
            </div>
            <div class="hero-stats-inline">
              <div>
                <div class="hero-stat-num tabular">${SC.utils.formatNumber(impact.meals)}</div>
                <div class="hero-stat-label">Surplus meals rescued</div>
              </div>
              <div>
                <div class="hero-stat-num tabular">${SC.utils.formatNumber(impact.eduTotal)}</div>
                <div class="hero-stat-label">Books &amp; kits shared</div>
              </div>
              <div>
                <div class="hero-stat-num tabular">${impact.co2Kg} kg</div>
                <div class="hero-stat-label">CO₂e avoided</div>
              </div>
              <div>
                <div class="hero-stat-num tabular">${impact.recipientsServed}</div>
                <div class="hero-stat-label">Homes served</div>
              </div>
            </div>
          </div>

          <div class="hero-visual">
            <div class="hero-image-frame">
              <img src="assets/hero-sharing.jpg" alt="Fresh wholesome meals packed alongside neatly tied textbooks and notebooks ready for donation" />
            </div>
            <div class="hero-float-card">
              <div class="hero-float-title">${ICONS.sparkles} SmartMatch Recommendation</div>
              ${
                topFloatMatch
                  ? `
                <div class="hero-float-main">${topFloatMatch.score}% fit · ${escapeHtml(topFloatMatch.need.recipientName)}</div>
                <div class="hero-float-sub">${topFloatMatch.distanceKm.toFixed(1)} km away · Covers ${topFloatMatch.coveragePct}% of ${topFloatMatch.remainingNeed} ${escapeHtml(topFloatMatch.need.unit)} needed</div>
              `
                  : `
                <div class="hero-float-main">Ready to match surplus</div>
                <div class="hero-float-sub">Post a meal or book donation to see instant rankings</div>
              `
              }
            </div>
          </div>
        </div>
      </section>

      <!-- Dual-Role Entry -->
      <section class="section-tight">
        <div class="container grid-2">
          <div class="role-entry-card donor-accent">
            <div class="role-entry-icon terra">${ICONS.utensils}</div>
            <h3>Share Surplus as a Donor</h3>
            <p>
              Restaurants, cafés, and bakeries post excess cooked meals with safe collection deadlines. Students and alumni donate clean textbooks, notebooks, and stationery kits in under a minute.
            </p>
            <div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-top:0.35rem;">
              <a href="#/register?role=donor&preset=restaurant" class="btn btn-terra btn-sm">Register Restaurant</a>
              <a href="#/register?role=donor&type=student" class="btn btn-outline btn-sm">Register as Student</a>
              <a href="#/post?type=donation&preset=40meals" class="btn btn-ghost btn-sm">Post 40 Meals →</a>
            </div>
          </div>
          <div class="role-entry-card recipient-accent">
            <div class="role-entry-icon sage">${ICONS.home}</div>
            <h3>Receive Support as an Orphanage</h3>
            <p>
              Orphanages and learning shelters list urgent meal or study-supply needs, receive SmartMatch recommendations, accept suitable donations, confirm pickups, and track every handover.
            </p>
            <div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-top:0.35rem;">
              <a href="#/register?role=recipient&preset=30meals" class="btn btn-primary btn-sm">Register Organisation</a>
              <a href="#/post?type=need&preset=30meals" class="btn btn-outline btn-sm">Post 30-Meal Need</a>
              <a href="#/tracking" class="btn btn-ghost btn-sm">Live Tracking →</a>
            </div>
          </div>
        </div>
      </section>

      <!-- Interactive End-to-End Flow Roadmap -->
      <section class="section-tight">
        <div class="container">
          <div class="journey-card">
            <div class="section-head" style="margin-bottom:0.4rem;">
              <div>
                <div class="eyebrow">Live Interactive Walkthrough · ${doneCount}/6 completed</div>
                <h2 class="section-title" style="font-size:1.55rem;">Try the complete Share &amp; Care journey</h2>
              </div>
              <a href="#/impact" class="btn btn-outline btn-sm">Jump to Impact Dashboard ${ICONS.arrowRight}</a>
            </div>
            <div class="journey-grid">
              ${checklist
                .map(
                  (s) => `
                <a href="${escapeHtml(s.href)}" class="journey-step ${s.done ? 'done' : ''}">
                  <div class="journey-step-head">
                    <span class="journey-num">${s.done ? '✓' : s.num}</span>
                    <span style="font-size:0.78rem;color:var(--ink-muted);">→</span>
                  </div>
                  <strong>${escapeHtml(s.title)}</strong>
                  <span>${escapeHtml(s.sub)}</span>
                </a>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- Two Pillars / Categories -->
      <section class="section">
        <div class="container">
          <div class="section-head">
            <div>
              <div class="eyebrow">Two Ways to Give</div>
              <h2 class="section-title">Nourishing bodies &amp; nurturing minds</h2>
            </div>
          </div>
          <div class="grid-2">
            <div class="category-card">
              <img src="assets/category-food.jpg" alt="Healthy cooked vegetarian surplus meals packed in eco-friendly trays" />
              <div class="category-card-body">
                ${SC.components.categoryBadge('food')}
                <h3>Excess Restaurant Meals</h3>
                <p style="font-size:0.9rem;color:var(--ink-secondary);">
                  Hot trays, lunchboxes, and same-day bakery goods rescued before collection deadlines and routed to the nearest hungry kitchen.
                </p>
                <div style="margin-top:0.25rem;">
                  <a href="#/explore?category=food" class="btn btn-outline btn-sm">Browse Food Listings ${ICONS.arrowRight}</a>
                </div>
              </div>
            </div>
            <div class="category-card">
              <img src="assets/category-books.jpg" alt="Tied stack of textbooks, notebooks, wooden pencils and canvas tote bag" />
              <div class="category-card-body">
                <div style="display:flex;gap:0.4rem;">
                  ${SC.components.categoryBadge('books')}
                  ${SC.components.categoryBadge('stationery')}
                </div>
                <h3>Student Books &amp; Stationery</h3>
                <p style="font-size:0.9rem;color:var(--ink-secondary);">
                  NCERT textbooks, storybooks, ruled notebooks, geometry boxes, and art kits donated by college and school students.
                </p>
                <div style="margin-top:0.25rem;">
                  <a href="#/explore?category=books" class="btn btn-outline btn-sm">Browse Study Supplies ${ICONS.arrowRight}</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Featured Available Donations -->
      <section class="section" style="padding-top:0.5rem;">
        <div class="container">
          <div class="section-head">
            <div>
              <div class="eyebrow">Active Now</div>
              <h2 class="section-title">Latest available donations</h2>
              <p class="section-sub">Real-time listings posted by verified restaurants and student donors across the city.</p>
            </div>
            <a href="#/explore" class="btn btn-outline btn-sm">Explore all listings ${ICONS.arrowRight}</a>
          </div>
          <div class="grid-3">
            ${availableDonations.map((d) => SC.components.renderDonationCard(d)).join('')}
          </div>
        </div>
      </section>

      <!-- Open Orphanage Needs -->
      <section class="section" style="padding-top:0.5rem;">
        <div class="container">
          <div class="section-head">
            <div>
              <div class="eyebrow">Orphanage Requests</div>
              <h2 class="section-title">Current community needs</h2>
              <p class="section-sub">Open requests from registered homes — ranked dynamically inside SmartMatch.</p>
            </div>
            <a href="#/explore?tab=needs" class="btn btn-outline btn-sm">View all requests ${ICONS.arrowRight}</a>
          </div>
          <div class="grid-3">
            ${urgentNeeds.map((n) => SC.components.renderNeedCard(n)).join('')}
          </div>
        </div>
      </section>
    `;
  }

  SC.views = SC.views || {};
  SC.views.home = { render };
})(window.ShareCare);

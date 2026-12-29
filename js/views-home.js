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
            <span class="hero-pill">${ICONS.sparkles} ShareHope · Happy Connections</span>
            <h1 class="hero-title">
              Food, books &amp; clothes belong in <em>happy hands</em>, never wasted.
            </h1>
            <p class="hero-lead">
              <strong>ShareHope</strong> creates Happy Connections between restaurants donating excess meals, students sharing unused books and stationery, and families donating clean unused clothing to verified orphanages — powered by SmartMatch.
            </p>
            <div class="hero-cta-row">
              <a href="#/register?role=donor&preset=restaurant" class="btn btn-yellow btn-lg">
                ${ICONS.utensils} Open as a Donor
              </a>
              <a href="#/register?role=recipient&preset=30meals" class="btn btn-primary btn-lg">
                ${ICONS.home} Open as a Recipient
              </a>
              <a href="#/verify" class="btn btn-blue btn-lg">
                ${ICONS.badgeCheck} Registration &amp; Verify
              </a>
            </div>
            <div class="hero-stats-inline">
              <div>
                <div class="hero-stat-num tabular">${SC.utils.formatNumber(impact.meals)}</div>
                <div class="hero-stat-label">Meals rescued</div>
              </div>
              <div>
                <div class="hero-stat-num tabular">${SC.utils.formatNumber(impact.eduTotal)}</div>
                <div class="hero-stat-label">Books &amp; kits</div>
              </div>
              <div>
                <div class="hero-stat-num tabular">${SC.utils.formatNumber(impact.clothing)}</div>
                <div class="hero-stat-label">Clothing items</div>
              </div>
              <div>
                <div class="hero-stat-num tabular">${impact.verifiedCount}</div>
                <div class="hero-stat-label">Verified members</div>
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
              Restaurants post excess cooked meals with safe deadlines; students donate textbooks and stationery; families pass on clean unused clothing &amp; winter wear — all backed by verified profiles.
            </p>
            <div style="display:flex;gap:0.55rem;flex-wrap:wrap;margin-top:0.35rem;">
              <a href="#/register?role=donor&preset=restaurant" class="btn btn-yellow btn-sm">Register Restaurant</a>
              <a href="#/post?type=donation&category=clothing" class="btn btn-blue btn-sm">Donate Clothing</a>
              <a href="#/post?type=donation&preset=40meals" class="btn btn-outline btn-sm">Post 40 Meals →</a>
            </div>
          </div>
          <div class="role-entry-card recipient-accent">
            <div class="role-entry-icon sage">${ICONS.home}</div>
            <h3>Receive Support as an Orphanage</h3>
            <p>
              Orphanages and learning shelters register with NGO verification, list meal, clothing, or book needs, receive SmartMatch recommendations, confirm pickups, and update live impact.
            </p>
            <div style="display:flex;gap:0.55rem;flex-wrap:wrap;margin-top:0.35rem;">
              <a href="#/register?role=recipient&preset=30meals" class="btn btn-primary btn-sm">Register &amp; Verify</a>
              <a href="#/verify" class="btn btn-outline btn-sm">Verification Queue</a>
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
                <h2 class="section-title" style="font-size:1.55rem;">Try the complete ShareHope journey</h2>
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

      <!-- Three Pillars / Categories -->
      <section class="section">
        <div class="container">
          <div class="section-head">
            <div>
              <div class="eyebrow">Three Ways to Give</div>
              <h2 class="section-title">Nourishment, learning &amp; warmth</h2>
            </div>
          </div>
          <div class="category-grid-3">
            <div class="category-card-v">
              <img src="assets/category-food.jpg" alt="Healthy cooked vegetarian surplus meals packed in eco-friendly trays" />
              <div class="category-card-body">
                ${SC.components.categoryBadge('food')}
                <h3>Excess Restaurant Meals</h3>
                <p style="font-size:0.89rem;color:var(--ink-secondary);">
                  Hot trays, lunchboxes, and same-day bakery goods rescued before collection deadlines and routed to nearby kitchens.
                </p>
                <div style="margin-top:auto;padding-top:0.35rem;">
                  <a href="#/explore?category=food" class="btn btn-outline btn-sm">Browse Food ${ICONS.arrowRight}</a>
                </div>
              </div>
            </div>
            <div class="category-card-v">
              <img src="assets/category-books.jpg" alt="Tied stack of textbooks, notebooks, wooden pencils and canvas tote bag" />
              <div class="category-card-body">
                <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                  ${SC.components.categoryBadge('books')}
                  ${SC.components.categoryBadge('stationery')}
                </div>
                <h3>Student Books &amp; Stationery</h3>
                <p style="font-size:0.89rem;color:var(--ink-secondary);">
                  NCERT textbooks, storybooks, ruled notebooks, geometry boxes, and art kits donated by students and alumni.
                </p>
                <div style="margin-top:auto;padding-top:0.35rem;">
                  <a href="#/explore?category=books" class="btn btn-outline btn-sm">Browse Study Supplies ${ICONS.arrowRight}</a>
                </div>
              </div>
            </div>
            <div class="category-card-v">
              <img src="assets/category-clothing.svg" alt="Neatly folded unused yellow sweater, green cardigan, cream shirt and blue denim clothing for donation" />
              <div class="category-card-body">
                ${SC.components.categoryBadge('clothing')}
                <h3>Unused Clothing &amp; Warm Wear</h3>
                <p style="font-size:0.89rem;color:var(--ink-secondary);">
                  Clean cotton shirts, kids' casual wear, winter hoodies, shawls, and socks sorted by age group for children's homes.
                </p>
                <div style="margin-top:auto;padding-top:0.35rem;">
                  <a href="#/explore?category=clothing" class="btn btn-yellow btn-sm">Browse Clothing ${ICONS.arrowRight}</a>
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

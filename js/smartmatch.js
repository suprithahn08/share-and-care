/* =========================================================
   Share & Care — SmartMatch Recommendation Engine
   Weighted deterministic scoring: Need Fit, Distance, Urgency
   ========================================================= */

window.ShareCare = window.ShareCare || {};

(function (SC) {
  'use strict';

  /**
   * Computes a transparent SmartMatch score (0–100) between a donation and a need.
   * Weights auto-normalize so sliders can be dragged to any value cleanly.
   */
  function scorePair(donation, need, weights) {
    const rawW = weights || { need: 40, distance: 30, urgency: 30 };
    const totalW = Math.max(1, (rawW.need || 0) + (rawW.distance || 0) + (rawW.urgency || 0));
    const wNeed = (rawW.need || 0) / totalW;
    const wDist = (rawW.distance || 0) / totalW;
    const wUrg = (rawW.urgency || 0) / totalW;

    const categoryMatch = donation.category === need.category;
    const distanceKm = SC.utils.haversineKm(
      donation.lat,
      donation.lng,
      need.lat,
      need.lng
    );
    const estMins = SC.utils.estimateMinutes(distanceKm);
    const remainingNeed = Math.max(1, need.quantity - (need.fulfilled || 0));
    const donationQty = Math.max(1, Number(donation.quantity) || 1);

    if (!categoryMatch) {
      return {
        need,
        eligible: false,
        score: 0,
        distanceKm,
        estMins,
        remainingNeed,
        allocatedQty: 0,
        surplusRemaining: donationQty,
        coveragePct: 0,
        breakdown: { needFit: 0, distanceScore: 0, urgencyScore: 0 },
        rationale: `Skipped: donation is ${SC.utils.categoryLabel(
          donation.category
        )}, while this organisation currently needs ${SC.utils.categoryLabel(
          need.category
        )}.`,
      };
    }

    // 1. NEED FIT (0–100)
    // High reward when donation covers 100% of need without excessive surplus waste
    let needFit = 0;
    const coverageRatio = Math.min(1, donationQty / remainingNeed);
    const allocatedQty = Math.min(donationQty, remainingNeed);
    const surplusRemaining = Math.max(0, donationQty - allocatedQty);
    const coveragePct = Math.round(coverageRatio * 100);

    if (donationQty >= remainingNeed) {
      // Covers full need! Gentle decay only if massive mismatch (e.g., 40 for 30 = 96/100!)
      const excessRatio = (donationQty - remainingNeed) / donationQty;
      needFit = Math.round(SC.utils.clamp(100 - excessRatio * 18, 76, 100));
    } else {
      // Partial fulfillment — still valuable, proportional score
      needFit = Math.round(SC.utils.clamp(45 + coverageRatio * 48, 45, 92));
    }

    // Dietary/tag affinity bonus
    const dTags = (donation.dietary || []).join(' ').toLowerCase();
    const nNotes = (need.notes || '').toLowerCase();
    if (dTags.includes('vegetarian') && nNotes.includes('vegetarian')) {
      needFit = Math.min(100, needFit + 4);
    }

    // 2. DISTANCE / PROXIMITY (0–100)
    // Smooth curve rewarding close pickups (critical for food safety & low emissions)
    let distanceScore = 0;
    if (distanceKm <= 1.0) distanceScore = 100;
    else if (distanceKm <= 3.0) distanceScore = Math.round(98 - (distanceKm - 1.0) * 6);
    else if (distanceKm <= 8.0) distanceScore = Math.round(86 - (distanceKm - 3.0) * 5.2);
    else if (distanceKm <= 16.0) distanceScore = Math.round(60 - (distanceKm - 8.0) * 3.8);
    else distanceScore = Math.round(SC.utils.clamp(30 - (distanceKm - 16.0) * 1.2, 12, 30));

    // 3. URGENCY & DEADLINE ALIGNMENT (0–100)
    const needUrgencyBase =
      need.urgency === 'critical' ? 98 : need.urgency === 'high' ? 84 : 58;
    const donHours = SC.utils.hoursUntil(donation.deadline);
    const needHours = SC.utils.hoursUntil(need.neededBy);

    // Reward food donations expiring soon paired with high/critical urgent needs
    let urgencyBoost = 0;
    if (donation.category === 'food') {
      if (donHours <= 6 && (need.urgency === 'critical' || need.urgency === 'high')) {
        urgencyBoost = 10;
      } else if (donHours <= 6 && need.urgency === 'standard') {
        urgencyBoost = -8;
      }
      // Bonus if pickup can comfortably beat both deadlines
      if (needHours > 0 && donHours > 0 && donHours <= needHours + 2) {
        urgencyBoost += 4;
      }
    } else {
      if (need.urgency === 'high' || need.urgency === 'critical') {
        urgencyBoost = 6;
      }
    }
    const urgencyScore = Math.round(
      SC.utils.clamp(needUrgencyBase + urgencyBoost, 32, 100)
    );

    const score = Math.round(
      needFit * wNeed + distanceScore * wDist + urgencyScore * wUrg
    );

    // Human-readable explanation
    const surplusClause =
      surplusRemaining > 0
        ? ` Leaves ${surplusRemaining} ${SC.utils.unitLabel(
            donation.category,
            surplusRemaining
          )} to re-list or include as extra servings.`
        : '';
    const rationale = `${score}% SmartMatch: Covers ${coveragePct}% of ${
      need.recipientName
    }’s ${remainingNeed}-${SC.utils.unitLabel(donation.category, remainingNeed)} need, just ${distanceKm.toFixed(
      1
    )} km away (~${estMins} min transit), with ${SC.utils.urgencyLabel(
      need.urgency
    )} urgency${
      donation.category === 'food'
        ? ` aligning with the ${SC.utils.formatCountdown(donation.deadline)} deadline.`
        : '.'
    }${surplusClause}`;

    return {
      need,
      eligible: true,
      score,
      distanceKm,
      estMins,
      remainingNeed,
      allocatedQty,
      surplusRemaining,
      coveragePct,
      breakdown: { needFit, distanceScore, urgencyScore },
      rationale,
    };
  }

  function rankRecipientsForDonation(donation, needs, weights) {
    if (!donation) return [];
    const activeNeeds = (needs || []).filter(
      (n) => n.status === 'open' && n.quantity - (n.fulfilled || 0) > 0
    );
    return activeNeeds
      .map((need) => scorePair(donation, need, weights))
      .sort((a, b) => {
        if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
        return b.score - a.score;
      });
  }

  function getBestScoreForDonation(donation, needs, weights) {
    const ranked = rankRecipientsForDonation(donation, needs, weights);
    const top = ranked.find((r) => r.eligible);
    return top || null;
  }

  SC.smartMatch = {
    scorePair,
    rankRecipientsForDonation,
    getBestScoreForDonation,
  };
})(window.ShareCare);

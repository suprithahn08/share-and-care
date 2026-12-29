/* =========================================================
   Share & Care — Reactive LocalStorage Store
   Includes cross-tab sync, workflow actions & demo milestones
   ========================================================= */

window.ShareCare = window.ShareCare || {};

(function (SC) {
  'use strict';

  const STORAGE_KEY = 'shareHope_state_v2';
  const listeners = new Set();
  let state = load();

  function load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = SC.data.createInitialState();
        saveRaw(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 2 || !Array.isArray(parsed.accounts)) {
        const fresh = SC.data.createInitialState();
        saveRaw(fresh);
        return fresh;
      }
      return parsed;
    } catch (e) {
      return SC.data.createInitialState();
    }
  }

  function saveRaw(next) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {
      // Storage unavailable (private mode / quota) — continue in memory
    }
  }

  function emit(reason) {
    listeners.forEach((fn) => {
      try {
        fn(state, reason);
      } catch (err) {
        console.error(err);
      }
    });
  }

  function commit(reason) {
    saveRaw(state);
    emit(reason);
  }

  // Keep multiple tabs (e.g., Donor tab + Recipient tab) synced live!
  window.addEventListener('storage', (ev) => {
    if (ev.key === STORAGE_KEY && ev.newValue) {
      try {
        state = JSON.parse(ev.newValue);
        emit('external_sync');
      } catch (e) {
        // ignore malformed
      }
    }
  });

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getState() {
    return state;
  }

  function getActiveAccount() {
    return (
      state.accounts.find((a) => a.id === state.activeAccountId) ||
      state.accounts[0]
    );
  }

  function switchAccount(accountId) {
    const target = state.accounts.find((a) => a.id === accountId);
    if (!target) return null;
    state.activeAccountId = target.id;
    commit('account_switched');
    return target;
  }

  function registerAccount(payload) {
    const nb = SC.data.getNeighborhood(payload.neighborhood);
    const id = SC.utils.uid(payload.role === 'recipient' ? 'rec' : 'donor');
    const isVerifiedNow = Boolean(payload.autoVerify);
    const docType =
      payload.docType ||
      (payload.role === 'recipient'
        ? 'NGO Darpan / 80G Reg.'
        : payload.donorType === 'student'
        ? 'College / Student ID'
        : payload.donorType === 'community'
        ? 'Government ID (Masked)'
        : 'FSSAI Food Safety License');
    const docNumber = (payload.docNumber || payload.license || payload.school || 'SUBMITTED-DOC').trim();

    const account = {
      id,
      registrationId: SC.utils.generateRegId(payload.role),
      role: payload.role,
      donorType: payload.role === 'donor' ? payload.donorType || 'restaurant' : undefined,
      name: payload.name.trim(),
      contactName: payload.contactName.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      neighborhood: nb.name,
      address: (payload.address || nb.name + ', Bengaluru').trim(),
      lat: nb.lat,
      lng: nb.lng,
      license: payload.license ? payload.license.trim() : '',
      school: payload.school ? payload.school.trim() : '',
      childrenCount: payload.childrenCount ? Number(payload.childrenCount) : undefined,
      dietaryPreference: payload.dietaryPreference || 'Vegetarian preferred',
      docType,
      docNumber,
      verificationStatus: isVerifiedNow ? 'verified' : 'pending',
      verified: isVerifiedNow,
      verifiedAt: isVerifiedNow ? new Date().toISOString() : null,
      verifiedBy: isVerifiedNow ? 'ShareHope Demo Fast-Check' : null,
      isSample: false,
      createdAt: new Date().toISOString(),
    };

    state.accounts.unshift(account);
    state.activeAccountId = account.id;

    if (account.role === 'donor') {
      state.demoFlags.donorRegistered = true;
    } else {
      state.demoFlags.recipientRegistered = true;
    }

    let createdNeed = null;
    if (account.role === 'recipient' && payload.createNeedNow && Number(payload.needQuantity) > 0) {
      createdNeed = addNeedInternal({
        recipientId: account.id,
        recipientName: account.name,
        title:
          payload.needTitle && payload.needTitle.trim()
            ? payload.needTitle.trim()
            : `${payload.needQuantity} Wholesome ${SC.utils.unitLabel(payload.needCategory || 'food', payload.needQuantity)} for ${account.name}`,
        category: payload.needCategory || 'food',
        quantity: Number(payload.needQuantity),
        urgency: payload.needUrgency || 'high',
        neededBy: payload.needDeadline
          ? new Date(payload.needDeadline).toISOString()
          : new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
        neighborhood: account.neighborhood,
        lat: account.lat,
        lng: account.lng,
        notes: payload.needNotes || account.dietaryPreference || 'Freshly prepared meals appreciated.',
      });
    }

    commit('account_registered');
    return { account, createdNeed };
  }

  function setAccountVerification(accountId, status) {
    const target = state.accounts.find((a) => a.id === accountId);
    if (!target) return null;
    target.verificationStatus = status;
    target.verified = status === 'verified';
    target.verifiedAt = status === 'verified' ? new Date().toISOString() : null;
    target.verifiedBy = status === 'verified' ? 'ShareHope Trust Team' : null;
    commit('account_verification_' + status);
    return target;
  }

  function addDonation(payload) {
    const active = getActiveAccount();
    const donor =
      payload.donorId
        ? state.accounts.find((a) => a.id === payload.donorId) || active
        : active.role === 'donor'
        ? active
        : state.accounts.find((a) => a.role === 'donor') || active;
    const nb = SC.data.getNeighborhood(payload.neighborhood || donor.neighborhood);
    const category = payload.category || 'food';
    const quantity = Math.max(1, Number(payload.quantity) || 1);

    const imagePath =
      category === 'food'
        ? 'assets/category-food.jpg'
        : category === 'clothing'
        ? 'assets/category-clothing.svg'
        : 'assets/category-books.jpg';

    const donation = {
      id: SC.utils.uid('don'),
      donorId: donor.id,
      donorName: payload.donorName ? payload.donorName.trim() : donor.name,
      donorType:
        donor.donorType ||
        (category === 'food' ? 'restaurant' : category === 'clothing' ? 'community' : 'student'),
      title: payload.title.trim(),
      category,
      quantity,
      unit: SC.utils.unitLabel(category, quantity),
      description: payload.description.trim(),
      dietary: Array.isArray(payload.tags)
        ? payload.tags
        : String(payload.tags || '')
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
      condition:
        payload.condition ||
        (category === 'food'
          ? 'Freshly prepared'
          : category === 'clothing'
          ? 'Unused / Clean'
          : 'Good condition'),
      neighborhood: nb.name,
      address: (payload.address || donor.address || nb.name).trim(),
      lat: nb.lat,
      lng: nb.lng,
      deadline: payload.deadline
        ? new Date(payload.deadline).toISOString()
        : new Date(Date.now() + (category === 'food' ? 4 : 120) * 60 * 60 * 1000).toISOString(),
      status: 'available',
      image: imagePath,
      createdAt: new Date().toISOString(),
      isUserCreated: true,
    };

    state.donations.unshift(donation);
    state.ui.selectedDonationId = donation.id;

    if (category === 'food' && quantity >= 30) {
      state.demoFlags.posted40Meals = true;
    }

    commit('donation_added');
    return donation;
  }

  function addNeedInternal(payload) {
    const nb = SC.data.getNeighborhood(payload.neighborhood);
    const category = payload.category || 'food';
    const quantity = Math.max(1, Number(payload.quantity) || 1);
    const need = {
      id: SC.utils.uid('need'),
      recipientId: payload.recipientId,
      recipientName: payload.recipientName,
      title: payload.title.trim(),
      category,
      quantity,
      fulfilled: 0,
      unit: SC.utils.unitLabel(category, quantity),
      urgency: payload.urgency || 'high',
      neededBy: payload.neededBy,
      neighborhood: nb.name,
      lat: payload.lat ?? nb.lat,
      lng: payload.lng ?? nb.lng,
      notes: (payload.notes || '').trim(),
      status: 'open',
      createdAt: new Date().toISOString(),
      isUserCreated: true,
    };
    state.needs.unshift(need);
    if (category === 'food' && quantity >= 20) {
      state.demoFlags.needed30Meals = true;
    }
    return need;
  }

  function addNeed(payload) {
    const active = getActiveAccount();
    const rec =
      active.role === 'recipient'
        ? active
        : state.accounts.find((a) => a.role === 'recipient') || active;
    const need = addNeedInternal({
      recipientId: rec.id,
      recipientName: payload.recipientName || rec.name,
      title: payload.title,
      category: payload.category,
      quantity: payload.quantity,
      urgency: payload.urgency,
      neededBy: payload.deadline
        ? new Date(payload.deadline).toISOString()
        : new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
      neighborhood: payload.neighborhood || rec.neighborhood,
      notes: payload.notes,
    });
    commit('need_added');
    return need;
  }

  function createMatch({ donationId, needId, recipientId, allocateQty, score, distanceKm, splitSurplus, initiatedBy, initialStatus, note }) {
    const donation = state.donations.find((d) => d.id === donationId);
    if (!donation || donation.status !== 'available') return null;

    const need = needId ? state.needs.find((n) => n.id === needId) : null;
    const recipient = state.accounts.find(
      (a) => a.id === (recipientId || (need && need.recipientId))
    );
    if (!recipient) return null;

    const qty = Math.min(donation.quantity, Math.max(1, Number(allocateQty) || donation.quantity));
    const surplus = Math.max(0, donation.quantity - qty);
    const now = new Date().toISOString();
    const status = initialStatus === 'accepted' ? 'accepted' : 'matched';
    const dist =
      typeof distanceKm === 'number'
        ? distanceKm
        : SC.utils.haversineKm(donation.lat, donation.lng, recipient.lat, recipient.lng);

    const match = {
      id: SC.utils.uid('match'),
      donationId: donation.id,
      needId: need ? need.id : null,
      donorId: donation.donorId,
      donorName: donation.donorName,
      recipientId: recipient.id,
      recipientName: recipient.name,
      category: donation.category,
      title: donation.title,
      quantityAllocated: qty,
      surplusRemaining: surplus,
      unit: SC.utils.unitLabel(donation.category, qty),
      score: score || 90,
      distanceKm: dist,
      status,
      pickupContact: recipient.contactName || '',
      pickupVehicle: '',
      pickupEta: '',
      handoverNote: note || '',
      createdAt: now,
      updatedAt: now,
      isRecentImpact: false,
      timeline: [
        {
          status: 'matched',
          label:
            initiatedBy === 'recipient'
              ? `Request submitted for ${qty} ${SC.utils.unitLabel(donation.category, qty)}${note ? ` — "${note}"` : ''}`
              : `SmartMatch proposal sent (${score || 90}% match) for ${qty} ${SC.utils.unitLabel(donation.category, qty)}`,
          actor: initiatedBy === 'recipient' ? recipient.name : donation.donorName,
          at: now,
        },
      ],
    };

    if (status === 'accepted') {
      match.timeline.push({
        status: 'accepted',
        label: `Accepted by ${recipient.name}`,
        actor: recipient.name,
        at: now,
      });
      state.demoFlags.matchAccepted = true;
    }

    // Update donation status (and split surplus if chosen!)
    donation.status = status;
    donation.allocatedQuantity = qty;
    if (surplus > 0 && splitSurplus) {
      const leftover = {
        ...donation,
        id: SC.utils.uid('don'),
        title: `${donation.title} (Remaining Surplus)`,
        quantity: surplus,
        unit: SC.utils.unitLabel(donation.category, surplus),
        allocatedQuantity: undefined,
        status: 'available',
        createdAt: now,
        parentDonationId: donation.id,
      };
      state.donations.splice(state.donations.indexOf(donation) + 1, 0, leftover);
    }

    if (need) {
      need.fulfilled = Math.min(need.quantity, (need.fulfilled || 0) + qty);
      if (need.fulfilled >= need.quantity) {
        need.status = 'matched';
      }
    }

    state.matches.unshift(match);
    state.ui.highlightMatchId = match.id;
    commit('match_created');
    return match;
  }

  function transitionMatchStatus(matchId, nextStatus, details) {
    const match = state.matches.find((m) => m.id === matchId);
    if (!match) return null;
    const donation = state.donations.find((d) => d.id === match.donationId);
    const need = match.needId ? state.needs.find((n) => n.id === match.needId) : null;
    const now = new Date().toISOString();
    const actor = (details && details.actor) || getActiveAccount().name;

    match.status = nextStatus;
    match.updatedAt = now;
    if (donation) donation.status = nextStatus;

    if (nextStatus === 'accepted') {
      const note = details && details.note ? ` — "${details.note}"` : '';
      match.timeline.push({
        status: 'accepted',
        label: `Donation accepted (${match.quantityAllocated} ${match.unit})${note}`,
        actor: match.recipientName,
        at: now,
      });
      state.demoFlags.matchAccepted = true;
    } else if (nextStatus === 'pickup_confirmed') {
      match.pickupContact = (details && details.pickupContact) || match.pickupContact || actor;
      match.pickupVehicle = (details && details.pickupVehicle) || 'Insulated van / Two-wheeler';
      match.pickupEta = (details && details.pickupEta) || 'Within 45 mins';
      match.timeline.push({
        status: 'pickup_confirmed',
        label: `Pickup confirmed by ${match.pickupContact} (${match.pickupVehicle}, ETA: ${match.pickupEta})`,
        actor: match.pickupContact,
        at: now,
      });
      state.demoFlags.pickupConfirmed = true;
    } else if (nextStatus === 'collected') {
      const actualQty =
        details && details.actualQuantity ? Math.max(1, Number(details.actualQuantity)) : match.quantityAllocated;
      match.quantityAllocated = actualQty;
      match.unit = SC.utils.unitLabel(match.category, actualQty);
      match.handoverNote = (details && details.handoverNote) || 'Verified quality & handed over safely.';
      match.collectedAt = now;
      match.isRecentImpact = true;
      match.timeline.push({
        status: 'collected',
        label: `Collected & verified: ${actualQty} ${match.unit}. ${match.handoverNote}`,
        actor: match.recipientName,
        at: now,
      });
      if (need) need.status = 'fulfilled';

      const co2 =
        match.category === 'food'
          ? actualQty * SC.data.IMPACT_FACTORS.foodCo2PerMealKg
          : match.category === 'books'
          ? actualQty * SC.data.IMPACT_FACTORS.bookCo2PerUnitKg
          : match.category === 'clothing'
          ? actualQty * SC.data.IMPACT_FACTORS.clothingCo2PerItemKg
          : actualQty * SC.data.IMPACT_FACTORS.stationeryCo2PerKitKg;

      state.lastImpactEvent = {
        matchId: match.id,
        title: match.title,
        donorName: match.donorName,
        recipientName: match.recipientName,
        category: match.category,
        quantity: actualQty,
        unit: match.unit,
        co2Kg: Math.round(co2 * 10) / 10,
        at: now,
      };
      state.demoFlags.collected = true;
    }

    state.ui.highlightMatchId = match.id;
    commit('match_status_' + nextStatus);
    return match;
  }

  function setSelectedDonation(donationId) {
    state.ui.selectedDonationId = donationId;
    commit('ui_selected_donation');
  }

  function setSmartMatchWeights(weights) {
    state.ui.smartMatchWeights = { ...weights };
    commit('ui_weights');
  }

  function setDemoFlag(key, value) {
    state.demoFlags[key] = Boolean(value);
    commit('demo_flag');
  }

  function setDemoDockOpen(open) {
    state.ui.demoDockOpen = Boolean(open);
    commit('ui_dock');
  }

  function computeImpactMetrics() {
    const collected = state.matches.filter((m) => m.status === 'collected');
    let meals = 0;
    let books = 0;
    let stationery = 0;
    let clothing = 0;
    let co2Kg = 0;
    let estValueInr = 0;
    const recipientTotals = {};
    const donorSet = new Set();
    const recipientSet = new Set();

    collected.forEach((m) => {
      const q = Number(m.quantityAllocated) || 0;
      donorSet.add(m.donorId || m.donorName);
      recipientSet.add(m.recipientId || m.recipientName);
      recipientTotals[m.recipientName] = (recipientTotals[m.recipientName] || 0) + q;

      if (m.category === 'food') {
        meals += q;
        co2Kg += q * SC.data.IMPACT_FACTORS.foodCo2PerMealKg;
        estValueInr += q * SC.data.IMPACT_FACTORS.foodValuePerMealInr;
      } else if (m.category === 'books') {
        books += q;
        co2Kg += q * SC.data.IMPACT_FACTORS.bookCo2PerUnitKg;
        estValueInr += q * SC.data.IMPACT_FACTORS.bookValuePerUnitInr;
      } else if (m.category === 'clothing') {
        clothing += q;
        co2Kg += q * SC.data.IMPACT_FACTORS.clothingCo2PerItemKg;
        estValueInr += q * SC.data.IMPACT_FACTORS.clothingValuePerItemInr;
      } else {
        stationery += q;
        co2Kg += q * SC.data.IMPACT_FACTORS.stationeryCo2PerKitKg;
        estValueInr += q * SC.data.IMPACT_FACTORS.stationeryValuePerKitInr;
      }
    });

    const eduTotal = books + stationery;
    const deltaMeals = Math.max(0, meals - (state.baselineMeals || 0));
    const deltaEdu = Math.max(0, eduTotal - (state.baselineEdu || 0));
    const deltaClothing = Math.max(0, clothing - (state.baselineClothing || 0));

    const currentMonthLabel = new Date().toLocaleString('en-US', { month: 'short' });
    const monthlySeries = state.historicalMonths.concat([
      {
        label: currentMonthLabel + ' (Live)',
        meals,
        education: eduTotal,
        clothing,
        isCurrent: true,
      },
    ]);

    const topRecipients = Object.entries(recipientTotals)
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);

    const verifiedCount = state.accounts.filter((a) => a.verificationStatus === 'verified').length;
    const pendingVerifyCount = state.accounts.filter((a) => a.verificationStatus === 'pending').length;

    return {
      meals,
      books,
      stationery,
      clothing,
      eduTotal,
      co2Kg: Math.round(co2Kg * 10) / 10,
      estValueInr,
      completedCount: collected.length,
      donorsActive: donorSet.size,
      recipientsServed: recipientSet.size,
      verifiedCount,
      pendingVerifyCount,
      avgPickupMins: collected.length ? Math.max(18, 34 - collected.length) : 0,
      deltaMeals,
      deltaEdu,
      deltaClothing,
      monthlySeries,
      topRecipients,
      collectedMatches: collected.slice().sort((a, b) => new Date(b.collectedAt || b.updatedAt) - new Date(a.collectedAt || a.updatedAt)),
    };
  }

  function resetAll() {
    state = SC.data.createInitialState();
    commit('reset');
  }

  SC.store = {
    subscribe,
    getState,
    getActiveAccount,
    switchAccount,
    registerAccount,
    setAccountVerification,
    addDonation,
    addNeed,
    createMatch,
    transitionMatchStatus,
    setSelectedDonation,
    setSmartMatchWeights,
    setDemoFlag,
    setDemoDockOpen,
    computeImpactMetrics,
    resetAll,
  };
})(window.ShareCare);

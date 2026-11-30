const KEY = 'shagun-registry-v3';
const UPI = 'aaravmeera.shagun@okicici';
const BRAND_PARTNERS = [
  { id: 'amazon', name: 'Amazon India', category: 'Home & Living', codePrefix: 'AMZ', desc: 'Redeemable across millions of home, kitchen & electronics items.' },
  { id: 'flipkart', name: 'Flipkart', category: 'Appliances & Tech', codePrefix: 'FLK', desc: 'Instant digital credit for electronics, furnishings & daily essentials.' },
  { id: 'tanishq', name: 'Tanishq Gold Vouchers', category: '22K Gold & Jewellery', codePrefix: 'TNQ', desc: 'Redeemable online & at pan-India partner stores for 22K gold coins & jewellery.' },
  { id: 'makemytrip', name: 'MakeMyTrip Travel Cards', category: 'Flights & Resorts', codePrefix: 'MMT', desc: 'Valid on flights, international hotels & honeymoon holiday packages.' },
  { id: 'ikea', name: 'IKEA India', category: 'Furniture & Decor', codePrefix: 'IKA', desc: 'Perfect for setting up modular storage, lighting & Griha Pravesh decor.' },
  { id: 'croma', name: 'Croma', category: 'Smart Appliances', codePrefix: 'CRM', desc: 'Redeemable for refrigerators, smart TVs, espresso machines & gadgets.' }
];
const ETIQUETTE_TEMPLATES = {
  warm: 'Your presence and aashirwad at our wedding mean the world to us. We have set up an Aashirwad & Shagun Registry for those who wish to bless our future goals.',
  formal: 'Your gracious presence and blessings on our auspicious day are the greatest gifts. For those who have kindly enquired, we have created a digital Shagun & Life Goals registry.',
  griha: 'As we prepare for our Griha Pravesh and new home together, contributions toward our Home Downpayment bucket are warmly appreciated—with zero obligation.'
};

function getDefaultState() {
  return {
    activeMode: 'guest',
    monthlySavingsGoal: 45000,
    selectedGoalForShagun: 'goal_home',
    selectedBrandId: 'tanishq',
    selectedVoucherAmount: 2500,
    selectedWaEntryId: 'c_1',
    guestbookFilter: 'all',
    goals: [
      { id: 'goal_home', title: 'Griha Pravesh & Home Downpayment', category: 'Home & Griha Pravesh', target: 1500000, shagunRaised: 165000, coupleSaved: 420000, groupTargetNote: '₹1,00,000 Group Co-Sponsor Bucket', groupSponsors: 4, achieved: false, milestoneNote: 'Shortlisted 3BHK near Indiranagar — booking token target 40% complete.' },
      { id: 'goal_honeymoon', title: 'Honeymoon & Travel (Bali & Switzerland)', category: 'Honeymoon & Travel', target: 350000, shagunRaised: 215000, coupleSaved: 135000, groupTargetNote: 'Open to flight & villa co-sponsors', groupSponsors: 2, achieved: true, milestoneNote: 'Honeymoon Booked! Ubud Cliffside Villa & Swiss Scenic Rail Pass confirmed for Jan 2027.' },
      { id: 'goal_gold', title: 'Sona & Gold Savings Bucket', category: 'Sona & Gold Savings', target: 250000, shagunRaised: 88200, coupleSaved: 65000, groupTargetNote: 'Heirloom 22K gold & sovereign bonds', groupSponsors: 1, achieved: false, milestoneNote: 'Building long-term family gold reserve post-wedding.' },
      { id: 'goal_ev', title: 'Dream EV / Car Fund', category: 'Dream EV / Car', target: 400000, shagunRaised: 71100, coupleSaved: 90000, groupTargetNote: 'Road-trip & zero-emission city commute', groupSponsors: 1, achieved: false, milestoneNote: 'Test-drove Tata Curvv.ev — aiming for Q2 2027 delivery.' }
    ],
    contributions: [
      { id: 'c_1', type: 'shagun', guestName: 'Sharma & Mehta Cousins Squad', city: 'Mumbai & Delhi', targetId: 'goal_home', targetTitle: 'Griha Pravesh & Home Downpayment', amount: 100000, paymentMethod: 'Google Pay (GPay)', isGroup: true, groupLabel: '8 Cousins Co-Sponsored', message: 'Sending big blessings for your new home in Bengaluru!', date: '22 Nov 2026', thankYouSent: false },
      { id: 'c_2', type: 'voucher', guestName: 'Rohan, Kabir & Tech Team', city: 'Bengaluru', brandId: 'tanishq', targetTitle: 'Tanishq Gold Vouchers', amount: 50000, voucherCode: 'TNQ-2026-9142-BLR', isGroup: true, groupLabel: 'Group Gift (5 Colleagues)', redeemed: false, message: 'Co-sponsored a ₹50,000 Tanishq Gold card.', date: '24 Nov 2026', thankYouSent: true },
      { id: 'c_3', type: 'physical', guestName: 'Kavita Masi & Family', city: 'Jaipur', targetTitle: 'Pure Silver Ganesh-Lakshmi Idol', brandStore: 'Amrapali Silver, Jaipur', amount: 14500, presetArt: 'idol', message: 'May Ganesha & Lakshmi bless your Griha Pravesh.', date: '25 Nov 2026', thankYouSent: false },
      { id: 'c_4', type: 'shagun', guestName: 'Dr. Vikram & Anjali Nair', city: 'Kochi', targetId: 'goal_honeymoon', targetTitle: 'Honeymoon & Travel (Bali & Switzerland)', amount: 11000, paymentMethod: 'PhonePe', isGroup: false, groupLabel: '', message: 'Enjoy a candlelit dinner overlooking Lake Lucerne!', date: '25 Nov 2026', thankYouSent: true },
      { id: 'c_5', type: 'voucher', guestName: 'Neha & Siddharth Kapoor', city: 'Gurugram', brandId: 'ikea', targetTitle: 'IKEA India', amount: 10000, voucherCode: 'IKA-2026-4408-GGN', isGroup: false, groupLabel: '', redeemed: false, message: 'Pick out cozy lamps and dining pieces.', date: '26 Nov 2026', thankYouSent: false },
      { id: 'c_6', type: 'physical', guestName: 'Uncle Arvind & Aunt Deepa', city: 'Udaipur', targetTitle: 'Handcrafted Brass Urli & Diya Set', brandStore: 'Hathi Pol Artisans, Udaipur', amount: 6800, presetArt: 'urli', message: 'A traditional Mewari keepsake for your courtyard.', date: '26 Nov 2026', thankYouSent: false }
    ]
  };
}

let appState;
try {
  const saved = localStorage.getItem(KEY);
  if (saved) { const p = JSON.parse(saved); if (p && Array.isArray(p.goals) && Array.isArray(p.contributions)) appState = p; else appState = getDefaultState(); } else appState = getDefaultState();
} catch (e) { appState = getDefaultState(); }

let pendingUpiTx = null;
let pendingPhysicalBlobUrl = null;
const sessionBlobPhotos = {};

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const inr = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Math.round(Number(n) || 0));

function showBanner(elId, type, msg) {
  const el = $(elId);
  if (!el) return;
  const cls = type === 'error' ? 'status-error' : (type === 'info' ? 'status-info' : 'status-success');
  el.innerHTML = `<div class="status-banner ${cls}">${esc(msg)}</div>`;
}

function switchMode(mode) {
  appState.activeMode = mode === 'couple' ? 'couple' : 'guest';
  const guestView = $('view-guest');
  const coupleView = $('view-couple');
  const tabGuest = $('tab-guest');
  const tabCouple = $('tab-couple');
  if (guestView && coupleView && tabGuest && tabCouple) {
    const isCouple = appState.activeMode === 'couple';
    guestView.classList.toggle('is-hidden', isCouple);
    coupleView.classList.toggle('is-hidden', !isCouple);
    tabGuest.classList.toggle('is-active', !isCouple);
    tabCouple.classList.toggle('is-active', isCouple);
    tabGuest.setAttribute('aria-selected', String(!isCouple));
    tabCouple.setAttribute('aria-selected', String(isCouple));
  }
  renderAll();
  persistState();
}

function computeTotals() {
  const totalShagun = appState.contributions.filter(c => c.type === 'shagun').reduce((s, c) => s + Number(c.amount || 0), 0);
  const totalVouchers = appState.contributions.filter(c => c.type === 'voucher').reduce((s, c) => s + Number(c.amount || 0), 0);
  const totalPhysical = appState.contributions.filter(c => c.type === 'physical').reduce((s, c) => s + Number(c.amount || 0), 0);
  const totalCoupleSavings = appState.goals.reduce((s, g) => s + Number(g.coupleSaved || 0), 0);
  const totalGoalShagun = appState.goals.reduce((s, g) => s + Number(g.shagunRaised || 0), 0);
  const totalGoalTargets = appState.goals.reduce((s, g) => s + Number(g.target || 0), 0);
  const achievedCount = appState.goals.filter(g => g.achieved).length;
  const pendingThanks = appState.contributions.filter(c => !c.thankYouSent).length;
  return { totalRegistryGifts: totalShagun + totalVouchers + totalPhysical, totalShagun, totalVouchers, totalPhysical, totalCoupleSavings, totalGoalShagun, totalGoalTargets, achievedCount, pendingThanks };
}

function persistState() {
  try { localStorage.setItem(KEY, JSON.stringify(appState)); } catch (e) {}
}

function renderAll() {
  renderSummaryArches();
  renderGuestGoals();
  renderShagunGoalSelect();
  updateLiveUpiPreview();
  renderBrandPartners();
  updateVoucherPreview();
  renderGuestbook();
  renderCoupleGoals();
  renderSavingsForecast();
  renderCoupleLedger();
  renderWhatsappStudio();
  renderPhysicalGiftWall();
  renderVouchersVault();
  if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
}

function renderSummaryArches() {
  const t = computeTotals();
  const guestEl = $('guest-arch-summary');
  if (guestEl) {
    guestEl.innerHTML = `
      <div class="arch-card is-featured">
        <div class="arch-label">Blessings & Shagun Received</div>
        <div class="arch-figure">${inr(t.totalGoalShagun + t.totalVouchers + t.totalPhysical)}</div>
        <div class="arch-caption">0% Fee · 100% Direct to Couple</div>
      </div>
      <div class="arch-card">
        <div class="arch-label">Active Life Milestones</div>
        <div class="arch-figure">${appState.goals.length} Buckets</div>
        <div class="arch-caption">${t.achievedCount} Milestone Achieved</div>
      </div>
      <div class="arch-card">
        <div class="arch-label">Guest Contributions</div>
        <div class="arch-figure">${appState.contributions.length} Gifts</div>
        <div class="arch-caption">UPI, Vouchers & Keepsakes</div>
      </div>
    `;
  }
  const coupleEl = $('couple-arch-summary');
  if (coupleEl) {
    const overallPct = t.totalGoalTargets > 0 ? Math.min(100, Math.round(((t.totalGoalShagun + t.totalCoupleSavings) / t.totalGoalTargets) * 100)) : 0;
    coupleEl.innerHTML = `
      <div class="arch-card is-featured">
        <div class="arch-label">Total Registry Value</div>
        <div class="arch-figure">${inr(t.totalGoalShagun + t.totalVouchers + t.totalPhysical)}</div>
        <div class="arch-caption">Shagun + Vouchers + Physical</div>
      </div>
      <div class="arch-card">
        <div class="arch-label">Couple Joint Savings</div>
        <div class="arch-figure">${inr(t.totalCoupleSavings)}</div>
        <div class="arch-caption">Post-Wedding SIP Added</div>
      </div>
      <div class="arch-card">
        <div class="arch-label">Dream List Progress</div>
        <div class="arch-figure">${overallPct}%</div>
        <div class="arch-caption">${t.achievedCount} of ${appState.goals.length} Achieved</div>
      </div>
      <div class="arch-card">
        <div class="arch-label">Thank-You Notes</div>
        <div class="arch-figure">${t.pendingThanks} Pending</div>
        <div class="arch-caption">1-Click WhatsApp Ready</div>
      </div>
    `;
  }
}

function renderGuestGoals() {
  const grid = $('guest-goals-grid');
  if (!grid) return;
  grid.innerHTML = appState.goals.map(g => {
    const combined = g.shagunRaised + g.coupleSaved;
    const shagunPct = Math.min(100, (g.shagunRaised / g.target) * 100);
    const couplePct = Math.min(100 - shagunPct, (g.coupleSaved / g.target) * 100);
    const totalPct = Math.min(100, Math.round((combined / g.target) * 100));
    return `
      <article class="goal-card ${g.achieved ? 'is-achieved' : ''}">
        <div class="goal-top">
          <div>
            <span class="${g.achieved ? 'badge-emerald' : 'badge-terracotta'}">${g.achieved ? 'Achieved Milestone' : esc(g.category)}</span>
            <h3 class="goal-title">${esc(g.title)}</h3>
          </div>
          <span class="badge-brass">${totalPct}%</span>
        </div>
        <div class="goal-amounts">
          <span class="goal-raised">${inr(combined)}</span>
          <span class="goal-target">Goal: ${inr(g.target)}</span>
        </div>
        <div class="progress-track" aria-label="Goal funding progress ${totalPct} percent">
          <div class="progress-fill-shagun" style="width: ${shagunPct}%"></div>
          <div class="progress-fill-couple" style="width: ${couplePct}%"></div>
        </div>
        <div class="goal-meta">
          <span>${esc(g.groupTargetNote)}</span>
          <span>${g.groupSponsors} group sponsors</span>
        </div>
        ${g.milestoneNote ? `<div class="status-banner ${g.achieved ? 'status-success' : 'status-info'}" style="font-size: var(--label-size);">${esc(g.milestoneNote)}</div>` : ''}
        <div class="masthead-actions">
          <button type="button" class="btn btn-primary btn-sm" onclick="focusShagunGoal('${g.id}')">Send Shagun / Co-Sponsor</button>
        </div>
      </article>
    `;
  }).join('');
}

function renderShagunGoalSelect() {
  const sel = $('shagun-goal-select');
  if (!sel) return;
  sel.innerHTML = appState.goals.map(g => `<option value="${g.id}" ${g.id === appState.selectedGoalForShagun ? 'selected' : ''}>${esc(g.title)}</option>`).join('');
}

function focusShagunGoal(goalId) {
  appState.selectedGoalForShagun = goalId;
  renderShagunGoalSelect();
  updateLiveUpiPreview();
  const panel = $('shagun-panel');
  if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function onShagunGoalChange(goalId) {
  appState.selectedGoalForShagun = goalId;
  updateLiveUpiPreview();
}

function selectShagunPreset(amount, btn) {
  const input = $('shagun-amount');
  if (input) input.value = amount;
  const row = $('shagun-presets');
  if (row) row.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('is-selected'));
  if (btn) btn.classList.add('is-selected');
  if (amount >= 25000) {
    const gt = $('shagun-group-toggle');
    if (gt) { gt.value = 'group'; toggleGroupFields('shagun', 'group'); }
  }
  updateLiveUpiPreview();
}

function onCustomShagunInput() {
  const row = $('shagun-presets');
  if (row) row.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('is-selected'));
  updateLiveUpiPreview();
}

function toggleGroupFields(scope, mode) {
  if (scope === 'shagun') {
    const wrap = $('shagun-group-name-wrap');
    if (wrap) wrap.classList.toggle('is-hidden', mode !== 'group');
  } else if (scope === 'voucher') {
    const wrap = $('voucher-group-wrap');
    if (wrap) { wrap.classList.toggle('is-hidden', mode !== 'group'); updateVoucherPreview(); }
  }
}

function updateLiveUpiPreview() {
  const amountEl = $('shagun-amount');
  const appEl = $('shagun-upi-app');
  const qrBox = $('live-upi-qr');
  const amtDisp = $('live-upi-amount-display');
  const appDisp = $('live-upi-app-display');
  const amount = Math.max(101, Number(amountEl ? amountEl.value : 2100) || 2100);
  const upiApp = appEl ? appEl.value : 'Google Pay (GPay)';
  if (amtDisp) amtDisp.textContent = inr(amount);
  if (appDisp) appDisp.textContent = upiApp;
  if (qrBox) qrBox.innerHTML = generateQrSvg(`upi://pay?pa=${UPI}&am=${amount}&tn=${appState.selectedGoalForShagun}`, 132);
}

function generateQrSvg(seedText, sizePx) {
  const size = sizePx || 148;
  const cells = 21;
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) { hash ^= seedText.charCodeAt(i); hash = Math.imul(hash, 16777619); }
  function isFinder(r, c) {
    const inTL = r < 7 && c < 7;
    const inTR = r < 7 && c >= cells - 7;
    const inBL = r >= cells - 7 && c < 7;
    if (!inTL && !inTR && !inBL) return null;
    const lr = r >= cells - 7 ? r - (cells - 7) : r;
    const lc = c >= cells - 7 ? c - (cells - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  }
  let rects = '';
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const finder = isFinder(r, c);
      let filled = false;
      if (finder !== null) { filled = finder; }
      else if ((r === 7 && c < 8) || (c === 7 && r < 8) || (r === 7 && c >= cells - 8) || (c === cells - 8 && r < 8) || (r === cells - 8 && c < 8) || (c === 7 && r >= cells - 8)) { filled = false; }
      else { const v = Math.imul(hash ^ (r * 31 + c * 17), 2654435761) >>> 0; filled = (v % 10) < 5; }
      if (filled) rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="var(--on-surface)"/>`;
    }
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${cells} ${cells}" aria-hidden="true" style="background: var(--surface-elevated); padding: var(--space-sm); border-radius: var(--rounded); border: var(--warm-hairline);">${rects}</svg>`;
}

function handleShagunSubmit(event) {
  event.preventDefault();
  const guestNameEl = $('shagun-guest-name');
  const amountEl = $('shagun-amount');
  const appEl = $('shagun-upi-app');
  const groupToggle = $('shagun-group-toggle');
  const groupLabelEl = $('shagun-group-label');
  const msgEl = $('shagun-message');
  const guestName = guestNameEl ? guestNameEl.value.trim() : '';
  const amount = Number(amountEl ? amountEl.value : 0);
  if (!guestName || amount < 101) { showBanner('shagun-feedback', 'error', 'Please enter your name and a Shagun amount of at least ₹101.'); return; }
  const goal = appState.goals.find(g => g.id === appState.selectedGoalForShagun) || appState.goals[0];
  const isGroup = groupToggle && groupToggle.value === 'group';
  const groupLabel = isGroup ? ((groupLabelEl && groupLabelEl.value.trim()) || 'Group Co-Sponsor') : '';
  pendingUpiTx = {
    goalId: goal.id, targetTitle: goal.title, guestName, amount,
    paymentMethod: appEl ? appEl.value : 'Google Pay (GPay)', isGroup, groupLabel,
    message: (msgEl && msgEl.value.trim()) || 'Sending our heartfelt aashirwad and warm wishes for your life together!'
  };
  const modalQr = $('modal-upi-qr');
  const modalAmt = $('modal-upi-amount');
  const modalMeta = $('modal-upi-meta');
  const modalStatus = $('modal-upi-status');
  const confirmBtn = $('confirm-upi-btn');
  if (modalQr) modalQr.innerHTML = generateQrSvg(`upi://pay?pa=${UPI}&am=${amount}&pn=AaravMeera`, 160);
  if (modalAmt) modalAmt.textContent = inr(amount);
  if (modalMeta) modalMeta.textContent = `${pendingUpiTx.paymentMethod} · Toward ${pendingUpiTx.targetTitle}`;
  if (modalStatus) modalStatus.innerHTML = '';
  if (confirmBtn) confirmBtn.disabled = false;
  openModal('upi-modal');
}

function confirmSimulatedUpi() {
  if (!pendingUpiTx) return;
  const goal = appState.goals.find(g => g.id === pendingUpiTx.goalId);
  if (goal) { goal.shagunRaised += pendingUpiTx.amount; if (pendingUpiTx.isGroup) goal.groupSponsors += 1; }
  const newId = `c_${Date.now()}`;
  appState.contributions.unshift({
    id: newId, type: 'shagun', guestName: pendingUpiTx.guestName, city: 'India',
    targetId: pendingUpiTx.goalId, targetTitle: pendingUpiTx.targetTitle, amount: pendingUpiTx.amount,
    paymentMethod: pendingUpiTx.paymentMethod, isGroup: pendingUpiTx.isGroup, groupLabel: pendingUpiTx.groupLabel,
    message: pendingUpiTx.message, date: '27 Nov 2026', thankYouSent: false
  });
  appState.selectedWaEntryId = newId;
  const utr = `UTR${Math.floor(100000000 + Math.random() * 900000000)}`;
  showBanner('modal-upi-status', 'success', `Verified via ${pendingUpiTx.paymentMethod} (${utr}). Thank you for blessing Aarav & Meera!`);
  showBanner('shagun-feedback', 'success', `Shagun of ${inr(pendingUpiTx.amount)} received toward ${pendingUpiTx.targetTitle}.`);
  const guestEl = $('shagun-guest-name');
  const msgEl = $('shagun-message');
  if (guestEl) guestEl.value = '';
  if (msgEl) msgEl.value = '';
  const confirmBtn = $('confirm-upi-btn');
  if (confirmBtn) confirmBtn.disabled = true;
  pendingUpiTx = null;
  renderAll();
  persistState();
}

function renderBrandPartners() {
  const grid = $('brand-grid');
  if (!grid) return;
  grid.innerHTML = BRAND_PARTNERS.map(b => `
    <button type="button" class="brand-tile ${b.id === appState.selectedBrandId ? 'is-selected' : ''}" onclick="selectBrandPartner('${b.id}')">
      <span class="badge-brass" style="width: fit-content;">${esc(b.codePrefix)}</span>
      <span class="brand-name">${esc(b.name)}</span>
      <span class="brand-cat">${esc(b.category)}</span>
    </button>
  `).join('');
}

function selectBrandPartner(brandId) {
  appState.selectedBrandId = brandId;
  renderBrandPartners();
  updateVoucherPreview();
}

function selectVoucherPreset(amount, btn) {
  appState.selectedVoucherAmount = amount;
  const row = $('voucher-presets');
  if (row) row.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('is-selected'));
  if (btn) btn.classList.add('is-selected');
  if (amount >= 50000) {
    const vm = $('voucher-mode');
    if (vm) { vm.value = 'group'; toggleGroupFields('voucher', 'group'); }
  }
  updateVoucherPreview();
}

function updateVoucherPreview() {
  const brand = BRAND_PARTNERS.find(b => b.id === appState.selectedBrandId) || BRAND_PARTNERS[0];
  const vm = $('voucher-mode');
  const splitInput = $('voucher-split-share');
  const isGroup = vm && vm.value === 'group';
  const amount = isGroup && splitInput ? (Number(splitInput.value) || appState.selectedVoucherAmount) : appState.selectedVoucherAmount;
  const badge = $('preview-brand-badge');
  const amtEl = $('preview-voucher-amount');
  const descEl = $('preview-voucher-desc');
  const codeEl = $('preview-voucher-code');
  if (badge) badge.textContent = brand.name;
  if (amtEl) amtEl.textContent = inr(amount);
  if (descEl) descEl.textContent = isGroup ? `${brand.desc} (Co-sponsoring ${inr(appState.selectedVoucherAmount)} Group Card)` : brand.desc;
  if (codeEl) codeEl.textContent = `${brand.codePrefix}-2026-AASH-XXXX`;
}

function handleVoucherSubmit(event) {
  event.preventDefault();
  const brand = BRAND_PARTNERS.find(b => b.id === appState.selectedBrandId) || BRAND_PARTNERS[0];
  const guestEl = $('voucher-guest-name');
  const modeEl = $('voucher-mode');
  const splitEl = $('voucher-split-share');
  const splitNoteEl = $('voucher-split-note');
  const msgEl = $('voucher-message');
  const guestName = guestEl ? guestEl.value.trim() : '';
  if (!guestName) { showBanner('voucher-feedback', 'error', 'Please enter your name or group name.'); return; }
  const isGroup = modeEl && modeEl.value === 'group';
  const amount = isGroup ? Math.max(500, Number(splitEl ? splitEl.value : 10000) || 10000) : appState.selectedVoucherAmount;
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const code = `${brand.codePrefix}-2026-${randNum}-IN`;
  const newId = `c_${Date.now()}`;
  appState.contributions.unshift({
    id: newId, type: 'voucher', guestName, city: 'India', brandId: brand.id, targetTitle: brand.name, amount,
    voucherCode: code, isGroup,
    groupLabel: isGroup ? ((splitNoteEl && splitNoteEl.value.trim()) || `Co-sponsored ₹${appState.selectedVoucherAmount.toLocaleString('en-IN')} Card`) : '',
    redeemed: false, message: (msgEl && msgEl.value.trim()) || `Wishing you joy as you pick something wonderful from ${brand.name}!`, date: '27 Nov 2026', thankYouSent: false
  });
  appState.selectedWaEntryId = newId;
  const codeEl = $('preview-voucher-code');
  if (codeEl) codeEl.textContent = code;
  showBanner('voucher-feedback', 'success', `Generated ${brand.name} gift card (${code}) for ${inr(amount)} and added to Aarav & Meera's vault!`);
  if (guestEl) guestEl.value = '';
  if (msgEl) msgEl.value = '';
  renderAll();
  persistState();
}

function previewPhysicalPhoto(event) {
  const file = event.target && event.target.files ? event.target.files[0] : null;
  const box = $('phys-upload-preview-box');
  if (!box) return;
  if (file) {
    if (pendingPhysicalBlobUrl) URL.revokeObjectURL(pendingPhysicalBlobUrl);
    pendingPhysicalBlobUrl = URL.createObjectURL(file);
    box.innerHTML = `<img src="${pendingPhysicalBlobUrl}" alt="Uploaded physical gift preview">`;
  } else {
    pendingPhysicalBlobUrl = null;
    const sel = $('phys-preset-art');
    updatePhysicalPresetPreview(sel ? sel.value : 'idol');
  }
}

function updatePhysicalPresetPreview(preset) {
  if (pendingPhysicalBlobUrl) return;
  const box = $('phys-upload-preview-box');
  if (box) box.innerHTML = getPhysicalGiftArtSvg(preset);
}

function getPhysicalGiftArtSvg(preset) {
  if (preset === 'idol') {
    return `<svg viewBox="0 0 240 150" width="100%" height="100%" aria-hidden="true"><rect width="240" height="150" fill="var(--primary-container)"/><path d="M55 128 C55 68, 185 68, 185 128 Z" fill="var(--surface-elevated)" stroke="var(--secondary)" stroke-width="2"/><circle cx="120" cy="68" r="22" fill="var(--secondary-container)" stroke="var(--secondary)" stroke-width="2"/><path d="M104 96 Q120 82 136 96 L142 124 L98 124 Z" fill="var(--primary)" opacity="0.88"/><circle cx="120" cy="40" r="6" fill="var(--data-3)"/><text x="120" y="142" text-anchor="middle" font-size="10" font-family="Plus Jakarta Sans" font-weight="700" fill="var(--secondary)">SILVER KEEPSAKE</text></svg>`;
  }
  if (preset === 'urli') {
    return `<svg viewBox="0 0 240 150" width="100%" height="100%" aria-hidden="true"><rect width="240" height="150" fill="var(--secondary-container)"/><ellipse cx="120" cy="96" rx="58" ry="22" fill="var(--data-3)" stroke="var(--secondary)" stroke-width="2"/><ellipse cx="120" cy="90" rx="48" ry="12" fill="var(--tertiary-container)"/><path d="M120 46 C127 58, 127 68, 120 74 C113 68, 113 58, 120 46 Z" fill="var(--primary)"/><circle cx="96" cy="90" r="6" fill="var(--primary)" opacity="0.7"/><circle cx="144" cy="90" r="6" fill="var(--primary)" opacity="0.7"/><text x="120" y="138" text-anchor="middle" font-size="10" font-family="Plus Jakarta Sans" font-weight="700" fill="var(--secondary)">BRASS URLI & DIYA</text></svg>`;
  }
  if (preset === 'appliance') {
    return `<svg viewBox="0 0 240 150" width="100%" height="100%" aria-hidden="true"><rect width="240" height="150" fill="var(--tertiary-container)"/><rect x="82" y="34" width="76" height="84" rx="10" fill="var(--surface-elevated)" stroke="var(--tertiary)" stroke-width="2"/><rect x="94" y="48" width="52" height="32" rx="4" fill="var(--surface-container)"/><circle cx="120" cy="100" r="9" fill="var(--primary)"/><text x="120" y="138" text-anchor="middle" font-size="10" font-family="Plus Jakarta Sans" font-weight="700" fill="var(--tertiary)">HOME APPLIANCE</text></svg>`;
  }
  return `<svg viewBox="0 0 240 150" width="100%" height="100%" aria-hidden="true"><rect width="240" height="150" fill="var(--surface-container)"/><rect x="64" y="24" width="112" height="94" rx="4" fill="var(--surface-elevated)" stroke="var(--secondary)" stroke-width="3"/><path d="M84 96 Q120 38 156 96 Z" fill="var(--tertiary)" opacity="0.8"/><circle cx="120" cy="56" r="11" fill="var(--primary)"/><text x="120" y="138" text-anchor="middle" font-size="10" font-family="Plus Jakarta Sans" font-weight="700" fill="var(--on-surface-variant)">ARTWORK & DECOR</text></svg>`;
}

function handlePhysicalGiftSubmit(event) {
  event.preventDefault();
  const titleEl = $('phys-title');
  const brandEl = $('phys-brand');
  const valEl = $('phys-value');
  const guestEl = $('phys-guest');
  const noteEl = $('phys-note');
  const presetEl = $('phys-preset-art');
  const fileEl = $('phys-photo-input');
  const title = titleEl ? titleEl.value.trim() : '';
  const brandStore = brandEl ? brandEl.value.trim() : '';
  const value = Number(valEl ? valEl.value : 0);
  const guestName = guestEl ? guestEl.value.trim() : '';
  const message = noteEl ? noteEl.value.trim() : '';
  const presetArt = presetEl ? presetEl.value : 'idol';
  if (!title || !brandStore || !guestName || value < 100) { showBanner('phys-feedback', 'error', 'Please complete the gift title, brand/store, estimated value (₹100+), and your name.'); return; }
  const newId = `c_${Date.now()}`;
  if (pendingPhysicalBlobUrl) { sessionBlobPhotos[newId] = pendingPhysicalBlobUrl; pendingPhysicalBlobUrl = null; }
  appState.contributions.unshift({
    id: newId, type: 'physical', guestName, city: 'Wedding Guest', targetTitle: title, brandStore, amount: value, presetArt, message, date: '27 Nov 2026', thankYouSent: false
  });
  appState.selectedWaEntryId = newId;
  showBanner('phys-feedback', 'success', `Logged "${title}" on Aarav & Meera's Physical Gift Wall & Aashirwad Guestbook!`);
  if (titleEl) titleEl.value = '';
  if (brandEl) brandEl.value = '';
  if (guestEl) guestEl.value = '';
  if (noteEl) noteEl.value = '';
  if (fileEl) fileEl.value = '';
  updatePhysicalPresetPreview(presetArt);
  renderAll();
  persistState();
}

function filterGuestbook(filter, btn) {
  appState.guestbookFilter = filter;
  const row = $('guestbook-filters');
  if (row) row.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('is-selected'));
  if (btn) btn.classList.add('is-selected');
  renderGuestbook();
}

function renderGuestbook() {
  const wall = $('guestbook-grid');
  if (!wall) return;
  const items = appState.contributions.filter(c => appState.guestbookFilter === 'all' || c.type === appState.guestbookFilter);
  if (!items.length) { wall.innerHTML = '<div class="panel">No blessings in this category yet—be the first to leave one above!</div>'; return; }
  wall.innerHTML = items.map(c => {
    const typeLabel = c.type === 'shagun' ? 'UPI Shagun' : (c.type === 'voucher' ? 'Gift Card' : 'Physical Gift');
    const badgeCls = c.type === 'shagun' ? 'badge-terracotta' : (c.type === 'voucher' ? 'badge-emerald' : 'badge-brass');
    return `
      <article class="blessing-card">
        <div class="goal-top">
          <span class="${badgeCls}">${typeLabel}</span>
          <span class="arch-label">${esc(c.date)}</span>
        </div>
        <p class="blessing-quote">“${esc(c.message)}”</p>
        <div class="goal-meta" style="border-top: var(--warm-hairline); padding-top: var(--space-sm);">
          <strong>${esc(c.guestName)}</strong>
          <span>${esc(c.targetTitle)} · <strong>${inr(c.amount)}</strong></span>
        </div>
        ${c.isGroup && c.groupLabel ? `<span class="badge-brass" style="width: fit-content;">${esc(c.groupLabel)}</span>` : ''}
      </article>
    `;
  }).join('');
}

function toggleAddGoalPanel() {
  const p = $('add-goal-wrap');
  if (p) p.classList.toggle('is-hidden');
}

function addCoupleGoal(event) {
  event.preventDefault();
  const titleEl = $('cg-title');
  const catEl = $('cg-target');
  const savedEl = $('cg-saved');
  const title = titleEl ? titleEl.value.trim() : '';
  const target = Number(catEl ? catEl.value : 0);
  const saved = Number(savedEl ? savedEl.value : 0);
  if (!title || target < 5000) return;
  appState.goals.push({
    id: `goal_${Date.now()}`, title, category: 'Future & Renovations', target, shagunRaised: 0, coupleSaved: saved,
    groupTargetNote: 'Open for Shagun & couple savings', groupSponsors: 0, achieved: false,
    milestoneNote: 'Newly added post-wedding dream goal.'
  });
  if (titleEl) titleEl.value = '';
  toggleAddGoalPanel();
  renderAll();
  persistState();
}

function renderCoupleGoals() {
  const grid = $('couple-goals-grid');
  if (!grid) return;
  grid.innerHTML = appState.goals.map(g => {
    const combined = g.shagunRaised + g.coupleSaved;
    const shagunPct = Math.min(100, (g.shagunRaised / g.target) * 100);
    const couplePct = Math.min(100 - shagunPct, (g.coupleSaved / g.target) * 100);
    const totalPct = Math.min(100, Math.round((combined / g.target) * 100));
    return `
      <article class="goal-card ${g.achieved ? 'is-achieved' : ''}">
        <div class="goal-top">
          <div>
            <span class="${g.achieved ? 'badge-emerald' : 'badge-terracotta'}">${g.achieved ? 'Achieved' : esc(g.category)}</span>
            <h3 class="goal-title">${esc(g.title)}</h3>
          </div>
          <span class="badge-brass">${totalPct}%</span>
        </div>
        <div class="goal-amounts">
          <span class="goal-raised">${inr(combined)}</span>
          <span class="goal-target">Target: ${inr(g.target)}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill-shagun" style="width: ${shagunPct}%"></div>
          <div class="progress-fill-couple" style="width: ${couplePct}%"></div>
        </div>
        <div class="goal-meta">
          <span>Guest Shagun: <strong>${inr(g.shagunRaised)}</strong></span>
          <span>Couple Saved: <strong>${inr(g.coupleSaved)}</strong></span>
        </div>
        <div class="field">
          <label for="milestone-input-${g.id}">Public Milestone Photo / Status Update</label>
          <input id="milestone-input-${g.id}" type="text" class="input" value="${esc(g.milestoneNote)}" onchange="updateGoalMilestoneNote('${g.id}', this.value)">
        </div>
        <div class="masthead-actions">
          <button type="button" class="btn btn-secondary btn-sm" onclick="addCoupleSavings('${g.id}', 15000)">+ ₹15,000 Savings</button>
          <button type="button" class="btn ${g.achieved ? 'btn-emerald' : 'btn-primary'} btn-sm" onclick="toggleGoalAchieved('${g.id}')">${g.achieved ? 'Achieved ✓' : 'Mark Achieved'}</button>
        </div>
      </article>
    `;
  }).join('');
}

function addCoupleSavings(goalId, amount) {
  const goal = appState.goals.find(g => g.id === goalId);
  if (!goal) return;
  goal.coupleSaved += amount;
  renderAll();
  persistState();
}

function toggleGoalAchieved(goalId) {
  const goal = appState.goals.find(g => g.id === goalId);
  if (!goal) return;
  goal.achieved = !goal.achieved;
  if (goal.achieved && (!goal.milestoneNote || goal.milestoneNote.indexOf('Achieved') === -1)) {
    goal.milestoneNote = 'Achieved! Milestone celebrated and shared with wedding guests.';
  }
  renderAll();
  persistState();
}

function updateGoalMilestoneNote(goalId, note) {
  const goal = appState.goals.find(g => g.id === goalId);
  if (!goal) return;
  goal.milestoneNote = note;
  renderGuestGoals();
  persistState();
}

function runForecast() {
  const monthlyEl = $('c-monthly');
  const rateEl = $('c-rate');
  if (monthlyEl) appState.monthlySavingsGoal = Math.max(5000, Number(monthlyEl.value) || 45000);
  renderSavingsForecast();
  persistState();
}

function syncSavingsFromSlider(val) {
  const num = $('savings-number');
  if (num) num.value = val;
  appState.monthlySavingsGoal = Math.max(5000, Number(val) || 45000);
  renderSavingsForecast();
  persistState();
}

function syncSavingsFromNumber(val) {
  const clamped = Math.max(5000, Math.min(500000, Number(val) || 45000));
  const slider = $('savings-slider');
  if (slider) slider.value = Math.min(150000, clamped);
  appState.monthlySavingsGoal = clamped;
  renderSavingsForecast();
  persistState();
}

function renderSavingsForecast() {
  const t = computeTotals();
  const remaining = Math.max(0, t.totalGoalTargets - (t.totalGoalShagun + t.totalCoupleSavings));
  const monthly = Math.max(5000, appState.monthlySavingsGoal);
  const monthsNeeded = remaining === 0 ? 0 : Math.ceil(remaining / monthly);
  const summaryEl = $('forecast-summary');
  if (summaryEl) {
    summaryEl.innerHTML = remaining === 0
      ? 'All Dream List goals are 100% funded!'
      : `Remaining gap: <strong>${inr(remaining)}</strong>. Saving <strong>${inr(monthly)}/mo</strong> funds every active goal in <strong>${monthsNeeded} months</strong>.`;
  }
  const chartEl = $('forecast-chart-box');
  if (!chartEl) return;
  const horizon = Math.min(24, Math.max(6, monthsNeeded || 6));
  const startTotal = t.totalGoalShagun + t.totalCoupleSavings;
  const maxY = Math.max(t.totalGoalTargets, startTotal + monthly * horizon);
  const w = 440, h = 175, padL = 16, padR = 16, padT = 18, padB = 28;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  let pts = '';
  for (let m = 0; m <= horizon; m++) {
    const x = padL + (m / horizon) * plotW;
    const val = Math.min(maxY, startTotal + monthly * m);
    const y = padT + plotH - (val / maxY) * plotH;
    pts += `${x.toFixed(1)},${y.toFixed(1)} `;
  }
  const targetY = padT + plotH - (t.totalGoalTargets / maxY) * plotH;
  chartEl.innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" width="100%" height="185" aria-hidden="true">
      <line x1="${padL}" y1="${targetY.toFixed(1)}" x2="${w - padR}" y2="${targetY.toFixed(1)}" stroke="var(--data-3)" stroke-width="1.5" stroke-dasharray="4 4"/>
      <text x="${w - padR}" y="${(targetY - 5).toFixed(1)}" text-anchor="end" font-size="10" font-family="Plus Jakarta Sans" font-weight="700" fill="var(--secondary)">Total Target: ${inr(t.totalGoalTargets)}</text>
      <polyline fill="none" stroke="var(--data-2)" stroke-width="2.5" stroke-linecap="round" points="${pts.trim()}"/>
      <text x="${padL}" y="${h - 8}" font-size="10" font-family="Plus Jakarta Sans" fill="var(--on-surface-variant)">Today (${inr(startTotal)})</text>
      <text x="${w - padR}" y="${h - 8}" text-anchor="end" font-size="10" font-family="Plus Jakarta Sans" fill="var(--on-surface-variant)">+${horizon} Months</text>
    </svg>
  `;
}

function renderCoupleLedger() {
  const tbody = $('couple-ledger-body');
  if (!tbody) return;
  tbody.innerHTML = appState.contributions.map(c => {
    const typeStr = c.type === 'shagun' ? 'UPI Shagun' : (c.type === 'voucher' ? 'Gift Card' : 'Physical Gift');
    const isSelected = c.id === appState.selectedWaEntryId;
    return `
      <tr style="${isSelected ? 'background: var(--primary-container);' : ''}">
        <td><strong>${esc(c.guestName)}</strong><div style="font-size: var(--label-size); color: var(--on-surface-variant);">${esc(c.date)}</div></td>
        <td><div>${esc(c.targetTitle)}</div><span style="font-size: var(--label-size); color: var(--on-surface-variant);">${typeStr}${c.isGroup && c.groupLabel ? ` · ${esc(c.groupLabel)}` : ''}</span></td>
        <td><strong>${inr(c.amount)}</strong></td>
        <td><button type="button" class="btn ${c.thankYouSent ? 'btn-secondary' : 'btn-primary'} btn-sm" onclick="selectForWhatsapp('${c.id}')">${c.thankYouSent ? 'Sent ✓' : 'Thank on WhatsApp'}</button></td>
      </tr>
    `;
  }).join('');
}

function selectForWhatsapp(entryId) {
  appState.selectedWaEntryId = entryId;
  const fb = $('wa-feedback');
  if (fb) fb.innerHTML = '';
  renderCoupleLedger();
  renderWhatsappStudio();
  const studio = $('whatsapp-studio');
  if (studio) studio.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function buildWhatsappMessage(c, tone) {
  if (!c) return '';
  const amt = inr(c.amount);
  if (tone === 'friends') {
    if (c.type === 'shagun') return `Hey ${c.guestName}! Huge thanks for the generous ${amt} Shagun toward our ${c.targetTitle}! You guys are the best—can't wait to celebrate together soon! — Aarav & Meera`;
    if (c.type === 'voucher') return `Hey ${c.guestName}! Thank you so much for the ${amt} ${c.targetTitle} gift card (${c.voucherCode})! We already have our eye on something awesome for our new place! — Aarav & Meera`;
    return `Hey ${c.guestName}! We loved unwrapping the ${c.targetTitle} (${c.brandStore})—it looks amazing in our home! Thanks a ton for making our wedding so special! — Aarav & Meera`;
  }
  if (tone === 'short') {
    if (c.type === 'voucher') return `Thank you ${c.guestName} for the ${amt} ${c.targetTitle} voucher (${c.voucherCode}) and your warm wishes! Grateful always — Aarav & Meera.`;
    if (c.type === 'physical') return `Thank you ${c.guestName} for the lovely ${c.targetTitle} and your blessings! We truly appreciate it — Aarav & Meera.`;
    return `Thank you ${c.guestName} for your generous ${amt} Shagun toward our ${c.targetTitle}! Your blessings mean everything — Aarav & Meera.`;
  }
  if (c.type === 'shagun') return `Namaste ${c.guestName}, thank you from the bottom of our hearts for your generous Shagun of ${amt} toward our ${c.targetTitle}. Your love and aashirwad mean the world to us as we begin our married life. With warmth, Aarav & Meera.`;
  if (c.type === 'voucher') return `Namaste ${c.guestName}, thank you so much for the thoughtful ${amt} ${c.targetTitle} voucher (Code: ${c.voucherCode}). We look forward to picking something lasting for our new home with your blessings! With gratitude, Aarav & Meera.`;
  return `Namaste ${c.guestName}, we were deeply touched to receive the ${c.targetTitle} from ${c.brandStore}. It already holds a cherished spot in our home! Thank you for blessing our celebration. With love, Aarav & Meera.`;
}

function renderWhatsappStudio() {
  const c = appState.contributions.find(x => x.id === appState.selectedWaEntryId) || appState.contributions[0];
  const titleEl = $('wa-recipient-title');
  const badgeEl = $('wa-status-badge');
  const textEl = $('wa-draft-text');
  const toneEl = $('wa-tone-select');
  const btnEl = $('wa-mark-sent-btn');
  if (!c) return;
  if (titleEl) titleEl.textContent = `To: ${c.guestName}`;
  if (badgeEl) {
    badgeEl.textContent = c.thankYouSent ? 'Thank-You Sent ✓' : 'Pending';
    badgeEl.className = c.thankYouSent ? 'badge-emerald' : 'badge-terracotta';
  }
  if (btnEl) btnEl.textContent = c.thankYouSent ? 'Mark as Pending' : 'Mark Thank-You Sent';
  if (textEl && toneEl) textEl.value = buildWhatsappMessage(c, toneEl.value);
}

function regenerateWhatsappDraft() { renderWhatsappStudio(); }

function copyWhatsappMessage() {
  const textEl = $('wa-draft-text');
  if (!textEl) return;
  copyTextHelper(textEl.value, 'wa-feedback', 'Copied! Open WhatsApp and paste to send.');
}

function toggleWhatsappSent() {
  const c = appState.contributions.find(x => x.id === appState.selectedWaEntryId);
  if (!c) return;
  c.thankYouSent = !c.thankYouSent;
  renderAll();
  persistState();
}

function renderPhysicalGiftWall() {
  const wall = $('couple-physical-wall');
  if (!wall) return;
  const items = appState.contributions.filter(c => c.type === 'physical');
  if (!items.length) { wall.innerHTML = '<div class="panel">No physical gifts logged yet. Guests can upload gift photos from the Public Guest View.</div>'; return; }
  wall.innerHTML = items.map(c => {
    const blobUrl = sessionBlobPhotos[c.id];
    const mediaHtml = blobUrl ? `<img src="${blobUrl}" alt="${esc(c.targetTitle)}">` : getPhysicalGiftArtSvg(c.presetArt || 'idol');
    return `
      <article class="gift-wall-card">
        <div class="gift-photo-frame">${mediaHtml}</div>
        <div class="gift-wall-body">
          <div class="goal-top"><strong style="font-size: 1.05rem;">${esc(c.targetTitle)}</strong><span class="badge-brass">${inr(c.amount)}</span></div>
          <div style="font-size: var(--label-size); color: var(--on-surface-variant);">From <strong>${esc(c.guestName)}</strong> · ${esc(c.brandStore || 'Gift Keep')}</div>
          <p style="margin: var(--space-xs) 0; font-style: italic; color: var(--on-surface-variant);">“${esc(c.message)}”</p>
          <button type="button" class="btn btn-secondary btn-sm" onclick="selectForWhatsapp('${c.id}')">${c.thankYouSent ? 'Thank-You Sent ✓' : 'Generate WhatsApp Thank-You'}</button>
        </div>
      </article>
    `;
  }).join('');
}

function renderVouchersVault() {
  const grid = $('couple-vouchers-grid');
  if (!grid) return;
  const items = appState.contributions.filter(c => c.type === 'voucher');
  if (!items.length) { grid.innerHTML = '<div class="panel">No digital gift cards received yet.</div>'; return; }
  grid.innerHTML = items.map(c => `
    <article class="voucher-preview">
      <div class="goal-top"><span class="${c.redeemed ? 'badge-emerald' : 'badge-terracotta'}">${esc(c.targetTitle)}</span><span class="arch-label">${c.redeemed ? 'Redeemed' : 'Active Balance'}</span></div>
      <div class="arch-figure" style="font-size: 1.85rem;">${inr(c.amount)}</div>
      <div style="font-size: var(--label-size); color: var(--on-surface-variant);">From <strong>${esc(c.guestName)}</strong> ${c.isGroup && c.groupLabel ? `(${esc(c.groupLabel)})` : ''}</div>
      <div><span class="voucher-code">${esc(c.voucherCode)}</span></div>
      <div class="masthead-actions">
        <button type="button" class="btn btn-secondary btn-sm" onclick="toggleVoucherRedeemed('${c.id}')">${c.redeemed ? 'Mark Active' : 'Mark Redeemed'}</button>
        <button type="button" class="btn btn-primary btn-sm" onclick="selectForWhatsapp('${c.id}')">Thank Guest</button>
      </div>
    </article>
  `).join('');
}

function toggleVoucherRedeemed(id) {
  const c = appState.contributions.find(x => x.id === id);
  if (!c) return;
  c.redeemed = !c.redeemed;
  renderVouchersVault();
  persistState();
}

function openModal(id) {
  const m = $(id);
  if (m) m.classList.add('is-open');
}

function closeModal(id) {
  const m = $(id);
  if (m) m.classList.remove('is-open');
}

function openShareQrModal() {
  const qr = $('share-qr');
  if (qr) qr.innerHTML = generateQrSvg('aashirwad.in/aarav-meera-2026', 152);
  const sel = $('etiquette-style-select');
  if (sel) updateEtiquetteText(sel.value || 'warm');
  const fb = $('share-feedback');
  if (fb) fb.innerHTML = '';
  openModal('share-qr-modal');
}

function updateEtiquetteText(styleKey) {
  const box = $('etiquette-text-box');
  if (box) box.textContent = ETIQUETTE_TEMPLATES[styleKey] || ETIQUETTE_TEMPLATES.warm;
}

function closeShareQrModal() { closeModal('share-qr-modal'); }

function copyTextHelper(text, feedbackId, successMsg) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(text).then(() => showBanner(feedbackId, 'success', successMsg)).catch(() => showBanner(feedbackId, 'info', 'Ready to copy manually from the text box above.'));
  } else { showBanner(feedbackId, 'info', 'Ready to copy manually from the text box above.'); }
}

function exportCoupleCsv() {
  const header = ['Date', 'Type', 'GuestOrGroup', 'GiftOrGoal', 'AmountINR', 'Message', 'ThankYouSent'];
  const rows = appState.contributions.map(c => [c.date, c.type, c.guestName, c.targetTitle, c.amount, String(c.message || '').replace(/"/g, '""'), c.thankYouSent ? 'Yes' : 'No'].map(cell => `"${cell}"`).join(','));
  const csv = [header.join(','), ...rows].join('\n');
  const u = URL.createObjectURL(new Blob([csv], { type: 'text/csv', encoding: 'UTF-8' }));
  const a = document.createElement('a');
  a.href = u; a.download = 'aarav-meera-shagun-registry.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(u), 500);
}

function resetCoupleData() {
  if (!confirm('Reset all demo data? Your changes will be lost.')) return;
  appState = getDefaultState();
  appState.activeMode = 'couple';
  renderAll();
  persistState();
}

async function initApp() {
  const slider = $('savings-slider');
  const num = $('savings-number');
  if (slider) slider.value = Math.min(150000, appState.monthlySavingsGoal || 45000);
  if (num) num.value = appState.monthlySavingsGoal || 45000;
  switchMode(appState.activeMode || 'guest');
}

document.addEventListener('DOMContentLoaded', initApp);
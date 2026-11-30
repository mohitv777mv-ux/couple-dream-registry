/**
 * Aashirwad & Shagun Registry — Frontend with Auth & Backend API
 */

const API_BASE = 'http://localhost:8000';
const AUTH_TOKEN_KEY = 'registry_auth_token';
const AUTH_USER_KEY = 'registry_auth_user';

let authToken = localStorage.getItem(AUTH_TOKEN_KEY) || null;
let currentUser = null;
try { currentUser = JSON.parse(localStorage.getItem(AUTH_USER_KEY) || 'null'); } catch (e) {}
let appState = null;
const sessionBlobPhotos = {};
let pendingUpiTx = null;
let pendingPhysicalBlobUrl = null;

const DEFAULT_GOALS_SEED = [
  {
    "id": "g1",
    "title": "Griha Pravesh - House Down Payment",
    "category": "Home",
    "target_amount": 500000,
    "raised_amount": 175000,
    "couple_saved": 420000,
    "image": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=600&q=80",
    "created_at": ""
  },
  {
    "id": "g2",
    "title": "Honeymoon in Bali & Switzerland",
    "category": "Travel",
    "target_amount": 250000,
    "raised_amount": 120000,
    "couple_saved": 135000,
    "image": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80",
    "created_at": ""
  },
  {
    "id": "g3",
    "title": "Sona & Gold Savings Fund",
    "category": "Gold",
    "target_amount": 200000,
    "raised_amount": 85000,
    "couple_saved": 65000,
    "image": "https://images.unsplash.com/photo-1610375461246-83df859d849d?auto=format&fit=crop&w=600&q=80",
    "created_at": ""
  },
];

function getDefaultState() {
  return {
    activeMode: 'guest',
    monthlySavingsGoal: 45000,
    brands: [...BRAND_PARTNERS],
    selectedBrandId: 'tanishq',
    selectedVoucherAmount: 2500,
    selectedWaEntryId: '',
    guestbookFilter: 'all',
    goals: DEFAULT_GOALS_SEED.map(g => ({
      id: g.id, title: g.title, category: g.category, target: g.target_amount,
      shagunRaised: g.raised_amount, coupleSaved: g.couple_saved || 0,
      groupTargetNote: 'Open for Shagun & couple savings', groupSponsors: 0,
      achieved: g.achieved || false, milestoneNote: g.milestoneNote || '',
    })),
    contributions: [],
    stats: {
      totalRegistryGifts: 0, totalShagun: 0, totalVouchers: 0, totalPhysical: 0,
      totalCoupleSavings: 0, totalGoalShagun: 0, totalGoalTargets: 0,
      achievedCount: 0, pendingThanks: 0,
    },
  };
}

async function api(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData ? {} : { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 401) { logout(); throw new Error('Session expired.'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || `API error ${res.status}`);
  return data;
}

function setAuth(token, user) {
  authToken = token; currentUser = user;
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  updateAuthUI();
}

async function signup(name, email, password) {
  const data = await api('/api/auth/signup', { method: 'POST', body: JSON.stringify({ name, email, password }) });
  setAuth(data.access_token, data.user);
  await loadAppState(); await switchMode('couple'); closeAuthModal();
  showBanner('auth-feedback', 'success', 'Account created!');
}

async function login(email, password) {
  const data = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  setAuth(data.access_token, data.user);
  await loadAppState(); await switchMode('couple'); closeAuthModal();
  showBanner('auth-feedback', 'success', `Welcome back, ${currentUser.name}!`);
}

async function logout() {
  authToken = null; currentUser = null;
  localStorage.removeItem(AUTH_TOKEN_KEY); localStorage.removeItem(AUTH_USER_KEY);
  appState = getDefaultState(); updateAuthUI(); await switchMode('guest'); closeAuthModal();
  showBanner('auth-feedback', 'info', 'Logged out.');
}

async function loadAppState() {
  if (!currentUser) return;
  const [goalsRes, contribsRes, physicalRes, statsRes, brandsRes] = await Promise.all([
    api('/api/goals'), api('/api/contributions'), api('/api/gifts/physical'), api('/api/dashboard/stats'), api('/api/brands'),
  ]);
  appState = {
    activeMode: 'guest', monthlySavingsGoal: 45000,
    brands: brandsRes.data || [...BRAND_PARTNERS],
    goals: goalsRes.data.map(g => ({ id: g.id, title: g.title, category: g.category, target: g.target_amount, shagunRaised: g.raised_amount, coupleSaved: g.couple_saved || 0, groupTargetNote: 'Open for Shagun & couple savings', groupSponsors: 0, achieved: g.achieved || false, milestoneNote: g.milestoneNote || '', photoUrl: g.photo_url || '' })),
    contributions: contribsRes.data.map(c => ({ id: c.id, type: c.type === 'cash_shagun' ? 'shagun' : (c.type === 'brand_voucher' ? 'voucher' : 'physical'), guestName: c.guest_name || 'Guest', city: c.guest_phone || '', targetId: c.goal_id || '', targetTitle: c.goal_title || '', amount: c.amount, paymentMethod: c.payment_method || '', brandId: c.brand || '', brandStore: c.brand_store || '', voucherCode: c.voucher_code || '', isGroup: c.is_group || false, groupLabel: c.group_label || '', redeemed: c.redeemed || false, message: c.blessing || c.message || '', presetArt: c.preset_art || 'idol', thankYouSent: c.thankYouSent || false, photoUrl: c.photo_url || '', date: c.created_at || new Date().toLocaleDateString('en-IN') })),
    selectedGoalForShagun: 'g1', selectedBrandId: 'tanishq', selectedVoucherAmount: 2500, selectedWaEntryId: '', guestbookFilter: 'all', stats: statsRes.data,
  };
}

function updateAuthUI() {
  const btn = document.getElementById('auth-btn');
  if (!btn) return;
  if (currentUser) { btn.innerHTML = '<i data-lucide="log-out" aria-hidden="true"></i> Logout'; btn.onclick = logout; }
  else { btn.innerHTML = '<i data-lucide="user" aria-hidden="true"></i> Login / Signup'; btn.onclick = toggleAuthModal; }
  if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
}

function toggleAuthModal() { document.getElementById('auth-modal')?.classList.add('is-open'); }
function closeAuthModal() { document.getElementById('auth-modal')?.classList.remove('is-open'); }
let authIsSignup = false;
function switchAuthForm() {
  authIsSignup = !authIsSignup;
  const nameWrap = document.getElementById('auth-name-wrap');
  const switchText = document.getElementById('auth-switch-text');
  const submitBtn = document.getElementById('auth-submit-btn');
  const feedback = document.getElementById('auth-feedback');
  if (nameWrap) nameWrap.style.display = authIsSignup ? 'block' : 'none';
  if (switchText) switchText.textContent = authIsSignup ? 'Already have an account? Login' : "Don't have an account? Sign up";
  if (submitBtn) submitBtn.textContent = authIsSignup ? 'Sign Up' : 'Login';
  if (feedback) feedback.textContent = '';
}
async function handleAuthSubmit() {
  const email = document.getElementById('auth-email')?.value.trim() || '';
  const password = document.getElementById('auth-password')?.value || '';
  const name = document.getElementById('auth-name')?.value.trim() || 'Couple';
  const fb = document.getElementById('auth-feedback');
  if (fb) { fb.textContent = ''; fb.className = ''; }
  if (!email || !password) { if (fb) { fb.textContent = 'Please enter email and password.'; fb.className = 'status-error'; } return; }
  try { if (authIsSignup) await signup(name, email, password); else await login(email, password); }
  catch (err) { if (fb) { fb.textContent = err.message || 'Auth failed.'; fb.className = 'status-error'; } }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.modal-backdrop').forEach(modal => {
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('is-open'); });
  });
});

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

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const inr = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Math.round(Number(n) || 0));

function showBanner(elId, type, msg) {
  const el = $(elId);
  if (!el) return;
  const cls = type === 'error' ? 'status-error' : (type === 'info' ? 'status-info' : 'status-success');
  el.innerHTML = `<div class="status-banner ${cls}">${esc(msg)}</div>`;
}

async function switchMode(mode) {
  if (!appState) {
    appState = getDefaultState();
  }
  appState.activeMode = mode === 'couple' ? 'couple' : 'guest';

  // Toggle views synchronously so the switch is immediate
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

  // Load couple data from backend when switching to couple dashboard (after UI toggle)
  if (mode === 'couple' && currentUser && authToken) {
    try {
      await loadAppState();
    } catch (err) {
      // Non-critical: couple view will show default/empty state
    }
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

async function persistState() {
  // Individual mutation functions now call the API directly.
  // This is kept as a no-op hook for future batch-sync if needed.
  if (!currentUser) return;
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

async function confirmSimulatedUpi() {
  if (!pendingUpiTx) return;
  try {
    const data = await api('/api/contribute/upi', {
      method: 'POST',
      body: JSON.stringify({
        goal_id: pendingUpiTx.goalId,
        guest_name: pendingUpiTx.guestName,
        guest_phone: '9999999999',
        amount: pendingUpiTx.amount,
        shagun_blessing: pendingUpiTx.message,
        payment_method: pendingUpiTx.paymentMethod,
      }),
    });
    const c = data.contribution;
    const mapped = {
      id: c.id, type: 'shagun', guestName: c.guest_name, city: c.guest_phone,
      targetId: c.goal_id, targetTitle: c.goal_title, amount: c.amount,
      paymentMethod: c.payment_method, brandId: '', brandStore: '', voucherCode: '',
      isGroup: pendingUpiTx.isGroup, groupLabel: pendingUpiTx.groupLabel, redeemed: false,
      message: c.blessing || pendingUpiTx.message, presetArt: 'idol',
      thankYouSent: c.thankYouSent || false,
      date: c.created_at || new Date().toLocaleDateString('en-IN'),
    };
    appState.contributions.unshift(mapped);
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
    appState.selectedWaEntryId = c.id;
    renderAll();
  } catch (err) {
    showBanner('modal-upi-status', 'error', err.message || 'UPI payment failed.');
  }
}

function renderBrandPartners() {
  const grid = $('brand-grid');
  if (!grid) return;
  const brands = appState?.brands || BRAND_PARTNERS;
  grid.innerHTML = brands.map(b => `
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
  const brand = (appState?.brands || BRAND_PARTNERS).find(b => b.id === appState.selectedBrandId) || (appState?.brands || BRAND_PARTNERS)[0];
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

async function handleVoucherSubmit(event) {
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
  try {
    const data = await api('/api/gifts/voucher', {
      method: 'POST',
      body: JSON.stringify({ brand: brand.name, guest_name: guestName, amount, message: (msgEl && msgEl.value.trim()) || '' }),
    });
    const c = data.data || data;
    const mapped = {
      id: c.id, type: 'voucher', guestName: c.guest_name || guestName, city: '',
      targetId: '', targetTitle: c.brand || brand.name, amount: c.amount || amount,
      paymentMethod: '', brandId: brand.id, brandStore: brand.name, voucherCode: c.voucher_code || `${brand.codePrefix}-2026-${Math.floor(1000 + Math.random() * 9000)}-IN`,
      isGroup, groupLabel: (splitNoteEl && splitNoteEl.value.trim()) || '', redeemed: false,
      message: c.message || (msgEl && msgEl.value.trim()) || '', presetArt: 'idol',
      thankYouSent: c.thankYouSent || false, date: c.created_at || new Date().toLocaleDateString('en-IN'),
    };
    appState.contributions.unshift(mapped);
    const codeEl = $('preview-voucher-code');
    if (codeEl) codeEl.textContent = mapped.voucherCode;
    showBanner('voucher-feedback', 'success', `Generated ${brand.name} gift card (${mapped.voucherCode}) for ${inr(amount)} and added to Aarav & Meera's vault!`);
    if (guestEl) guestEl.value = '';
    if (msgEl) msgEl.value = '';
    renderAll();
  } catch (err) {
    showBanner('voucher-feedback', 'error', err.message || 'Voucher purchase failed.');
  }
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

async function handlePhysicalGiftSubmit(event) {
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
  try {
    const fd = new FormData();
    fd.append('guest_name', guestName);
    fd.append('guest_phone', '9999999999');
    fd.append('gift_title', title);
    fd.append('brand_store', brandStore);
    fd.append('blessing_note', message);
    if (fileEl && fileEl.files[0]) fd.append('photo', fileEl.files[0]);
    const data = await api('/api/gifts/upload-physical', { method: 'POST', body: fd, headers: {} });
    const c = data.data || data;
    const mapped = {
      id: c.id, type: 'physical', guestName: c.guest_name, city: c.guest_phone,
      targetId: '', targetTitle: c.gift_title || title, amount: c.amount || value,
      paymentMethod: '', brandId: '', brandStore: c.brand_store || brandStore, voucherCode: '',
      isGroup: false, groupLabel: '', redeemed: false,
      message: c.blessing_note || message, presetArt: presetArt,
      thankYouSent: c.thankYouSent || false, photoUrl: c.photo_url || '',
      date: c.uploaded_at || c.created_at || new Date().toLocaleDateString('en-IN'),
    };
    appState.contributions.unshift(mapped);
    showBanner('phys-feedback', 'success', `Logged "${title}" on Aarav & Meera's Physical Gift Wall & Aashirwad Guestbook!`);
    if (titleEl) titleEl.value = '';
    if (brandEl) brandEl.value = '';
    if (guestEl) guestEl.value = '';
    if (noteEl) noteEl.value = '';
    if (fileEl) fileEl.value = '';
    updatePhysicalPresetPreview(presetArt);
    renderAll();
  } catch (err) {
    showBanner('phys-feedback', 'error', err.message || 'Physical gift upload failed.');
  }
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

async function addCoupleGoal(event) {
  event.preventDefault();
  const titleEl = $('cg-title');
  const catEl = $('cg-target');
  const savedEl = $('cg-saved');
  const title = titleEl ? titleEl.value.trim() : '';
  const target = Number(catEl ? catEl.value : 0);
  const saved = Number(savedEl ? savedEl.value : 0);
  if (!title || target < 5000) return;
  try {
    await api('/api/goals', {
      method: 'POST',
      body: JSON.stringify({ title, category: 'Future & Renovations', target_amount: target, image_url: null }),
    });
    if (titleEl) titleEl.value = '';
    toggleAddGoalPanel();
    await loadAppState();
  } catch (err) {
    showBanner('add-goal-wrap', 'error', err.message || 'Failed to add goal.');
  }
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

async function addCoupleSavings(goalId, amount) {
  try {
    const goal = appState.goals.find(g => g.id === goalId);
    const newSaved = Number(goal?.coupleSaved || 0) + amount;
    await api(`/api/goals/${goalId}`, {
      method: 'PUT',
      body: JSON.stringify({ couple_saved: newSaved }),
    });
    await loadAppState();
  } catch (err) {
    showBanner('couple-goals-grid', 'error', err.message || 'Failed to add savings.');
  }
}

async function toggleGoalAchieved(goalId) {
  try {
    const goal = appState.goals.find(g => g.id === goalId);
    if (!goal) return;
    const nextAchieved = !goal.achieved;
    await api(`/api/goals/${goalId}`, {
      method: 'PUT',
      body: JSON.stringify({ achieved: nextAchieved, couple_saved: goal.coupleSaved }),
    });
    await loadAppState();
  } catch (err) {
    showBanner('couple-goals-grid', 'error', err.message || 'Failed to update goal.');
  }
}

async function updateGoalMilestoneNote(goalId, note) {
  const goal = appState.goals.find(g => g.id === goalId);
  if (!goal) return;
  goal.milestoneNote = note;
  renderGuestGoals();
  try {
    await api(`/api/goals/${goalId}`, {
      method: 'PUT',
      body: JSON.stringify({ milestoneNote: note, couple_saved: goal.coupleSaved }),
    });
  } catch (err) { /* non-critical */ }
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

async function toggleWhatsappSent() {
  const c = appState.contributions.find(x => x.id === appState.selectedWaEntryId);
  if (!c) return;
  c.thankYouSent = !c.thankYouSent;
  renderAll();
  try {
    await api(`/api/contributions/${c.id}/thank-you`, { method: 'POST' });
  } catch (err) { /* non-critical */ }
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

async function toggleVoucherRedeemed(id) {
  const c = appState.contributions.find(x => x.id === id);
  if (!c) return;
  try {
    await api(`/api/vouchers/${id}/redeem`, { method: 'POST' });
    c.redeemed = !c.redeemed;
    renderVouchersVault();
  } catch (err) { /* non-critical */ }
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

async function exportCoupleCsv() {
  try {
    const res = await fetch(`${API_BASE}/api/export/csv`, {
      headers: authToken ? { 'Authorization': `Bearer ${authToken}` } : {},
    });
    if (!res.ok) throw new Error('Export failed');
    const blob = await res.blob();
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u; a.download = 'aarav-meera-shagun-registry.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(u), 500);
  } catch (err) {
    showBanner('couple-ledger-body', 'error', err.message || 'Export failed.');
  }
}

async function resetCoupleData() {
  if (!confirm('Reset all demo data? Your changes will be lost.')) return;
  try {
    await api('/api/user/reset-data', { method: 'POST' });
    appState = getDefaultState();
    appState.activeMode = 'couple';
    renderAll();
    showBanner('couple-ledger-body', 'info', 'Data reset to defaults.');
  } catch (err) {
    showBanner('couple-ledger-body', 'error', err.message || 'Reset failed.');
  }
}

async function initApp() {
  const slider = $('savings-slider');
  const num = $('savings-number');
  if (slider) slider.value = Math.min(150000, appState?.monthlySavingsGoal || 45000);
  if (num) num.value = appState?.monthlySavingsGoal || 45000;

  if (currentUser && authToken) {
    try {
      // Restore the session from the backend instead of trusting localStorage alone
      await api('/api/auth/me');
      await loadAppState();
      await switchMode('couple');
    } catch (err) {
      logout();
      await switchMode('guest');
    }
  } else {
    appState = getDefaultState();
    await switchMode('guest');
  }
}

document.addEventListener('DOMContentLoaded', initApp);
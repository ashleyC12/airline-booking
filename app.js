const FLIGHTS = [
  { id: 1, airline: 'SkyWay Air', emoji: '🛫', color: '#dbeafe', from: 'JFK', to: 'LHR', depart: '08:15', arrive: '20:30', duration: '7h 15m', stops: 0, price: 489 },
  { id: 2, airline: 'Atlantic Plus', emoji: '🌊', color: '#d1fae5', from: 'JFK', to: 'LHR', depart: '11:45', arrive: '23:10', duration: '7h 25m', stops: 0, price: 529 },
  { id: 3, airline: 'Global Wings', emoji: '🌍', color: '#fef3c7', from: 'JFK', to: 'LHR', depart: '14:00', arrive: '08:20+1', duration: '9h 20m', stops: 1, price: 342 },
  { id: 4, airline: 'PolarJet', emoji: '❄️', color: '#ede9fe', from: 'JFK', to: 'CDG', depart: '09:30', arrive: '22:45', duration: '8h 15m', stops: 0, price: 612 },
  { id: 5, airline: 'SkyWay Air', emoji: '🛫', color: '#dbeafe', from: 'JFK', to: 'CDG', depart: '16:20', arrive: '07:05+1', duration: '9h 45m', stops: 1, price: 398 },
  { id: 6, airline: 'Eastern Skies', emoji: '🌏', color: '#fee2e2', from: 'LAX', to: 'NRT', depart: '12:00', arrive: '16:30+1', duration: '11h 30m', stops: 0, price: 789 },
  { id: 7, airline: 'Pacific Air', emoji: '🐋', color: '#d1fae5', from: 'LAX', to: 'NRT', depart: '23:50', arrive: '05:20+2', duration: '12h 30m', stops: 1, price: 534 },
  { id: 8, airline: 'Desert Wings', emoji: '🏜️', color: '#fef3c7', from: 'JFK', to: 'DXB', depart: '22:00', arrive: '18:30+1', duration: '12h 30m', stops: 0, price: 874 },
  { id: 9, airline: 'Global Wings', emoji: '🌍', color: '#fef3c7', from: 'MIA', to: 'LHR', depart: '19:15', arrive: '09:00+1', duration: '9h 45m', stops: 0, price: 558 },
  { id: 10, airline: 'SkyWay Air', emoji: '🛫', color: '#dbeafe', from: 'SFO', to: 'LHR', depart: '15:30', arrive: '11:45+1', duration: '10h 15m', stops: 0, price: 671 },
  { id: 11, airline: 'Southern Cross', emoji: '✨', color: '#ede9fe', from: 'LAX', to: 'SYD', depart: '22:30', arrive: '08:00+2', duration: '15h 30m', stops: 0, price: 1089 },
  { id: 12, airline: 'Atlantic Plus', emoji: '🌊', color: '#d1fae5', from: 'ORD', to: 'LHR', depart: '17:40', arrive: '07:55+1', duration: '8h 15m', stops: 0, price: 501 },
];

const USERS = {
  'dev@skyway.com': {
    password: 'dev123', name: 'Dev User', initials: 'DV',
    tier: 'developer', tierLabel: 'DEV', avatarColor: '#5b21b6', discount: 0.20,
    perks: ['All Features Unlocked', 'No Fare Restrictions', 'Priority Support', 'Admin Access'],
    bannerBg: '#ede9fe', bannerColor: '#5b21b6',
  },
  'gold@skyway.com': {
    password: 'gold123', name: 'Alex Johnson', initials: 'AJ',
    tier: 'gold', tierLabel: 'GOLD', avatarColor: '#d97706', discount: 0.15,
    perks: ['Lounge Access', 'Priority Boarding', 'Extra Baggage', '+500 Bonus Miles'],
    bannerBg: '#fef3c7', bannerColor: '#92400e',
  },
  'silver@skyway.com': {
    password: 'silver123', name: 'Sam Williams', initials: 'SW',
    tier: 'silver', tierLabel: 'SILVER', avatarColor: '#6b7280', discount: 0.08,
    perks: ['Priority Check-in', 'Extra Baggage', '+200 Bonus Miles'],
    bannerBg: '#f3f4f6', bannerColor: '#374151',
  },
  'bronze@skyway.com': {
    password: 'bronze123', name: 'Jordan Lee', initials: 'JL',
    tier: 'bronze', tierLabel: 'BRONZE', avatarColor: '#b45309', discount: 0.03,
    perks: ['Member Fares', '+50 Bonus Miles'],
    bannerBg: '#fef3c7', bannerColor: '#78350f',
  },
};

let currentFlights = [];
let selectedFlight = null;
let passengers = 1;
let sortBy = 'price';
let currentUser = null;

// ─── Init ────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const today = new Date();
  const dep = new Date(today); dep.setDate(today.getDate() + 7);
  const ret = new Date(today); ret.setDate(today.getDate() + 14);
  document.getElementById('depart').value = formatDate(dep);
  document.getElementById('return').value = formatDate(ret);

  document.getElementById('searchBtn').addEventListener('click', doSearch);
  document.getElementById('swapBtn').addEventListener('click', swapAirports);
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('successClose').addEventListener('click', closeSuccess);
  document.getElementById('bookingForm').addEventListener('submit', confirmBooking);
  document.getElementById('priceFilter').addEventListener('input', applyFilters);
  document.getElementById('nonStop').addEventListener('change', applyFilters);
  document.getElementById('oneStop').addEventListener('change', applyFilters);
  document.getElementById('cardNumber').addEventListener('input', formatCard);

  // Auth
  document.getElementById('signInBtn').addEventListener('click', openSignIn);
  document.getElementById('signOutBtn').addEventListener('click', signOut);
  document.getElementById('signInClose').addEventListener('click', closeSignIn);
  document.getElementById('signInForm').addEventListener('submit', handleSignIn);
  document.getElementById('signInOverlay').addEventListener('click', e => {
    if (e.target === document.getElementById('signInOverlay')) closeSignIn();
  });
  document.querySelectorAll('.demo-card').forEach(card => {
    card.addEventListener('click', () => {
      document.getElementById('siEmail').value = card.dataset.email;
      document.getElementById('siPassword').value = card.dataset.pass;
      document.getElementById('siError').style.display = 'none';
    });
  });

  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelector('.return-field').style.display =
        tab.dataset.tab === 'oneway' ? 'none' : 'flex';
    });
  });

  document.querySelectorAll('.sort-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      sortBy = btn.dataset.sort;
      renderFlights(currentFlights);
    });
  });

  document.getElementById('modalOverlay').addEventListener('click', e => {
    if (e.target === document.getElementById('modalOverlay')) closeModal();
  });

  initLaunchDarkly();
  initNav();
  initCarousel();
  loadDealImages();

  document.querySelectorAll('.dest-tag').forEach(tag => {
    tag.addEventListener('click', () => {
      document.getElementById('from').value = tag.dataset.from;
      document.getElementById('to').value   = tag.dataset.to;
      document.getElementById('searchBtn').click();
    });
  });
});

// ─── LaunchDarkly ────────────────────────────────────────
const LD_CLIENT_ID = '6a5563d8f57b9e0a7fcd3749';
let ldClient = null;
const HERO_DEFAULT_IMAGE = 'https://images.pexels.com/photos/1285625/pexels-photo-1285625.jpeg?auto=compress&cs=tinysrgb&w=1920';
let ldFlags = {
  'summer-sale-banner': true,
  'deals-carousel':     true,
  'members-tab':        true,
  'booking-enabled':    true,
  'member-discounts':   true,
  'hero-image':         HERO_DEFAULT_IMAGE,
};

async function initLaunchDarkly() {
  const context = { kind: 'user', key: 'anonymous', anonymous: true };
  ldClient = LDClient.initialize(LD_CLIENT_ID, context);

  try {
    await ldClient.waitForInitialization(5);
  } catch (e) {
    console.warn('LaunchDarkly: using defaults', e);
    return;
  }

  readAllFlags();
  applyFlags();

  ldClient.on('change', changes => {
    Object.keys(changes).forEach(key => { ldFlags[key] = changes[key].current; });
    applyFlags();
    if (currentFlights.length) renderFlights(currentFlights);
  });
}

function readAllFlags() {
  ldFlags['summer-sale-banner'] = ldClient.variation('summer-sale-banner', true);
  ldFlags['deals-carousel']     = ldClient.variation('deals-carousel',     true);
  ldFlags['members-tab']        = ldClient.variation('members-tab',        true);
  ldFlags['booking-enabled']    = ldClient.variation('booking-enabled',    true);
  ldFlags['member-discounts']   = ldClient.variation('member-discounts',   true);
  ldFlags['hero-image']         = ldClient.variation('hero-image',         HERO_DEFAULT_IMAGE);
}

function applyFlags() {
  const promoBadge  = document.querySelector('.hero-promo-badge');
  const dealsEl     = document.querySelector('.deals-section');
  const membersLink = document.querySelector('[data-tab="members"]');
  const heroEl      = document.querySelector('.hero');

  if (promoBadge)  promoBadge.style.display       = ldFlags['summer-sale-banner'] ? '' : 'none';
  if (dealsEl)     dealsEl.style.display           = ldFlags['deals-carousel']     ? '' : 'none';
  if (membersLink) membersLink.style.display       = ldFlags['members-tab']        ? '' : 'none';
  if (heroEl)      heroEl.style.backgroundImage    = `url('${ldFlags['hero-image']}')`;
}

function ldIdentify(user) {
  if (!ldClient) return;
  const ctx = user
    ? { kind: 'user', key: user.email, name: user.name, tier: user.tier }
    : { kind: 'user', key: 'anonymous', anonymous: true };
  ldClient.identify(ctx).then(() => { readAllFlags(); applyFlags(); });
}

// ─── Member Data ─────────────────────────────────────────
const MEMBER_DATA = {
  developer: {
    points: 125000, tierMiles: '∞', flightsTaken: 47, memberSince: 'Jan 2020',
    nextTier: null, pointsToNext: null,
    gradient: 'linear-gradient(135deg,#4c1d95,#6d28d9)',
    activity: [
      { date: 'May 15, 2026', route: 'JFK → LHR', pts: '+4,890' },
      { date: 'Apr 22, 2026', route: 'LAX → NRT', pts: '+7,890' },
      { date: 'Mar 10, 2026', route: 'SFO → CDG', pts: '+5,500' },
      { date: 'Feb 01, 2026', route: 'JFK → DXB', pts: '+8,740' },
    ],
    offers: [
      { icon: '✈', title: 'Complimentary Upgrade', desc: 'Free business class on any route', tag: 'DEV EXCLUSIVE' },
      { icon: '🛋', title: 'Unlimited Lounge Access', desc: 'All partner lounges worldwide', tag: 'ACTIVE' },
      { icon: '🏷', title: '20% Off Every Booking', desc: 'Maximum discount, always applied', tag: 'ALWAYS ON' },
      { icon: '📞', title: 'Priority Concierge', desc: 'Dedicated 24/7 support line', tag: 'ACTIVE' },
    ],
    perks: ['Business class upgrades', 'Unlimited lounge access', '20% discount on all routes', 'Priority concierge', 'No fare restrictions', 'Admin dashboard access'],
  },
  gold: {
    points: 85000, tierMiles: '50,000', flightsTaken: 28, memberSince: 'Mar 2022',
    nextTier: 'Developer', pointsToNext: 40000, totalNeeded: 125000,
    gradient: 'linear-gradient(135deg,#92400e,#d97706)',
    activity: [
      { date: 'May 10, 2026', route: 'JFK → CDG', pts: '+3,980' },
      { date: 'Apr 05, 2026', route: 'MIA → LHR', pts: '+5,580' },
      { date: 'Feb 18, 2026', route: 'ORD → LHR', pts: '+5,010' },
    ],
    offers: [
      { icon: '🏷', title: '15% Off International', desc: 'On all international bookings', tag: 'GOLD PERK' },
      { icon: '2×', title: 'Double Points June', desc: 'Earn 2× every weekend in June', tag: 'LIMITED' },
      { icon: '🛋', title: 'Lounge Day Pass ×3', desc: '3 complimentary lounge passes', tag: 'ACTIVE' },
      { icon: '⬆', title: 'Seat Upgrade Voucher', desc: 'One free premium economy upgrade', tag: 'NEW' },
    ],
    perks: ['15% discount on bookings', 'Lounge access (3 passes)', 'Priority boarding', 'Extra baggage allowance', '+500 bonus miles per flight'],
  },
  silver: {
    points: 32500, tierMiles: '25,000', flightsTaken: 14, memberSince: 'Jun 2023',
    nextTier: 'Gold', pointsToNext: 52500, totalNeeded: 85000,
    gradient: 'linear-gradient(135deg,#374151,#6b7280)',
    activity: [
      { date: 'May 02, 2026', route: 'LAX → NRT', pts: '+5,340' },
      { date: 'Mar 20, 2026', route: 'JFK → LHR', pts: '+3,420' },
      { date: 'Jan 14, 2026', route: 'SFO → LHR', pts: '+6,710' },
    ],
    offers: [
      { icon: '🏷', title: '8% Off Select Routes', desc: 'European & Asian routes', tag: 'SILVER PERK' },
      { icon: '🧳', title: 'Extra Baggage', desc: '1 extra checked bag per flight', tag: 'ACTIVE' },
      { icon: '🏨', title: 'Hotel Partner Deals', desc: '12% off at 500+ partner hotels', tag: 'NEW' },
    ],
    perks: ['8% discount on select routes', 'Priority check-in', 'Extra baggage allowance', '+200 bonus miles per flight'],
  },
  bronze: {
    points: 8200, tierMiles: '5,000', flightsTaken: 4, memberSince: 'Feb 2025',
    nextTier: 'Silver', pointsToNext: 24300, totalNeeded: 32500,
    gradient: 'linear-gradient(135deg,#78350f,#b45309)',
    activity: [
      { date: 'Apr 12, 2026', route: 'JFK → CDG', pts: '+3,980' },
      { date: 'Feb 28, 2026', route: 'ORD → LHR', pts: '+5,010' },
    ],
    offers: [
      { icon: '🏷', title: '3% Member Fare', desc: 'Member pricing on all routes', tag: 'MEMBER PERK' },
      { icon: '⭐', title: 'Bonus Miles Promo', desc: '500 bonus miles on next booking', tag: 'LIMITED' },
    ],
    perks: ['3% discount on bookings', 'Member-only fares', '+50 bonus miles per flight'],
  },
};

// ─── Nav / Tab Switching ──────────────────────────────────
function initNav() {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      switchTab(link.dataset.tab);
    });
  });
}

function switchTab(tab) {
  document.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active', l.dataset.tab === tab));

  const hero     = document.querySelector('.hero');
  const deals    = document.querySelector('.deals-section');
  const results  = document.getElementById('resultsSection');
  const members  = document.getElementById('membersSection');
  const tierBnr  = document.getElementById('tierBanner');

  if (tab === 'members') {
    hero.style.display    = 'none';
    deals.style.display   = 'none';
    results.style.display = 'none';
    if (tierBnr) tierBnr.style.display = 'none';
    members.style.display = 'block';
    renderMemberDashboard();
  } else {
    hero.style.display    = '';
    deals.style.display   = '';
    members.style.display = 'none';
    if (tierBnr) tierBnr.style.display = '';
  }
}

// ─── Member Dashboard ─────────────────────────────────────
function renderMemberDashboard() {
  const gate = document.getElementById('membersGate');
  const dash = document.getElementById('membersDash');

  if (!currentUser) {
    gate.style.display = 'block';
    dash.style.display = 'none';
    return;
  }

  gate.style.display = 'none';
  dash.style.display = 'block';

  const data = MEMBER_DATA[currentUser.tier];
  if (!data) return;

  // Hero card
  const heroCard = document.getElementById('memberHeroCard');
  heroCard.style.background = data.gradient;

  const avatar = document.getElementById('memberBigAvatar');
  avatar.textContent        = currentUser.initials;
  avatar.style.background   = 'rgba(255,255,255,0.2)';

  document.getElementById('memberFullName').textContent  = currentUser.name;
  document.getElementById('memberSince').textContent     = `Member since ${data.memberSince}`;

  const badge2 = document.getElementById('memberTierBadge2');
  badge2.textContent = currentUser.tierLabel;
  badge2.className   = `tier-badge tier-${currentUser.tier}`;

  document.getElementById('memberPointsNum').textContent = data.points.toLocaleString();

  // Tier progress bar
  const wrap = document.getElementById('tierProgressWrap');
  if (data.nextTier) {
    const pct = Math.round(((data.totalNeeded - data.pointsToNext) / data.totalNeeded) * 100);
    wrap.innerHTML = `
      <div class="tier-progress-bar-wrap">
        <div class="tier-progress-label">${data.pointsToNext.toLocaleString()} pts to ${data.nextTier}</div>
        <div class="tier-progress-track"><div class="tier-progress-fill" style="width:${pct}%"></div></div>
        <div class="tier-progress-sub">${pct}% of the way there</div>
      </div>`;
  } else {
    wrap.innerHTML = `<div class="tier-progress-sub" style="opacity:0.7;font-size:0.82rem">✦ Highest tier — all perks unlocked</div>`;
  }

  // Stats row
  document.getElementById('memberStatsRow').innerHTML = [
    { icon: '⭐', num: data.points.toLocaleString(), label: 'Points Balance' },
    { icon: '✈', num: data.flightsTaken, label: 'Flights Taken' },
    { icon: '🗺', num: data.tierMiles, label: 'Tier Miles' },
    { icon: '🏷', num: `${Math.round(currentUser.discount * 100)}%`, label: 'Your Discount' },
  ].map(s => `
    <div class="stat-card">
      <div class="stat-card-icon">${s.icon}</div>
      <div class="stat-card-num">${s.num}</div>
      <div class="stat-card-label">${s.label}</div>
    </div>`).join('');

  // Offers
  document.getElementById('offersGrid').innerHTML = data.offers.map(o => `
    <div class="offer-card">
      <div class="offer-card-top">
        <span class="offer-icon">${o.icon}</span>
        <span class="offer-tag">${o.tag}</span>
      </div>
      <div class="offer-title">${o.title}</div>
      <div class="offer-desc">${o.desc}</div>
    </div>`).join('');

  // Activity
  document.getElementById('activityList').innerHTML = data.activity.map(a => `
    <div class="activity-row">
      <div><div class="activity-route">${a.route}</div><div class="activity-date">${a.date}</div></div>
      <div style="color:var(--muted);font-size:0.78rem">Completed</div>
      <div class="activity-pts">${a.pts}</div>
    </div>`).join('');

  // Frequent flyer card
  document.getElementById('ffCard').innerHTML = `
    <div class="ff-card-header" style="background:${data.gradient}">${currentUser.tierLabel} Status — Frequent Flyer Benefits</div>
    ${data.perks.map(p => `<div class="ff-perk-row"><span class="ff-check">✓</span><span>${p}</span></div>`).join('')}
  `;
}

// ─── Deal Images (Wikipedia) ─────────────────────────────
function loadDealImages() {
  document.querySelectorAll('.deal-card[data-wiki]').forEach(card => {
    const article = card.dataset.wiki;
    const imgEl   = card.querySelector('.deal-img');
    fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(article)}`)
      .then(r => r.json())
      .then(data => {
        const src = data.originalimage?.source || data.thumbnail?.source;
        if (src) {
          imgEl.style.backgroundImage = `url('${src}')`;
          imgEl.style.backgroundSize  = 'cover';
          imgEl.style.backgroundPosition = 'center';
        }
      })
      .catch(() => {});
  });
}

// ─── Carousel ────────────────────────────────────────────
function initCarousel() {
  const track  = document.getElementById('carouselTrack');
  const prev   = document.getElementById('carouselPrev');
  const next   = document.getElementById('carouselNext');
  const dotsEl = document.getElementById('carouselDots');
  const cards  = track.querySelectorAll('.deal-card');

  const CARD_W = 220 + 20; // card width + gap
  const visible = Math.floor(track.parentElement.offsetWidth / CARD_W) || 3;
  const maxIdx = Math.max(0, cards.length - visible);
  let current = 0;

  // build dots
  const totalDots = maxIdx + 1;
  for (let i = 0; i < totalDots; i++) {
    const dot = document.createElement('button');
    dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goTo(i));
    dotsEl.appendChild(dot);
  }

  function goTo(idx) {
    current = Math.max(0, Math.min(idx, maxIdx));
    track.style.transform = `translateX(-${current * CARD_W}px)`;
    dotsEl.querySelectorAll('.carousel-dot').forEach((d, i) =>
      d.classList.toggle('active', i === current)
    );
    prev.disabled = current === 0;
    next.disabled = current === maxIdx;
  }

  prev.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current + 1));
  goTo(0);

  // wire up deal card clicks
  cards.forEach(card => {
    card.addEventListener('click', () => {
      const fromEl = document.getElementById('from');
      const toEl   = document.getElementById('to');
      if ([...fromEl.options].some(o => o.value === card.dataset.from))
        fromEl.value = card.dataset.from;
      if ([...toEl.options].some(o => o.value === card.dataset.to))
        toEl.value = card.dataset.to;
      document.getElementById('searchBtn').click();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

// ─── Auth ────────────────────────────────────────────────
function openSignIn() {
  document.getElementById('siEmail').value = '';
  document.getElementById('siPassword').value = '';
  document.getElementById('siError').style.display = 'none';
  document.getElementById('signInOverlay').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeSignIn() {
  document.getElementById('signInOverlay').style.display = 'none';
  document.body.style.overflow = '';
}

function handleSignIn(e) {
  e.preventDefault();
  const email = document.getElementById('siEmail').value.trim().toLowerCase();
  const pass  = document.getElementById('siPassword').value;
  const user  = USERS[email];

  if (!user || user.password !== pass) {
    document.getElementById('siError').style.display = 'block';
    return;
  }

  currentUser = { ...user, email };
  closeSignIn();
  updateHeaderForUser();
  showTierBanner();
  ldIdentify(currentUser);
  if (currentFlights.length) renderFlights(currentFlights);
  if (document.getElementById('membersSection').style.display !== 'none') renderMemberDashboard();
}

function signOut() {
  currentUser = null;
  document.getElementById('signInBtn').style.display = '';
  document.getElementById('userChip').style.display = 'none';
  removeTierBanner();
  ldIdentify(null);
  if (currentFlights.length) renderFlights(currentFlights);
  if (document.getElementById('membersSection').style.display !== 'none') renderMemberDashboard();
}

function updateHeaderForUser() {
  document.getElementById('signInBtn').style.display = 'none';

  const chip = document.getElementById('userChip');
  chip.style.display = 'flex';

  const avatar = document.getElementById('userAvatar');
  avatar.textContent = currentUser.initials;
  avatar.style.background = currentUser.avatarColor;

  document.getElementById('userName').textContent = currentUser.name;

  const badge = document.getElementById('userTierBadge');
  badge.textContent = currentUser.tierLabel;
  badge.className = `tier-badge tier-${currentUser.tier}`;
}

function showTierBanner() {
  removeTierBanner();
  const u = currentUser;
  const banner = document.createElement('div');
  banner.className = 'tier-banner';
  banner.id = 'tierBanner';
  banner.innerHTML = `
    <div class="tier-banner-inner" style="background:${u.bannerBg};color:${u.bannerColor}">
      <span class="tier-badge tier-${u.tier}">${u.tierLabel}</span>
      <strong>${u.name}</strong> — ${Math.round(u.discount * 100)}% member discount applied
      <div class="perks-list">
        ${u.perks.map(p => `<span>${p}</span>`).join('')}
      </div>
    </div>
  `;
  const results = document.getElementById('resultsSection');
  results.parentNode.insertBefore(banner, results);
}

function removeTierBanner() {
  const old = document.getElementById('tierBanner');
  if (old) old.remove();
}

// ─── Search ──────────────────────────────────────────────
function doSearch() {
  const from = document.getElementById('from').value;
  const to   = document.getElementById('to').value;
  passengers = parseInt(document.getElementById('passengers').value);

  const btn = document.getElementById('searchBtn');
  btn.textContent = 'Searching…';
  btn.disabled = true;

  setTimeout(() => {
    btn.textContent = 'Search Flights';
    btn.disabled = false;

    let results = FLIGHTS.filter(f => f.from === from && f.to === to);
    if (results.length === 0) {
      results = FLIGHTS.filter(f => f.from === from).slice(0, 4);
      if (results.length === 0) results = FLIGHTS.slice(0, 4);
      results = results.map(f => ({ ...f, to, price: f.price + Math.floor(Math.random() * 200) }));
    }

    currentFlights = results;
    buildAirlineFilters(results);
    applyFilters();
    showResults(from, to);
    if (currentUser) showTierBanner();
  }, 800);
}

function showResults(from, to) {
  const section = document.getElementById('resultsSection');
  section.style.display = 'block';
  section.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const fromLabel = document.getElementById('from').options[document.getElementById('from').selectedIndex].text;
  const toLabel   = document.getElementById('to').options[document.getElementById('to').selectedIndex].text;
  document.getElementById('resultsTitle').textContent = `${fromLabel} → ${toLabel}`;
  document.getElementById('resultsSubtitle').textContent =
    `${currentFlights.length} flights found · ${passengers} passenger${passengers > 1 ? 's' : ''}` +
    (currentUser ? ` · ${Math.round(currentUser.discount * 100)}% member discount applied` : '');
}

// ─── Filters ─────────────────────────────────────────────
function buildAirlineFilters(flights) {
  const airlines = [...new Set(flights.map(f => f.airline))];
  const container = document.getElementById('airlineFilters');
  container.innerHTML = airlines.map(a =>
    `<label><input type="checkbox" class="airline-filter" value="${a}" checked /> ${a}</label>`
  ).join('');
  container.querySelectorAll('.airline-filter').forEach(cb =>
    cb.addEventListener('change', applyFilters)
  );
}

function applyFilters() {
  const maxPrice = parseInt(document.getElementById('priceFilter').value);
  document.getElementById('priceDisplay').textContent = `Up to $${maxPrice}`;

  const nonStop = document.getElementById('nonStop').checked;
  const oneStop = document.getElementById('oneStop').checked;
  const selectedAirlines = [...document.querySelectorAll('.airline-filter:checked')].map(c => c.value);

  const filtered = currentFlights.filter(f => {
    if (f.price > maxPrice) return false;
    if (f.stops === 0 && !nonStop) return false;
    if (f.stops === 1 && !oneStop) return false;
    if (!selectedAirlines.includes(f.airline)) return false;
    return true;
  });

  renderFlights(filtered);
}

// ─── Render ──────────────────────────────────────────────
function discountedPrice(base) {
  if (!currentUser || !ldFlags['member-discounts']) return base;
  return Math.round(base * (1 - currentUser.discount));
}

function renderFlights(flights) {
  const sorted = [...flights].sort((a, b) => {
    const pa = discountedPrice(a.price), pb = discountedPrice(b.price);
    if (sortBy === 'price') return pa - pb;
    if (sortBy === 'duration') return parseDuration(a.duration) - parseDuration(b.duration);
    if (sortBy === 'departure') return a.depart.localeCompare(b.depart);
    return 0;
  });

  const cheapestDiscounted = Math.min(...sorted.map(f => discountedPrice(f.price)));
  const list = document.getElementById('flightList');

  if (sorted.length === 0) {
    list.innerHTML = `<div style="padding:40px;text-align:center;color:var(--muted);background:#fff;border-radius:12px;">
      No flights match your filters. Try adjusting price or stops.
    </div>`;
    return;
  }

  list.innerHTML = sorted.map(f => {
    const base = f.price;
    const disc = discountedPrice(base);
    const isBest = disc === cheapestDiscounted;
    const hasDiscount = currentUser && disc < base;
    const perkItems = currentUser
      ? currentUser.perks.map(p => `<span class="perk-item">${p}</span>`).join('')
      : '';

    return `
    <div class="flight-card" style="${currentUser ? `border-color:transparent` : ''}">
      <div>
        <div class="airline-logo" style="background:${f.color}">${f.emoji}</div>
        <div class="airline-name">${f.airline}</div>
      </div>

      <div class="flight-times" style="flex:1;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:12px;flex:1">
          <div class="time-block">
            <div class="time">${f.depart}</div>
            <div class="airport">${f.from}</div>
          </div>
          <div class="duration-line">
            <div class="duration-txt">${f.duration}</div>
            <div class="line"></div>
            <span class="stops-badge ${f.stops === 0 ? 'nonstop' : 'one-stop'}">
              ${f.stops === 0 ? 'Nonstop' : '1 Stop'}
            </span>
          </div>
          <div class="time-block">
            <div class="time">${f.arrive}</div>
            <div class="airport">${f.to}</div>
          </div>
        </div>
        ${perkItems ? `<div class="member-perks">${perkItems}</div>` : ''}
      </div>

      <div class="flight-price">
        ${isBest ? '<div class="best-value">Best Value</div>' : ''}
        ${hasDiscount ? `<span class="member-discount-badge">${Math.round(currentUser.discount * 100)}% off</span><span class="price-original">$${(base * passengers).toLocaleString()}</span>` : ''}
        <div class="price">$${(disc * passengers).toLocaleString()}</div>
        <div class="per-person">${passengers > 1 ? `$${disc} per person` : 'per person'}</div>
        ${ldFlags['booking-enabled']
          ? `<button class="btn-primary book-btn" onclick="openBooking(${f.id})">Select</button>`
          : `<button class="btn-primary book-btn" disabled style="opacity:0.45;cursor:not-allowed">Unavailable</button>`}
      </div>
    </div>`;
  }).join('');
}

// ─── Booking Modal ───────────────────────────────────────
function openBooking(id) {
  selectedFlight = FLIGHTS.find(f => f.id === id) || currentFlights.find(f => f.id === id);
  if (!selectedFlight) return;

  const base   = selectedFlight.price;
  const disc   = discountedPrice(base);
  const taxes  = Math.round(disc * 0.15);
  const total  = (disc + taxes) * passengers;
  const savings = currentUser ? (base - disc) * passengers : 0;

  document.getElementById('flightSummary').innerHTML = `
    ${selectedFlight.emoji} ${selectedFlight.airline} &nbsp;·&nbsp;
    ${selectedFlight.from} → ${selectedFlight.to} &nbsp;·&nbsp;
    ${selectedFlight.depart} – ${selectedFlight.arrive} &nbsp;·&nbsp;
    ${selectedFlight.stops === 0 ? 'Nonstop' : '1 Stop'}
    ${currentUser ? `&nbsp;·&nbsp;<span class="tier-badge tier-${currentUser.tier}">${currentUser.tierLabel}</span>` : ''}
  `;

  document.getElementById('priceBreakdown').innerHTML = `
    ${savings > 0 ? `<div class="row" style="color:var(--green)"><span>Member discount (${Math.round(currentUser.discount*100)}%)</span><span>−$${savings.toLocaleString()}</span></div>` : ''}
    <div class="row"><span>Base fare (×${passengers})</span><span>$${(disc * passengers).toLocaleString()}</span></div>
    <div class="row"><span>Taxes & fees</span><span>$${(taxes * passengers).toLocaleString()}</span></div>
    <div class="row total"><span>Total</span><span>$${total.toLocaleString()}</span></div>
  `;

  document.getElementById('modalOverlay').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modalOverlay').style.display = 'none';
  document.body.style.overflow = '';
}

function confirmBooking(e) {
  e.preventDefault();
  closeModal();

  const ref = 'SKY' + Math.random().toString(36).substring(2, 8).toUpperCase();
  document.getElementById('bookingRef').textContent = ref;
  document.getElementById('successDetails').textContent =
    `Your flight from ${selectedFlight.from} to ${selectedFlight.to} has been booked. ` +
    `A confirmation will be sent to your email.`;

  document.getElementById('successOverlay').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeSuccess() {
  document.getElementById('successOverlay').style.display = 'none';
  document.body.style.overflow = '';
  document.getElementById('bookingForm').reset();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ─── Helpers ─────────────────────────────────────────────
function swapAirports() {
  const fromEl = document.getElementById('from');
  const toEl   = document.getElementById('to');
  const fromOpts = [...fromEl.options].map(o => o.value);
  const toOpts   = [...toEl.options].map(o => o.value);
  if (toOpts.includes(fromEl.value) && fromOpts.includes(toEl.value)) {
    const tmp = toEl.value;
    toEl.value   = fromEl.value;
    fromEl.value = tmp;
  }
}

function formatDate(d) { return d.toISOString().split('T')[0]; }

function parseDuration(dur) {
  const [h, m] = dur.replace('h ', ':').replace('m', '').split(':').map(Number);
  return h * 60 + m;
}

function formatCard(e) {
  let v = e.target.value.replace(/\D/g, '').substring(0, 16);
  e.target.value = v.replace(/(.{4})/g, '$1 ').trim();
}

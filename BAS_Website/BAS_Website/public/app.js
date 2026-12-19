const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const MODS = {
  family:   { title: 'కుటుంబ సభ్యుల లిస్ట్', icon: '👨‍👩‍👧‍👦', type: 'family' },
  tree:     { title: 'వంశ వృక్షం', icon: '🌳', type: 'tree' },
  member:   { title: 'సభ్యత్వం', icon: '🪪', type: 'pay' },
  insure:   { title: 'ఇన్సూరెన్స్', icon: '🛡️', type: 'pay' },
  donate:   { title: 'డోనేషన్స్', icon: '🙏', type: 'pay' },
  katnalu:  { title: 'శుభకట్నాలు', icon: '🎁', type: 'katnalu' },
  biodata:  { title: 'పెళ్లి సంబంధాలు', icon: '💍', type: 'biodata' },
  board:    { title: 'ప్రజెంట్ బోర్డ్ ఆఫ్ డైరెక్టర్స్', icon: '🏛️', type: 'committee' },
  exboard:  { title: 'మాజీ బోర్డ్ ఆఫ్ డైరెక్టర్స్', icon: '📜', type: 'committee' },
  honor:    { title: 'గౌరవ కమిటీ సభ్యులు', icon: '🎖️', type: 'committee' },
  vcom:     { title: 'గ్రామ కమిటీలు', icon: '🏘️', type: 'committee' },
  core:     { title: 'కోర్ కమిటీ మెంబర్స్', icon: '⭐', type: 'committee' },
  history:  { title: 'చరిత్ర', icon: '📖', type: 'reader' },
  aims:     { title: 'ఆశయాలు', icon: '🎯', type: 'reader' },
  bylaw:    { title: 'సంఘము రూల్స్ (బైలా)', icon: '⚖️', type: 'reader' },
  gallery:  { title: 'ఫోటో గ్యాలరీ', icon: '🖼️', type: 'gallery' },
  fin:      { title: 'జమలు / ఖర్చులు / బ్యాలెన్స్ షీట్', icon: '💰', type: 'fin' }
};

const LIST_VIEWS = {
  memberlist:  { title: 'సభ్యత్వ లిస్ట్', icon: '📋', key: 'member' },
  insurelist:  { title: 'ఇన్సూరెన్స్ లిస్ట్', icon: '📋', key: 'insure' },
  donorlist:   { title: 'డోనర్స్ లిస్ట్', icon: '📋', key: 'donate' },
  katnalulist: { title: 'శుభకట్నాల లిస్ట్', icon: '📋', key: 'katnalu' }
};

const TILE_COLORS = ['#f15a22', '#14306b', '#138808', '#c026d3', '#0891b2', '#ca8a04', '#dc2626'];

const MEMBER_PLANS = [
  { id: 'annual', label: 'వార్షిక సభ్యత్వం (Annual)', amount: 500 },
  { id: 'life', label: 'ఆజీవ సభ్యత్వం (Lifetime)', amount: 2000 },
  { id: 'family', label: 'కుటుంబ సభ్యత్వం (Family)', amount: 5000 },
  { id: 'custom', label: 'ఇతర మొత్తం (Custom)', amount: '' }
];

const INSURE_PLANS = [
  { id: 'basic', label: 'సామాన్య ఆరోగ్య భద్రత (Basic)', amount: 1000 },
  { id: 'family', label: 'కుటుంబ రక్ష పాలసీ (Family Shield)', amount: 2500 },
  { id: 'life', label: 'జీవిత భద్రత పాలసీ (Life Cover)', amount: 5000 },
  { id: 'custom', label: 'ఇతర మొత్తం (Custom)', amount: '' }
];

const DONATE_PURPOSES = ['విద్య సహాయం', 'వైద్య సహాయం', 'అన్నదానం', 'కన్వెన్షన్ హాల్', 'సంస్థ అభివృద్ధి', 'సాధారణ విరాళం'];

let U = null;
let TOKEN = '';
let NEXT = 'home';
let CACHE = {};
let SETTINGS = {
  names: ['సుబ్బారాయుడు గారు', 'సూరిబాబు గారు', 'రామభద్రప్రసాద్ (ఆర్ బి ప్రసాద్)'],
  roles: ['ప్రెసిడెంట్', 'సెక్రటరీ', 'వెబ్‌సైట్ డిజైన్ డైరెక్షన్, కడియపులంక'],
  marquee: '',
  contact: '',
  address: '',
  socials: {
    whatsapp: 'https://wa.me/919000000000',
    youtube: 'https://www.youtube.com/',
    facebook: 'https://www.facebook.com/',
    instagram: 'https://www.instagram.com/'
  }
};
let PAY_DRAFT = null;
let TREE_STATE = { zoom: 1, collapsed: {}, highlightId: '' };
let GALLERY_STATE = { album: 'ALL', limit: 36, list: [] };
let READER_STATE = { history: 0, aims: 0, bylaw: 0 };
let SEE_MORE_SEVALU = false;
let HOME_MEDIA_TAB = 'events';
let VIDEO_TIMER = null;

const HOME_EVENTS = [
  {
    img: 'assets/event_samstha.jpg',
    tag: 'వార్షిక సమ్మేళనం',
    title: 'బొర్సు కుటుంబాల ఆత్మీయ సమ్మేళనం',
    desc: 'గోదావరి జిల్లాల కుటుంబాల ఐక్యతా వేడుక & పెద్దల ఆశీర్వచనాలు.'
  },
  {
    img: 'assets/event_seva.jpg',
    tag: 'సేవా కార్యక్రమం',
    title: 'విద్యా ప్రోత్సాహకాలు & స్కాలర్‌షిప్ పంపిణీ',
    desc: 'ప్రతిభావంతులైన విద్యార్థులకు పుస్తకాలు మరియు విద్యా సహాయం.'
  },
  {
    img: 'assets/heritage_royal.jpg',
    tag: 'వంశ వైభవం',
    title: 'బొర్సు క్షత్రియ వారసత్వ దినోత్సవం',
    desc: 'విజయనగర సామ్రాజ్య వీరత్వం మరియు పూర్వీకుల స్మరణ.'
  },
  {
    img: 'assets/convention.jpg',
    tag: 'BAS కన్వెన్షన్',
    title: 'బొర్సు ఆత్మీయ సంస్థ కన్వెన్షన్',
    desc: 'రిజిస్ట్రేషన్ నెం. 159/2012 ఆధ్వర్యంలో సాంస్కృతిక మరియు సామాజిక కార్యక్రమాలు.'
  }
];

const HOME_VIDEOS = [
  {
    thumb: 'assets/event_samstha.jpg',
    duration: '01:20',
    title: 'బొర్సు ఆత్మీయ సమ్మేళనం హైలైట్స్',
    desc: 'కుటుంబాల ఆత్మీయ కలయిక, దీప ప్రజ్వలన మరియు పెద్దల సందేశాలు.',
    slides: [
      { img: 'assets/ganesh.jpg', cap: '🙏 శ్రీ గణేశ ప్రార్థనతో వేడుకల శుభారంభం' },
      { img: 'assets/event_samstha.jpg', cap: '🎉 గోదావరి జిల్లాల బొర్సు కుటుంబాల ఐక్యత' },
      { img: 'assets/convention.jpg', cap: '🏛️ సమిష్టిగా ముందుకు — BAS కన్వెన్షన్' }
    ]
  },
  {
    thumb: 'assets/heritage_royal.jpg',
    duration: '01:45',
    title: 'బొర్సు వంశ చరిత్ర & క్షత్రియ వీరగాథ',
    desc: 'సూర్యవంశ మూలాలు, విజయనగర సైనిక వీరత్వం & గోదావరి ఐక్యత్వం.',
    slides: [
      { img: 'assets/heritage_royal.jpg', cap: '🦁 బొర్సు అంటే ధైర్యం, బలం మరియు ప్రేమకు మారు పేరు' },
      { img: 'assets/heritage_royal.jpg', cap: '⚔️ కృష్ణదేవరాయల ఆయుధదలంలో తలపట్టి యుద్ధ విజయం' },
      { img: 'assets/logo.jpg', cap: '🛡️ గోదావరి జిల్లాల్లో ఒకే గోత్రంతో తరతరాల ఐక్యత' }
    ]
  },
  {
    thumb: 'assets/event_seva.jpg',
    duration: '01:10',
    title: 'విద్యా & సామాజిక సేవా కార్యక్రమాలు',
    desc: 'విద్యార్థులకు పుస్తకాల పంపిణీ, వైద్య సహాయం మరియు గ్రామ కమిటీల సేవ.',
    slides: [
      { img: 'assets/event_seva.jpg', cap: '📚 విద్యార్థులకు స్కాలర్‌షిప్ & పుస్తకాల పంపిణీ' },
      { img: 'assets/event_samstha.jpg', cap: '🤝 పరస్పర సహకారంతో ముందుకు సాగే బొర్సు కుటుంబాలు' },
      { img: 'assets/logo.jpg', cap: '💛 బొర్సు ఆత్మీయ సంస్థ — రిజిస్ట్రేషన్ 159/2012' }
    ]
  }
];

try { TOKEN = localStorage.bas_t || ''; } catch (e) {}

const isAdmin = () => U && U.role === 'admin';
const itemsOf = k => CACHE[k] || [];
const go = h => { location.hash = h; };
const errAlert = e => alert(e.message || 'లోపం జరిగింది');

async function api(path, opts = {}) {
  const headers = Object.assign({}, opts.headers || {}, TOKEN ? { Authorization: 'Bearer ' + TOKEN } : {});
  const cfg = { ...opts, headers };
  if (cfg.json !== undefined) {
    headers['Content-Type'] = 'application/json';
    cfg.body = JSON.stringify(cfg.json);
    delete cfg.json;
  }
  const res = await fetch('/api' + path, cfg);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && TOKEN) logout(true);
    throw new Error(data.e || 'సర్వర్ లోపం');
  }
  return data;
}

async function loadItems(keys) {
  await Promise.all(keys.map(async k => { CACHE[k] = await api('/items/' + k); }));
}

function openMd(html, wide = false) {
  const md = $('md');
  md.style.display = 'flex';
  md.innerHTML = `<div class="md-box${wide ? ' wide' : ''}">${html}</div>`;
}

function closeMd() {
  const md = $('md');
  md.style.display = 'none';
  md.innerHTML = '';
}

function exportCSV(filename, headers, rows) {
  const escCsv = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  const lines = [headers.map(escCsv).join(','), ...rows.map(r => r.map(escCsv).join(','))];
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function socialIconsHtml(compact = false) {
  const s = SETTINGS.socials || {};
  const wa = s.whatsapp || 'https://wa.me/919000000000';
  const yt = s.youtube || 'https://www.youtube.com/';
  const fb = s.facebook || 'https://www.facebook.com/';
  const ig = s.instagram || 'https://www.instagram.com/';
  return `
    <a class="soc-btn soc-wa" href="${esc(wa)}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
      <svg viewBox="0 0 24 24"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.08c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.91-1.26-4.81-4.18-4.96-4.38-.14-.2-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2.01.9 2.15.07.15.12.32.02.51-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.14.14-.29.3-.13.59.17.29.75 1.24 1.61 2 1.1.98 2.04 1.29 2.33 1.43.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.19-.29.39-.24.66-.15.27.1 1.7.8 1.99.95.29.14.48.22.55.34.07.12.07.69-.17 1.37z"/></svg>
      ${compact ? '' : 'WhatsApp'}
    </a>
    <a class="soc-btn soc-yt" href="${esc(yt)}" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
      <svg viewBox="0 0 24 24"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>
      ${compact ? '' : 'YouTube'}
    </a>
    <a class="soc-btn soc-fb" href="${esc(fb)}" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
      <svg viewBox="0 0 24 24"><path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0z"/></svg>
      ${compact ? '' : 'Facebook'}
    </a>
    <a class="soc-btn soc-ig" href="${esc(ig)}" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
      <svg viewBox="0 0 24 24"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4a3.7 3.7 0 0 1-1.4-.9 3.7 3.7 0 0 1-.9-1.4c-.2-.4-.4-1.1-.4-2.2-.1-1.3-.1-1.6-.1-4.8s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1.1-.4 2.2-.4 1.3-.1 1.6-.1 4.8-.1M12 0C8.7 0 8.3 0 7.1.1 5.8.1 4.9.3 4.1.6c-.8.3-1.5.7-2.2 1.4A6 6 0 0 0 .6 4.1C.3 4.9.1 5.8.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.1 1.3.2 2.2.6 3 .3.8.7 1.5 1.4 2.2.7.7 1.4 1.1 2.2 1.4.8.3 1.7.5 3 .6 1.2.1 1.6.1 4.9.1s3.7 0 4.9-.1c1.3-.1 2.2-.2 3-.6.8-.3 1.5-.7 2.2-1.4.7-.7 1.1-1.4 1.4-2.2.3-.8.5-1.7.6-3 .1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.1-1.3-.2-2.2-.6-3-.3-.8-.7-1.5-1.4-2.2A6 6 0 0 0 19.9.6c-.8-.3-1.7-.5-3-.6C15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z"/></svg>
      ${compact ? '' : 'Instagram'}
    </a>`;
}

function applySettingsToChrome() {
  const n0 = SETTINGS.names[0] || '';
  const r0 = SETTINGS.roles[0] || '';
  const n1 = SETTINGS.names[1] || '';
  const r1 = SETTINGS.roles[1] || '';
  $('n0').innerHTML = `${esc(n0)}${r0 ? `<small>${esc(r0)}</small>` : ''}`;
  $('n1').innerHTML = `${esc(n1)}${r1 ? `<small>${esc(r1)}</small>` : ''}`;
  if (SETTINGS.marquee) $('mq-text').textContent = SETTINGS.marquee;
  $('foot-info').textContent = [SETTINGS.address, SETTINGS.contact].filter(Boolean).join(' • ');
  const fs = $('foot-socials');
  if (fs) fs.innerHTML = socialIconsHtml(true);
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.bas_theme = next; } catch (e) {}
}

try {
  if (localStorage.bas_theme) document.documentElement.setAttribute('data-theme', localStorage.bas_theme);
} catch (e) {}

function renderNav(activeHash) {
  const nav = $('nav');
  if (!U) {
    nav.innerHTML = `
      <a class="${activeHash === 'home' ? 'active' : ''}" onclick="go('home')">🏠 హోమ్</a>
      <a class="${activeHash === 'login' ? 'active' : ''}" onclick="go('login')">🔐 లాగిన్ / నమోదు</a>
      <button class="nav-btn" onclick="replayIntro()" title="శ్రీ వినాయక దర్శనం">🪔 దర్శనం</button>
      <button class="nav-btn" onclick="toggleTheme()" title="థీమ్ మార్చు">🌓 థీమ్</button>`;
    return;
  }
  nav.innerHTML = `
    <a class="${activeHash === 'home' ? 'active' : ''}" onclick="go('home')">🏠 హోమ్</a>
    <a class="${activeHash === 'profile' ? 'active' : ''}" onclick="go('profile')">👤 నా ప్రొఫైల్ (${esc(U.name)})</a>
    ${isAdmin() ? `<a class="${activeHash === 'admin' ? 'active' : ''}" onclick="go('admin')">⚙️ అడ్మిన్ ప్యానెల్</a>` : ''}
    <span class="role-pill ${isAdmin() ? 'admin' : ''}">${isAdmin() ? 'అడ్మిన్' : 'కుటుంబ సభ్యుడు'}</span>
    <a onclick="logout()">🚪 లాగౌట్</a>
    <button class="nav-btn" onclick="replayIntro()" title="శ్రీ వినాయక దర్శనం">🪔</button>
    <button class="nav-btn" onclick="toggleTheme()" title="థీమ్ మార్చు">🌓</button>`;
}

async function render() {
  let h = location.hash.slice(1) || 'home';
  if (h !== 'home' && h !== 'login' && !U) {
    NEXT = h;
    h = 'login';
  }
  if (h === 'admin' && !isAdmin()) h = 'home';

  applySettingsToChrome();
  renderNav(h);

  let html = '';
  try {
    if (h === 'home') html = homeView();
    else if (h === 'login') html = loginView();
    else if (h === 'profile') html = await profileView();
    else if (h === 'admin') html = await adminView();
    else html = await moduleView(h);
  } catch (e) {
    html = `<div class="card">⚠️ ${esc(e.message)}</div>`;
  }
  $('app').innerHTML = html;
  window.scrollTo(0, 0);
}

function slideMembers(dir) {
  const el = $('mem_slider');
  if (!el) return;
  el.scrollBy({ left: dir * 275, behavior: 'smooth' });
}

function tapTile(k) {
  if (!U) {
    NEXT = k;
    go('login');
  } else {
    go(k);
  }
}

function toggleSevalu() {
  SEE_MORE_SEVALU = !SEE_MORE_SEVALU;
  const moreEl = $('more_sevalu');
  const btnEl = $('sevalu_toggle_btn');
  if (!moreEl || !btnEl) return;
  moreEl.style.display = SEE_MORE_SEVALU ? 'contents' : 'none';
  btnEl.textContent = SEE_MORE_SEVALU
    ? 'తక్కువ చూపించు ▴'
    : `మరిన్ని చూడండి (${moreEl.children.length}) ▾`;
}

function switchHomeMedia(tab) {
  HOME_MEDIA_TAB = tab;
  const evBox = $('home_ev_box');
  const vidBox = $('home_vid_box');
  const tEv = $('tab_ev');
  const tVid = $('tab_vid');
  if (!evBox || !vidBox) return;
  evBox.style.display = tab === 'events' ? '' : 'none';
  vidBox.style.display = tab === 'videos' ? '' : 'none';
  if (tEv) tEv.classList.toggle('active', tab === 'events');
  if (tVid) tVid.classList.toggle('active', tab === 'videos');
}

function previewHomeEvent(idx) {
  const ev = HOME_EVENTS[idx];
  if (!ev) return;
  openMd(`
    <div style="text-align:center">
      <img class="lb-img" src="${esc(ev.img)}" alt="${esc(ev.title)}">
      <h3 style="margin:10px 0 4px">${esc(ev.title)}</h3>
      <p style="margin:0 0 12px;color:var(--muted)">${esc(ev.desc)}</p>
      <div style="display:flex;gap:8px;justify-content:center">
        <button class="b" onclick="closeMd();tapTile('gallery')">🖼️ పూర్తి గ్యాలరీ</button>
        <button class="b ghost" onclick="closeMd()">మూసివేయి</button>
      </div>
    </div>`, true);
}

function playHomeVideo(idx) {
  const v = HOME_VIDEOS[idx];
  if (!v) return;
  if (VIDEO_TIMER) clearInterval(VIDEO_TIMER);
  let sIdx = 0;

  const renderSlide = () => {
    const sl = v.slides[sIdx % v.slides.length];
    const imgEl = $('vid_slide_img');
    const capEl = $('vid_slide_cap');
    const progEl = $('vid_prog');
    if (imgEl) imgEl.src = sl.img;
    if (capEl) capEl.textContent = sl.cap;
    if (progEl) progEl.textContent = `${(sIdx % v.slides.length) + 1} / ${v.slides.length}`;
  };

  openMd(`
    <div>
      <h3 style="margin:0 0 10px">🎬 ${esc(v.title)}</h3>
      <div style="position:relative;background:#0d2250;border-radius:12px;overflow:hidden">
        <img id="vid_slide_img" src="${esc(v.slides[0].img)}" style="width:100%;height:min(54vh,360px);object-fit:cover;display:block" alt="">
        <div style="position:absolute;inset:auto 0 0 0;background:linear-gradient(transparent,rgba(0,0,0,0.85));color:#fff;padding:24px 14px 12px">
          <div id="vid_slide_cap" style="font-size:15px;font-weight:700">${esc(v.slides[0].cap)}</div>
          <div style="font-size:12px;color:#ffd27a;margin-top:4px">▶ వీడియో ప్రెజెంటేషన్ • స్లైడ్ <span id="vid_prog">1 / ${v.slides.length}</span></div>
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;flex-wrap:wrap;gap:8px">
        <div style="display:flex;gap:6px">
          <button class="b s n" id="vid_prev">‹ మునుపటి</button>
          <button class="b s" id="vid_next">తదుపరి ›</button>
        </div>
        <button class="b ghost" onclick="if(VIDEO_TIMER)clearInterval(VIDEO_TIMER);closeMd()">మూసివేయి ✕</button>
      </div>
    </div>`, true);

  $('vid_prev').onclick = () => { sIdx = (sIdx - 1 + v.slides.length) % v.slides.length; renderSlide(); };
  $('vid_next').onclick = () => { sIdx = (sIdx + 1) % v.slides.length; renderSlide(); };
  VIDEO_TIMER = setInterval(() => {
    if (!$('vid_slide_img')) { clearInterval(VIDEO_TIMER); return; }
    sIdx = (sIdx + 1) % v.slides.length;
    renderSlide();
  }, 2800);
}

// ---------------- Home View (Public Visitor + Logged In) ----------------
function homeView() {
  const PRIMARY_KEYS = ['family', 'tree', 'member', 'insure', 'donate', 'biodata'];
  const allTiles = [
    ...Object.entries(MODS).map(([k, v]) => ({ k, title: v.title, icon: v.icon })),
    ...Object.entries(LIST_VIEWS).map(([k, v]) => ({ k, title: v.title, icon: v.icon }))
  ];
  const primaryTiles = PRIMARY_KEYS.map(k => allTiles.find(t => t.k === k)).filter(Boolean);
  const extraTiles = allTiles.filter(t => !PRIMARY_KEYS.includes(t.k));
  const renderTile = (t, i) => `
    <div class="tile" style="--c:${TILE_COLORS[i % TILE_COLORS.length]}" onclick="tapTile('${t.k}')">
      <i>${t.icon}</i>
      ${esc(t.title)}
      ${!U ? '<small>🔒 లాగిన్ అవసరం</small>' : ''}
    </div>`;

  return `
    <div class="card hero-card">
      <h2>🙏 బొర్సు ఆత్మీయ సంస్థకు స్వాగతం</h2>
      <p style="line-height:1.85;margin:0 0 10px">
        <strong>బొర్సు ఆత్మీయ సంస్థ (రిజిస్ట్రేషన్ నెం. 159/2012)</strong> — గోదావరి జిల్లాల మరియు ప్రపంచవ్యాప్తంగా ఉన్న బొర్సు కుటుంబాలన్నింటినీ ఒకే ఆత్మీయ వేదికపైకి తీసుకువచ్చే సంఘం.
        <strong>"సమిష్టిగా ముందుకు"</strong> అనే నినాదంతో ఐక్యత, పరస్పర సహకారం, కుటుంబ విలువలు, విద్యా-వైద్య సహాయం మరియు సమాజ సేవే మా లక్ష్యం.
      </p>
      <div class="vals">
        <span>🤝 ఐక్యత</span>
        <span>💛 సహకారం</span>
        <span>🏡 కుటుంబ విలువలు</span>
        <span>🌱 సేవ</span>
        <span>🪔 సంప్రదాయం</span>
      </div>
      ${!U ? `<div class="note" style="margin-top:12px">🔐 కుటుంబ వివరాలు, వంశ వృక్షం, సభ్యత్వం, కమిటీలు, చరిత్ర మరియు గ్యాలరీ చూడటానికి దయచేసి <a href="#login" style="font-weight:700;color:var(--sf)">లాగిన్ / నమోదు</a> చేయండి.</div>` : ''}
    </div>

    <div class="card heritage-card">
      <h2>🦁 బొర్సు వంశ వైభవం & వారసత్వం</h2>
      <div class="heritage-wrap">
        <img class="heritage-img" src="assets/heritage_royal.jpg" alt="బొర్సు వంశ వైభవం">
        <div class="heritage-boxes">
          <div class="h-box">
            <h4>👑 మూలాలు & పేరు అర్థం (క్షత్రియ వారసత్వం)</h4>
            బొర్సు (బొరుసు) వంశం ప్రాచీన <b>సూర్యవంశ క్షత్రియుల</b> వారసత్వానికి ప్రతీక. తెలుగులో <b>"బొర్సు"</b> అంటే <i>"టైగర్ ఐస్ కలవారు"</i>, <i>"బలవంతుడు / ధైర్యవతి"</i> మరియు <i>"ప్రేమకు మారు పేరు"</i> (ప్రేమతో కూడిన బలం) అని అర్థం.
          </div>
          <div class="h-box b2">
            <h4>⚔️ విజయనగర సామ్రాజ్య వీరత్వం</h4>
            బొర్సు వీరులు <b>శ్రీ కృష్ణదేవరాయల</b> ఆయుధదలంలో కీలక పాత్ర పోషించారు. తలపట్టి యుద్ధంలో ఒక బొర్సు సారథి ఒంటరిగా <b>100 మంది శత్రువులను</b> ఎదుర్కొని విజయం సాధించిన గాథ వారి అపార ధైర్యానికి చిహ్నం.
          </div>
          <div class="h-box b3">
            <h4>🛡️ ఐక్యత్వం & గోదావరి జిల్లాల్లో సేవా స్ఫూర్తి</h4>
            ఒకే కుటుంబం నుంచి వేలాది మంది ఒకే గ్రామంలో ఐక్యంగా ఉంటూ, చారిత్రకంగా <b>సైనిక / పోలీస్ దళాల్లో</b> దేశ సేవ చేశారు. గోదావరి జిల్లాలలో బొర్సు కుటుంబాలు ఇప్పటికీ ఒకే గోత్రంతో బలంగా, ఐక్యంగా నిలుస్తాయి.
          </div>
        </div>
      </div>
      <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
        <button class="b" onclick="tapTile('history')">📖 పూర్తి వంశ చరిత్ర చదవండి</button>
        <button class="b n" onclick="tapTile('tree')">🌳 వంశ వృక్షం చూడండి</button>
      </div>
    </div>

    <div class="card conv-banner">
      <img src="assets/convention.jpg" alt="BAS కన్వెన్షన్ లోగో">
      <div>
        <h3 style="margin:0 0 6px;color:var(--sf)">🏛️ BAS కన్వెన్షన్ & వార్షిక ఆత్మీయ సమ్మేళనాలు</h3>
        <p style="margin:0 0 10px;font-size:14px">
          రిజిస్ట్రేషన్ నెం. <strong>159/2012</strong> ఆధ్వర్యంలో నిర్వహించే వార్షిక సమావేశాలు, కన్వెన్షన్ కార్యక్రమాలు, కుటుంబ వేడుకలు మరియు ఫోటో గ్యాలరీని వీక్షించండి.
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="b" onclick="tapTile('gallery')">🖼️ ఫోటో గ్యాలరీ చూడండి</button>
          <button class="b n" onclick="tapTile('aims')">🎯 సంస్థ ఆశయాలు</button>
        </div>
      </div>
    </div>

    <div class="card media-card">
      <h2>📸 ఈవెంట్స్, ఫోటోలు & వీడియో గ్యాలరీ</h2>
      <div class="media-tabs">
        <button type="button" id="tab_ev" class="media-tab ${HOME_MEDIA_TAB === 'events' ? 'active' : ''}" onclick="switchHomeMedia('events')">🎉 ఈవెంట్స్ & ఫోటోలు (${HOME_EVENTS.length})</button>
        <button type="button" id="tab_vid" class="media-tab ${HOME_MEDIA_TAB === 'videos' ? 'active' : ''}" onclick="switchHomeMedia('videos')">🎬 వీడియో గ్యాలరీ (${HOME_VIDEOS.length})</button>
      </div>

      <div id="home_ev_box" class="event-grid" style="display:${HOME_MEDIA_TAB === 'events' ? '' : 'none'}">
        ${HOME_EVENTS.map((ev, i) => `
          <div class="event-card" onclick="previewHomeEvent(${i})">
            <div class="event-thumb">
              <img src="${esc(ev.img)}" alt="${esc(ev.title)}" loading="lazy">
              <span class="event-badge">${esc(ev.tag)}</span>
            </div>
            <div class="event-info">
              <b>${esc(ev.title)}</b>
              <div style="color:var(--muted)">${esc(ev.desc)}</div>
            </div>
          </div>`).join('')}
      </div>

      <div id="home_vid_box" class="video-grid" style="display:${HOME_MEDIA_TAB === 'videos' ? '' : 'none'}">
        ${HOME_VIDEOS.map((v, i) => `
          <div class="video-card" onclick="playHomeVideo(${i})">
            <div class="video-thumb">
              <img src="${esc(v.thumb)}" alt="${esc(v.title)}" loading="lazy">
              <span class="event-badge">⏱️ ${esc(v.duration)}</span>
              <div class="play-overlay"><div class="play-btn">▶</div></div>
            </div>
            <div class="video-info">
              <b>${esc(v.title)}</b>
              <div style="color:var(--muted)">${esc(v.desc)}</div>
            </div>
          </div>`).join('')}
      </div>
    </div>

    <div class="card">
      <div class="h-slide-head">
        <h2 style="margin:0">👥 బొర్సు సభ్యులు</h2>
        <div class="h-slide-btns">
          <button type="button" class="b s n" onclick="slideMembers(-1)" aria-label="మునుపటి">‹</button>
          <button type="button" class="b s n" onclick="slideMembers(1)" aria-label="తదుపరి">›</button>
        </div>
      </div>
      <div class="h-slide-track mem" id="mem_slider">
        ${['p1', 'p2', 'p3'].map((p, i) => `
          <div class="pc">
            <img src="assets/${p}.jpg" alt="${esc(SETTINGS.names[i] || 'సభ్యుడు ' + (i + 1))}">
            <div>
              <b>${esc(SETTINGS.names[i] || '') || '&nbsp;'}</b>
              <div style="font-size:12.5px;color:var(--sf);font-weight:700">${esc(SETTINGS.roles[i] || '') || '&nbsp;'}</div>
            </div>
          </div>`).join('')}
      </div>
    </div>

    <div class="card">
      <h2>🗂️ సంస్థ సేవలు</h2>
      <div class="tiles">
        ${primaryTiles.map((t, i) => renderTile(t, i)).join('')}
        <div id="more_sevalu" style="display:${SEE_MORE_SEVALU ? 'contents' : 'none'}">
          ${extraTiles.map((t, i) => renderTile(t, i + primaryTiles.length)).join('')}
        </div>
      </div>
      <div style="text-align:center;margin-top:14px">
        <button type="button" id="sevalu_toggle_btn" class="b n" onclick="toggleSevalu()">
          ${SEE_MORE_SEVALU ? 'తక్కువ చూపించు ▴' : `మరిన్ని చూడండి (${extraTiles.length}) ▾`}
        </button>
      </div>
    </div>

    <div class="card social-card">
      <h2>🌐 సోషల్ మీడియాలో మాతో కలవండి</h2>
      <p style="margin:0 0 12px;font-size:14px;opacity:.92">బొర్సు ఆత్మీయ సంస్థ కార్యక్రమాలు, వీడియోలు మరియు తక్షణ అప్‌డేట్ల కోసం మా సోషల్ మీడియా ఛానల్స్‌లో చేరండి:</p>
      <div class="social-bar">
        ${socialIconsHtml(false)}
      </div>
    </div>`;
}

// ---------------- Login & Registration View ----------------
function loginView() {
  return `
    <div class="card">
      <div style="text-align:center;margin-bottom:12px">
        <img src="assets/logo.jpg" alt="BAS లోగో" style="width:74px;height:74px;border-radius:50%;border:2px solid var(--sf)">
        <h2 style="justify-content:center;margin:6px 0 2px">🔐 సభ్యుల లాగిన్ & నమోదు</h2>
        <small style="color:var(--muted)">రిజిస్ట్రేషన్ నెం. 159/2012 • సమిష్టిగా ముందుకు</small>
      </div>

      <div class="role-guide">
        <div class="role-card">
          <strong>👨‍👩‍👧‍👦 కుటుంబ సభ్యులు / యూజర్లు (Members)</strong><br>
          కొత్తవారు నమోదు చేసుకోండి → అడ్మిన్ ఆమోదం తర్వాత ఫోన్ నంబర్ & పాస్‌వర్డ్‌తో లాగిన్ అయి అన్ని విభాగాలు చూడవచ్చు, కుటుంబ వివరాలు & బయోడేటా చేర్చవచ్చు.
        </div>
        <div class="role-card adm">
          <strong>⚙️ అడ్మిన్ (Admin)</strong><br>
          అడ్మిన్ ఖాతాతో లాగిన్ అయితే సభ్యుల ఆమోదం/నిర్వహణ, కమిటీలు, గ్యాలరీ, చరిత్ర, ఫైనాన్స్ & అన్ని విభాగాలను నియంత్రించే <b>అడ్మిన్ ప్యానెల్</b> వస్తుంది.
        </div>
      </div>

      <div class="auth-grid">
        <div class="card" style="margin:0">
          <h3>🔑 లాగిన్ (సభ్యులు & అడ్మిన్)</h3>
          <div class="form" style="flex-direction:column;align-items:stretch">
            <input id="lp" placeholder="ఫోన్ నంబర్ (లేదా admin)" autocomplete="username">
            <input id="lw" type="password" placeholder="పాస్‌వర్డ్" autocomplete="current-password" onkeydown="if(event.key==='Enter')doLogin()">
            <button class="b" onclick="doLogin()">లాగిన్ చేయండి</button>
          </div>
        </div>

        <div class="card" style="margin:0">
          <h3>📝 కొత్త కుటుంబ సభ్యుల నమోదు</h3>
          <div class="form" style="flex-direction:column;align-items:stretch">
            <input id="rn" placeholder="పూర్తి పేరు *">
            <input id="rp" placeholder="ఫోన్ నంబర్ *">
            <input id="rv" placeholder="గ్రామం">
            <input id="rw" type="password" placeholder="పాస్‌వర్డ్ (కనీసం 4 అక్షరాలు) *">
            <button class="b g" onclick="doRegister()">నమోదు చేయండి</button>
          </div>
          <small style="color:var(--muted)">గమనిక: నమోదు చేసిన తర్వాత అడ్మిన్ ఆమోదం పొందాక లాగిన్ చేయవచ్చు.</small>
        </div>
      </div>
    </div>`;
}

async function doLogin() {
  try {
    const d = await api('/login', { method: 'POST', json: { phone: $('lp').value, pw: $('lw').value } });
    TOKEN = d.token;
    U = d.u;
    try { localStorage.bas_t = TOKEN; } catch (e) {}
    const target = NEXT && NEXT !== 'login' ? NEXT : (U.role === 'admin' ? 'admin' : 'home');
    NEXT = 'home';
    if (location.hash === '#' + target) render();
    else go(target);
  } catch (e) { errAlert(e); }
}

async function doRegister() {
  try {
    await api('/register', {
      method: 'POST',
      json: { name: $('rn').value, phone: $('rp').value, village: $('rv').value, pw: $('rw').value }
    });
    alert('✅ మీ నమోదు విజయవంతమైంది! అడ్మిన్ ఆమోదం తర్వాత మీరు లాగిన్ చేయవచ్చు.');
    $('rn').value = ''; $('rp').value = ''; $('rv').value = ''; $('rw').value = '';
  } catch (e) { errAlert(e); }
}

function logout(silent = false) {
  U = null;
  TOKEN = '';
  CACHE = {};
  try { localStorage.removeItem('bas_t'); } catch (e) {}
  if (!silent) {
    go('home');
    render();
  }
}

// ---------------- My Profile View ----------------
async function profileView() {
  const pay = await api('/my-payments');
  const latestMember = pay.member[pay.member.length - 1];
  const memberIdCode = 'BAS-' + String(U.id || '001').toUpperCase().slice(0, 6);
  const allMyPayments = [
    ...pay.member.map(x => ({ ...x, kind: 'సభ్యత్వం' })),
    ...pay.insure.map(x => ({ ...x, kind: 'ఇన్సూరెన్స్' })),
    ...pay.donate.map(x => ({ ...x, kind: 'డోనేషన్' }))
  ].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

  return `
    <div class="card">
      <h2>👤 నా ప్రొఫైల్ & గుర్తింపు కార్డు</h2>
      <div class="auth-grid">
        <div>
          <h3>🪪 సభ్యత్వ గుర్తింపు కార్డు (ID Card)</h3>
          <div class="id-card" id="my-id-card">
            <div class="id-card-top">
              <img src="assets/logo.jpg" alt="">
              <div>
                <div style="font-weight:700;font-size:15px">బొర్సు ఆత్మీయ సంస్థ</div>
                <div style="font-size:11px;opacity:.9">Reg. No. 159/2012 • సమిష్టిగా ముందుకు</div>
              </div>
            </div>
            <div class="id-card-body">
              ${U.photo ? `<img class="id-card-photo" src="${esc(U.photo)}" alt="">` : `<div class="id-card-photo">👤</div>`}
              <div style="font-size:13px;line-height:1.6">
                <div style="font-size:16px;font-weight:700;color:var(--navy)">${esc(U.name)}</div>
                <div><b>ID:</b> ${esc(memberIdCode)}</div>
                <div><b>ఫోన్:</b> ${esc(U.phone)}</div>
                <div><b>గ్రామం:</b> ${esc(U.village || 'పేర్కొనలేదు')}</div>
                <div><b>పాత్ర:</b> ${U.role === 'admin' ? 'అడ్మిన్' : 'కుటుంబ సభ్యుడు'}</div>
                <div><b>సభ్యత్వం:</b> ${latestMember ? `<span class="badge ok">${esc(latestMember.planLabel || 'సక్రియం')} (${esc(latestMember.status || 'DEMO')})</span>` : '<span class="badge pending">సాధారణ ఖాతా</span>'}</div>
              </div>
            </div>
            <div class="id-card-foot">
              <span>గోదావరి జిల్లాలు, AP</span>
              <span>సమిష్టిగా ముందుకు</span>
            </div>
          </div>
          <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap" class="no-print">
            <button class="b n" onclick="window.print()">🖨️ ID కార్డ్ ప్రింట్ / PDF</button>
            <button class="b" onclick="go('member')">💳 సభ్యత్వం తీసుకోండి</button>
          </div>
        </div>

        <div>
          <h3>✏️ ప్రొఫైల్ వివరాలు సవరించండి</h3>
          <div class="form-grid">
            <div class="field"><label>పేరు</label><input id="pf_name" value="${esc(U.name)}"></div>
            <div class="field"><label>గ్రామం</label><input id="pf_village" value="${esc(U.village || '')}"></div>
            <div class="field"><label>ప్రొఫైల్ ఫోటో</label><input type="file" id="pf_photo" accept="image/*"></div>
            <div class="field"><label>పాత పాస్‌వర్డ్ (మార్చాలంటే)</label><input type="password" id="pf_oldpw" placeholder="పాత పాస్‌వర్డ్"></div>
            <div class="field"><label>కొత్త పాస్‌వర్డ్</label><input type="password" id="pf_newpw" placeholder="కనీసం 4 అక్షరాలు"></div>
          </div>
          <button class="b g" onclick="saveProfile()">💾 ప్రొఫైల్ సేవ్ చేయండి</button>
        </div>
      </div>
    </div>

    <div class="card">
      <h2>💳 నా చెల్లింపులు (${allMyPayments.length})</h2>
      ${allMyPayments.length ? `
        <div class="tw">
          <table>
            <tr><th>తేదీ</th><th>విభాగం</th><th>వివరం / ప్లాన్</th><th>పద్ధతి</th><th>మొత్తం</th><th>స్థితి</th><th>Txn ID</th></tr>
            ${allMyPayments.map(p => `
              <tr>
                <td>${esc(p.date)}</td>
                <td>${esc(p.kind)}</td>
                <td>${esc(p.planLabel || p.policyLabel || p.purpose || p.note || '-')}</td>
                <td>${esc(p.method || 'UPI')}</td>
                <td><b>₹${esc(p.amount)}</b></td>
                <td><span class="badge demo">${esc(p.status || 'DEMO')}</span></td>
                <td>${esc(p.txn)}</td>
              </tr>`).join('')}
          </table>
        </div>` : '<p>మీరు ఇంకా ఎలాంటి చెల్లింపులు చేయలేదు.</p>'}
    </div>`;
}

async function saveProfile() {
  try {
    const fd = new FormData();
    fd.append('name', $('pf_name').value);
    fd.append('village', $('pf_village').value);
    const f = $('pf_photo').files[0];
    if (f) fd.append('photo', f);
    if ($('pf_newpw').value) {
      fd.append('oldPw', $('pf_oldpw').value);
      fd.append('newPw', $('pf_newpw').value);
    }
    const res = await api('/me', { method: 'PUT', body: fd });
    U = res.u;
    alert('✅ ప్రొఫైల్ అప్‌డేట్ అయింది');
    render();
  } catch (e) { errAlert(e); }
}

// ---------------- Module Router ----------------
async function moduleView(id) {
  const lv = LIST_VIEWS[id];
  if (lv) {
    await loadItems([lv.key]);
    return `<div class="card"><h2>${lv.icon} ${esc(lv.title)}</h2>${exportListView(lv.key, lv.title)}</div>`;
  }
  const m = MODS[id];
  if (!m) return homeView();

  if (m.type === 'reader') {
    CACHE['ch_' + id] = await api('/chapters/' + id);
    return `<div class="card"><h2>${m.icon} ${esc(m.title)}</h2>${readerView(id)}</div>`;
  }
  if (m.type === 'tree') {
    await loadItems(['family']);
    return `<div class="card"><h2>${m.icon} ${esc(m.title)}</h2>${treeView()}</div>`;
  }
  if (m.type === 'fin') {
    await loadItems(['member', 'insure', 'donate', 'fin']);
    return `<div class="card"><h2>${m.icon} ${esc(m.title)}</h2>${financeView()}</div>`;
  }
  await loadItems([id]);
  const builders = {
    family: familyView,
    biodata: biodataView,
    katnalu: katnaluView,
    committee: committeeView,
    pay: payView,
    gallery: galleryView
  };
  return `<div class="card"><h2>${m.icon} ${esc(m.title)}</h2>${builders[m.type](id)}</div>`;
}

// ---------------- 1. Family Members List ----------------
function familyView() {
  const list = itemsOf('family');
  const villages = [...new Set(list.map(x => x.village).filter(Boolean))].sort();
  const memberOpts = list.map(p => `<option value="${esc(p.id)}">${esc(p.name)}${p.village ? ' (' + esc(p.village) + ')' : ''}</option>`).join('');

  return `
    <div class="toolbar">
      <div class="filters">
        <input id="fam_q" placeholder="🔍 పేరు / ఇంటి పేరు / ఫోన్ వెతకండి" oninput="filterFamilyCards()">
        <select id="fam_v" onchange="filterFamilyCards()">
          <option value="">అన్ని గ్రామాలు</option>
          ${villages.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('')}
        </select>
        <input id="fam_s" placeholder="ఇంటి పేరు (ఉదా: బొర్సు)" oninput="filterFamilyCards()" style="max-width:160px">
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="b n" onclick="go('tree')">🌳 వంశ వృక్షం చూడండి</button>
        <button class="b o" onclick="exportFamilyCSV()">📥 Excel/CSV</button>
      </div>
    </div>

    <details style="margin-bottom:12px" open>
      <summary style="cursor:pointer;font-weight:700;color:var(--sf)">➕ కొత్త కుటుంబ సభ్యుడిని చేర్చండి</summary>
      <div class="form-grid">
        <div class="field"><label>పేరు *</label><input id="fm_name" placeholder="పూర్తి పేరు"></div>
        <div class="field"><label>ఇంటి పేరు</label><input id="fm_surname" value="బొర్సు"></div>
        <div class="field"><label>లింగం</label>
          <select id="fm_gender"><option value="పురుషుడు">పురుషుడు</option><option value="స్త్రీ">స్త్రీ</option></select>
        </div>
        <div class="field"><label>పుట్టిన తేదీ</label><input id="fm_dob" type="date"></div>
        <div class="field"><label>తండ్రి (లిస్ట్ నుండి లేదా పేరు)</label>
          <select id="fm_father_id" onchange="if(this.value)$('fm_father').value=this.options[this.selectedIndex].text.split(' (')[0]">
            <option value="">-- లిస్ట్ నుండి ఎంచుకోండి --</option>${memberOpts}
          </select>
          <input id="fm_father" placeholder="లేదా తండ్రి పేరు రాయండి">
        </div>
        <div class="field"><label>తల్లి (లిస్ట్ నుండి లేదా పేరు)</label>
          <select id="fm_mother_id" onchange="if(this.value)$('fm_mother').value=this.options[this.selectedIndex].text.split(' (')[0]">
            <option value="">-- లిస్ట్ నుండి ఎంచుకోండి --</option>${memberOpts}
          </select>
          <input id="fm_mother" placeholder="లేదా తల్లి పేరు రాయండి">
        </div>
        <div class="field"><label>జీవిత భాగస్వామి</label>
          <select id="fm_spouse_id" onchange="if(this.value)$('fm_spouse').value=this.options[this.selectedIndex].text.split(' (')[0]">
            <option value="">-- లిస్ట్ నుండి ఎంచుకోండి --</option>${memberOpts}
          </select>
          <input id="fm_spouse" placeholder="లేదా జీవిత భాగస్వామి పేరు">
        </div>
        <div class="field"><label>గ్రామం</label><input id="fm_village" placeholder="గ్రామం"></div>
        <div class="field"><label>ఫోన్</label><input id="fm_phone" placeholder="ఫోన్ నంబర్"></div>
        <div class="field"><label>ఫోటో</label><input id="fm_photo" type="file" accept="image/*"></div>
      </div>
      <button class="b" onclick="saveFamilyItem()">💾 సభ్యుడిని చేర్చు</button>
    </details>

    <div class="grid" id="fam_grid">
      ${list.length ? list.map(r => renderFamilyCard(r)).join('') : '<p>ఇంకా కుటుంబ సభ్యుల వివరాలు లేవు. పై ఫారమ్ ద్వారా చేర్చండి.</p>'}
    </div>`;
}

function renderFamilyCard(r) {
  const canEdit = isAdmin() || r.by === U.id;
  return `
    <div class="pc fam-card" data-name="${esc((r.name + ' ' + (r.surname || '') + ' ' + (r.phone || '') + ' ' + (r.father || '')).toLowerCase())}" data-village="${esc((r.village || '').toLowerCase())}" data-surname="${esc((r.surname || '').toLowerCase())}">
      <div>
        ${r.photo ? `<img src="${esc(r.photo)}" alt="" loading="lazy">` : '<div class="ph">👤</div>'}
        <b>${esc(r.surname ? r.surname + ' ' + r.name : r.name)}</b>
        ${r.gender ? `<div>${esc(r.gender)}${r.dob ? ' • ' + esc(r.dob) : ''}</div>` : ''}
        ${r.father ? `<div>తండ్రి: ${esc(r.father)}</div>` : ''}
        ${r.mother ? `<div>తల్లి: ${esc(r.mother)}</div>` : ''}
        ${r.spouse ? `<div>భాగస్వామి: ${esc(r.spouse)}</div>` : ''}
        ${r.village ? `<div>గ్రామం: ${esc(r.village)}</div>` : ''}
        ${r.phone ? `<div>ఫోన్: ${esc(r.phone)}</div>` : ''}
      </div>
      ${canEdit ? `
        <div class="pc-actions">
          <button class="b o s" onclick="openEditModal('family','${esc(r.id)}')">✏️ సవరించు</button>
          <button class="b r" onclick="delItem('family','${esc(r.id)}')">🗑️ తొలగించు</button>
        </div>` : ''}
    </div>`;
}

function filterFamilyCards() {
  const q = ($('fam_q').value || '').toLowerCase();
  const v = ($('fam_v').value || '').toLowerCase();
  const s = ($('fam_s').value || '').toLowerCase();
  document.querySelectorAll('.fam-card').forEach(el => {
    const okQ = !q || el.dataset.name.includes(q);
    const okV = !v || el.dataset.village === v;
    const okS = !s || el.dataset.surname.includes(s);
    el.style.display = okQ && okV && okS ? '' : 'none';
  });
}

async function saveFamilyItem() {
  if (!$('fm_name').value.trim()) return alert('పేరు రాయండి');
  const fd = new FormData();
  ['name', 'surname', 'gender', 'dob', 'father_id', 'father', 'mother_id', 'mother', 'spouse_id', 'spouse', 'village', 'phone'].forEach(k => {
    fd.append(k, $('fm_' + k).value);
  });
  const f = $('fm_photo').files[0];
  if (f) fd.append('photo', f);
  try {
    await api('/items/family', { method: 'POST', body: fd });
    render();
  } catch (e) { errAlert(e); }
}

function exportFamilyCSV() {
  const list = itemsOf('family');
  exportCSV('BAS_Family_Members.csv',
    ['పేరు', 'ఇంటి పేరు', 'లింగం', 'పుట్టిన తేదీ', 'తండ్రి', 'తల్లి', 'జీవిత భాగస్వామి', 'గ్రామం', 'ఫోన్'],
    list.map(r => [r.name, r.surname || '', r.gender || '', r.dob || '', r.father || '', r.mother || '', r.spouse || '', r.village || '', r.phone || ''])
  );
}

// ---------------- 2. Interactive Family Tree ----------------
function treeView() {
  const list = itemsOf('family');
  if (!list.length) {
    return `<p>ముందుగా <a href="#family" style="font-weight:700;color:var(--sf)">కుటుంబ సభ్యుల లిస్ట్</a>లో సభ్యులను చేర్చండి.</p>`;
  }

  const byId = new Map(list.map(x => [x.id, x]));
  const byName = new Map(list.map(x => [(x.name || '').trim().toLowerCase(), x]));

  const findParentId = x => {
    if (x.father_id && byId.has(x.father_id)) return x.father_id;
    if (x.mother_id && byId.has(x.mother_id)) return x.mother_id;
    const fn = (x.father || '').trim().toLowerCase();
    if (fn && byName.has(fn) && byName.get(fn).id !== x.id) return byName.get(fn).id;
    return null;
  };

  const childrenMap = new Map();
  const rootNodes = [];
  list.forEach(p => {
    const pid = findParentId(p);
    if (pid) {
      if (!childrenMap.has(pid)) childrenMap.set(pid, []);
      childrenMap.get(pid).push(p);
    } else {
      rootNodes.push(p);
    }
  });

  // Also avoid displaying someone as a standalone root if they are ONLY linked as a spouse of another root with no parent
  const spouseLinkedIds = new Set();
  list.forEach(p => {
    if (p.spouse_id && byId.has(p.spouse_id) && !findParentId(byId.get(p.spouse_id))) {
      // Keep the primary one with children or earlier index
      const sp = byId.get(p.spouse_id);
      if ((childrenMap.get(p.id) || []).length >= (childrenMap.get(sp.id) || []).length && !spouseLinkedIds.has(p.id)) {
        spouseLinkedIds.add(sp.id);
      }
    }
  });
  const roots = rootNodes.filter(r => !spouseLinkedIds.has(r.id) || (childrenMap.get(r.id) || []).length > 0);

  const visited = new Set();
  const renderBranch = (node, depth) => {
    if (visited.has(node.id) || depth > 14) return '';
    visited.add(node.id);
    const kids = childrenMap.get(node.id) || [];
    const collapsed = !!TREE_STATE.collapsed[node.id];
    const spObj = node.spouse_id ? byId.get(node.spouse_id) : null;
    const spouseName = spObj ? spObj.name : node.spouse;
    const hl = TREE_STATE.highlightId === node.id ? ' highlight' : '';

    return `
      <div class="tree-node">
        <div class="node-card${hl}" onclick="showTreePerson('${esc(node.id)}')">
          ${node.photo ? `<img src="${esc(node.photo)}" alt="">` : `<div class="nph">${node.gender === 'స్త్రీ' ? '👩' : '👨'}</div>`}
          <div>
            <div><b>${esc(node.surname ? node.surname + ' ' + node.name : node.name)}</b></div>
            <div class="node-meta">${[node.village, node.phone].filter(Boolean).map(esc).join(' • ') || 'కుటుంబ సభ్యుడు'}</div>
            ${spouseName ? `<div class="spouse-tag">💑 ${esc(spouseName)}</div>` : ''}
          </div>
          ${kids.length ? `<button class="b s n" style="margin-left:8px" onclick="event.stopPropagation();toggleTreeNode('${esc(node.id)}')">${collapsed ? `➕ (${kids.length})` : `➖ (${kids.length})`}</button>` : ''}
        </div>
        ${kids.length && !collapsed ? kids.map(c => renderBranch(c, depth + 1)).join('') : ''}
      </div>`;
  };

  return `
    <p class="note">తండ్రి / తల్లి మరియు జీవిత భాగస్వామి లింక్‌ల ఆధారంగా వంశ వృక్షం ఆటోమేటిక్‌గా ఏర్పడుతుంది. వ్యక్తి కార్డుపై క్లిక్ చేసి పూర్తి వివరాలు చూడవచ్చు.</p>
    <div class="toolbar">
      <div class="filters">
        <select onchange="TREE_STATE.highlightId=this.value;render()">
          <option value="">🔍 వ్యక్తిని వెతకండి / హైలైట్ చేయండి</option>
          ${list.map(x => `<option value="${esc(x.id)}" ${TREE_STATE.highlightId === x.id ? 'selected' : ''}>${esc(x.name)} ${x.village ? '(' + esc(x.village) + ')' : ''}</option>`).join('')}
        </select>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="b s n" onclick="zoomTree(0.1)">🔍+</button>
        <button class="b s n" onclick="zoomTree(-0.1)">🔍-</button>
        <button class="b s ghost" onclick="TREE_STATE.zoom=1;TREE_STATE.collapsed={};render()">రీసెట్</button>
        <button class="b s" onclick="go('family')">➕ సభ్యులను చేర్చండి</button>
      </div>
    </div>
    <div class="tree-wrap">
      <div class="tree-canvas tree-root" id="tree-canvas" style="transform:scale(${TREE_STATE.zoom})">
        ${roots.map(r => renderBranch(r, 0)).join('')}
      </div>
    </div>`;
}

function toggleTreeNode(id) {
  TREE_STATE.collapsed[id] = !TREE_STATE.collapsed[id];
  render();
}

function zoomTree(delta) {
  TREE_STATE.zoom = Math.max(0.5, Math.min(1.6, +(TREE_STATE.zoom + delta).toFixed(2)));
  const el = $('tree-canvas');
  if (el) el.style.transform = `scale(${TREE_STATE.zoom})`;
}

function showTreePerson(id) {
  const p = itemsOf('family').find(x => x.id === id);
  if (!p) return;
  openMd(`
    <h3>👤 ${esc(p.surname ? p.surname + ' ' + p.name : p.name)}</h3>
    ${p.photo ? `<img src="${esc(p.photo)}" style="width:100%;max-height:240px;object-fit:cover;border-radius:10px;margin-bottom:10px">` : ''}
    <div style="line-height:1.8;font-size:14px">
      ${p.gender ? `<div><b>లింగం:</b> ${esc(p.gender)}</div>` : ''}
      ${p.dob ? `<div><b>పుట్టిన తేదీ:</b> ${esc(p.dob)}</div>` : ''}
      ${p.father ? `<div><b>తండ్రి:</b> ${esc(p.father)}</div>` : ''}
      ${p.mother ? `<div><b>తల్లి:</b> ${esc(p.mother)}</div>` : ''}
      ${p.spouse ? `<div><b>జీవిత భాగస్వామి:</b> ${esc(p.spouse)}</div>` : ''}
      ${p.village ? `<div><b>గ్రామం:</b> ${esc(p.village)}</div>` : ''}
      ${p.phone ? `<div><b>ఫోన్:</b> ${esc(p.phone)}</div>` : ''}
    </div>
    <div style="margin-top:12px;display:flex;gap:8px;justify-content:flex-end">
      <button class="b" onclick="closeMd()">మూసివేయి</button>
    </div>`);
}

// ---------------- 3,4,5. Membership / Insurance / Donations (Demo Payment) ----------------
function payView(k) {
  const rows = itemsOf(k).slice().reverse();
  const demoBanner = `
    <div class="demo-banner">
      <span>⚠️ డెమో మోడ్ (Demo Mode): ఇది పరీక్షా చెల్లింపు మాత్రమే — నిజమైన డబ్బు కట్ అవదు.</span>
      <span class="badge demo">DEMO GATEWAY</span>
    </div>`;

  let formFields = '';
  if (k === 'member') {
    formFields = `
      <div class="field"><label>సభ్యత్వ ప్లాన్</label>
        <select id="pay_plan" onchange="onPlanChange(this,'member')">
          ${MEMBER_PLANS.map(p => `<option value="${p.id}" data-amt="${p.amount}">${esc(p.label)} ${p.amount ? '- ₹' + p.amount : ''}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>పేరు *</label><input id="pay_name" value="${esc(U.name)}"></div>
      <div class="field"><label>ఫోన్</label><input id="pay_phone" value="${esc(U.phone)}"></div>
      <div class="field"><label>గ్రామం</label><input id="pay_village" value="${esc(U.village || '')}"></div>
      <div class="field"><label>మొత్తం ₹ *</label><input id="pay_amt" type="number" value="500"></div>
      <div class="field"><label>వివరం</label><input id="pay_note" placeholder="ఐచ్ఛికం"></div>`;
  } else if (k === 'insure') {
    formFields = `
      <div class="field"><label>బీమా పాలసీ</label>
        <select id="pay_plan" onchange="onPlanChange(this,'insure')">
          ${INSURE_PLANS.map(p => `<option value="${p.id}" data-amt="${p.amount}">${esc(p.label)} ${p.amount ? '- ₹' + p.amount : ''}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>పాలసీదారు పేరు *</label><input id="pay_name" value="${esc(U.name)}"></div>
      <div class="field"><label>నామినీ పేరు *</label><input id="pay_nominee" placeholder="నామినీ పేరు"></div>
      <div class="field"><label>బంధుత్వం</label><input id="pay_relation" placeholder="భార్య / కుమారుడు / తండ్రి"></div>
      <div class="field"><label>మొత్తం ₹ *</label><input id="pay_amt" type="number" value="1000"></div>
      <div class="field"><label>గ్రామం</label><input id="pay_village" value="${esc(U.village || '')}"></div>`;
  } else {
    formFields = `
      <div class="field"><label>విరాళం ఉద్దేశ్యం</label>
        <select id="pay_purpose">${DONATE_PURPOSES.map(p => `<option value="${esc(p)}">${esc(p)}</option>`).join('')}</select>
      </div>
      <div class="field"><label>దాత పేరు *</label><input id="pay_name" value="${esc(U.name)}"></div>
      <div class="field"><label>మొత్తం ₹ *</label>
        <input id="pay_amt" type="number" value="1000">
        <div style="display:flex;gap:4px;margin-top:4px;flex-wrap:wrap">
          ${[500, 1000, 2500, 5000].map(v => `<button type="button" class="b s ghost" onclick="$('pay_amt').value=${v}">₹${v}</button>`).join('')}
        </div>
      </div>
      <div class="field"><label>గ్రామం</label><input id="pay_village" value="${esc(U.village || '')}"></div>
      <div class="field"><label>సందేశం / వివరం</label><input id="pay_note" placeholder="వివరం"></div>`;
  }

  return `
    ${demoBanner}
    <div class="form-grid">${formFields}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
      <button class="b g" onclick="openCheckout('${k}')">💳 చెల్లింపు కొనసాగించండి (Demo)</button>
      ${k === 'member' ? `<button class="b n" onclick="go('profile')">🪪 నా ID కార్డు చూడండి</button>` : ''}
    </div>

    <h3>📋 ఇటీవలి ${esc(MODS[k].title)} రికార్డులు (${rows.length})</h3>
    <div class="tw">
      <table>
        <tr>
          <th>తేదీ</th><th>పేరు</th><th>${k === 'member' ? 'ప్లాన్' : k === 'insure' ? 'పాలసీ / నామినీ' : 'ఉద్దేశ్యం'}</th>
          <th>పద్ధతి</th><th>మొత్తం</th><th>స్థితి</th><th>Txn ID</th>${isAdmin() ? '<th>చర్య</th>' : ''}
        </tr>
        ${rows.map(r => `
          <tr>
            <td>${esc(r.date)}</td>
            <td>${esc(r.name)}${r.village ? `<br><small>${esc(r.village)}</small>` : ''}</td>
            <td>${esc(r.planLabel || r.policyLabel || r.purpose || r.note || '-')}${r.nominee ? `<br><small>నామినీ: ${esc(r.nominee)} (${esc(r.relation || '')})</small>` : ''}</td>
            <td>${esc(r.method || 'UPI')}</td>
            <td><b>₹${esc(r.amount)}</b></td>
            <td><span class="badge demo">${esc(r.status || 'DEMO')}</span></td>
            <td>${esc(r.txn)}</td>
            ${isAdmin() ? `<td><button class="b r" onclick="delItem('${k}','${esc(r.id)}')">X</button></td>` : ''}
          </tr>`).join('')}
      </table>
    </div>`;
}

function onPlanChange(sel) {
  const amt = sel.options[sel.selectedIndex].dataset.amt;
  if (amt) $('pay_amt').value = amt;
}

function openCheckout(k) {
  const amount = Number($('pay_amt').value);
  const name = ($('pay_name').value || '').trim();
  if (!name) return alert('పేరు రాయండి');
  if (!(amount > 0)) return alert('చెల్లుబాటు అయ్యే మొత్తం ₹ రాయండి');

  const draft = { k, amount, name, village: $('pay_village') ? $('pay_village').value : '' };
  if (k === 'member') {
    const sel = $('pay_plan');
    draft.plan = sel.value;
    draft.planLabel = sel.options[sel.selectedIndex].text.split(' - ')[0];
    draft.phone = $('pay_phone').value;
    draft.note = $('pay_note').value;
  } else if (k === 'insure') {
    const sel = $('pay_plan');
    draft.policy = sel.value;
    draft.policyLabel = sel.options[sel.selectedIndex].text.split(' - ')[0];
    draft.nominee = $('pay_nominee').value;
    draft.relation = $('pay_relation').value;
  } else {
    draft.purpose = $('pay_purpose').value;
    draft.note = $('pay_note').value;
  }
  PAY_DRAFT = draft;

  openMd(`
    <h3>💳 డెమో చెల్లింపు గేట్‌వే</h3>
    <div class="demo-banner" style="margin:8px 0"><span>DEMO MODE — నిజమైన డబ్బు కట్ అవదు</span></div>
    <p><b>పేరు:</b> ${esc(name)}<br><b>చెల్లింపు మొత్తం:</b> <span style="font-size:20px;color:var(--sf);font-weight:700">₹${amount}</span></p>
    <div style="display:flex;flex-direction:column;gap:8px;margin:12px 0">
      <label><input type="radio" name="pay_m" value="UPI" checked> 📱 UPI (PhonePe / GPay / Paytm)</label>
      <label><input type="radio" name="pay_m" value="Card"> 💳 డెబిట్ / క్రెడిట్ కార్డ్</label>
      <label><input type="radio" name="pay_m" value="NetBanking"> 🏦 నెట్ బ్యాంకింగ్</label>
    </div>
    <div style="display:flex;gap:8px;justify-content:flex-end">
      <button class="b ghost" onclick="closeMd()">రద్దు</button>
      <button class="b g" onclick="completeDemoPayment()">✅ చెల్లింపు పూర్తి చేయి</button>
    </div>`);
}

async function completeDemoPayment() {
  try {
    const methodEl = document.querySelector('input[name="pay_m"]:checked');
    const { k, ...body } = PAY_DRAFT;
    body.method = methodEl ? methodEl.value : 'UPI';
    const receipt = await api('/items/' + k, { method: 'POST', json: body });
    openMd(`
      <div style="text-align:center">
        <div style="font-size:46px">✅</div>
        <h3 style="color:var(--green)">చెల్లింపు విజయవంతమైంది (DEMO)</h3>
        <p><b>Txn ID:</b> ${esc(receipt.txn)}<br>
        <b>మొత్తం:</b> ₹${esc(receipt.amount)}<br>
        <b>పద్ధతి:</b> ${esc(receipt.method)}<br>
        <b>తేదీ:</b> ${esc(receipt.date)}<br>
        <b>స్థితి:</b> <span class="badge demo">${esc(receipt.status)}</span></p>
        <button class="b" onclick="closeMd();render()">సరే</button>
      </div>`);
  } catch (e) { errAlert(e); }
}

// ---------------- 6. Shubha Katnalu ----------------
function katnaluView() {
  const list = itemsOf('katnalu').slice().reverse();
  return `
    ${isAdmin() ? `
      <details open style="margin-bottom:12px">
        <summary style="cursor:pointer;font-weight:700;color:var(--sf)">➕ శుభకట్నం చేర్చండి</summary>
        <div class="form-grid">
          <div class="field"><label>ఇచ్చినవారు (పేరు) *</label><input id="kt_name" placeholder="ఇచ్చినవారి పేరు"></div>
          <div class="field"><label>అందుకున్నవారు *</label><input id="kt_to" placeholder="ఎవరికి"></div>
          <div class="field"><label>మొత్తం ₹ *</label><input id="kt_amount" type="number" placeholder="మొత్తం ₹"></div>
          <div class="field"><label>సందర్భం</label><input id="kt_event" placeholder="వివాహం / గృహప్రవేశం / వేడుక"></div>
          <div class="field"><label>తేదీ</label><input id="kt_date" type="date"></div>
          <div class="field"><label>ఫోటో</label><input id="kt_photo" type="file" accept="image/*"></div>
        </div>
        <button class="b" onclick="saveKatnalu()">💾 చేర్చు</button>
      </details>` : ''}
    <div class="toolbar">
      <input placeholder="🔍 పేరు / సందర్భం వెతకండి" oninput="filterClass('.kt-card', this.value)">
      <button class="b o" onclick="exportListCSV('katnalu')">📥 Excel/CSV</button>
    </div>
    <div class="grid">
      ${list.length ? list.map(r => `
        <div class="pc kt-card">
          <div>
            ${r.photo ? `<img src="${esc(r.photo)}" alt="" loading="lazy">` : '<div class="ph">🎁</div>'}
            <b>${esc(r.name)}</b>
            ${r.to ? `<div>ఎవరికి: ${esc(r.to)}</div>` : ''}
            ${r.amount ? `<div><b>₹${esc(r.amount)}</b></div>` : ''}
            ${r.event ? `<div>${esc(r.event)}</div>` : ''}
            ${r.date ? `<div style="font-size:11.5px;color:var(--muted)">${esc(r.date)}</div>` : ''}
          </div>
          ${isAdmin() ? `
            <div class="pc-actions">
              <button class="b o s" onclick="openEditModal('katnalu','${esc(r.id)}')">✏️</button>
              <button class="b r" onclick="delItem('katnalu','${esc(r.id)}')">X</button>
            </div>` : ''}
        </div>`).join('') : '<p>ఇంకా శుభకట్నాల వివరాలు లేవు.</p>'}
    </div>`;
}

async function saveKatnalu() {
  if (!$('kt_name').value.trim()) return alert('ఇచ్చినవారి పేరు రాయండి');
  const fd = new FormData();
  fd.append('name', $('kt_name').value);
  fd.append('to', $('kt_to').value);
  fd.append('amount', $('kt_amount').value);
  fd.append('event', $('kt_event').value);
  if ($('kt_date').value) fd.append('date', $('kt_date').value);
  const f = $('kt_photo').files[0];
  if (f) fd.append('photo', f);
  try { await api('/items/katnalu', { method: 'POST', body: fd }); render(); } catch (e) { errAlert(e); }
}

// ---------------- 7. Marriage Alliances (Biodata) ----------------
function biodataView() {
  const list = itemsOf('biodata').slice().reverse();
  const villages = [...new Set(list.map(x => x.village).filter(Boolean))].sort();

  return `
    <div class="toolbar">
      <div class="filters">
        <input id="bd_q" placeholder="🔍 పేరు / చదువు / ఉద్యోగం" oninput="filterBiodata()">
        <select id="bd_gen" onchange="filterBiodata()">
          <option value="">వరుడు & వధువు</option>
          <option value="వరుడు">వరుడు</option>
          <option value="వధువు">వధువు</option>
        </select>
        <select id="bd_vil" onchange="filterBiodata()">
          <option value="">అన్ని గ్రామాలు</option>
          ${villages.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('')}
        </select>
        <input id="bd_min" type="number" placeholder="కనిష్ట వయసు" oninput="filterBiodata()" style="max-width:110px">
        <input id="bd_max" type="number" placeholder="గరిష్ట వయసు" oninput="filterBiodata()" style="max-width:110px">
      </div>
    </div>

    <details style="margin-bottom:12px">
      <summary style="cursor:pointer;font-weight:700;color:var(--sf)">➕ కొత్త పెళ్లి సంబంధం (Bio-data) చేర్చండి</summary>
      <div class="form-grid">
        <div class="field"><label>పేరు *</label><input id="bio_name" placeholder="పూర్తి పేరు"></div>
        <div class="field"><label>విభాగం</label>
          <select id="bio_gender"><option value="వరుడు">వరుడు</option><option value="వధువు">వధువు</option></select>
        </div>
        <div class="field"><label>వయసు *</label><input id="bio_age" type="number" placeholder="ఉదా: 26"></div>
        <div class="field"><label>చదువు</label><input id="bio_edu" placeholder="B.Tech / MBA / Degree"></div>
        <div class="field"><label>ఉద్యోగం / వృత్తి</label><input id="bio_job" placeholder="Software / Business"></div>
        <div class="field"><label>గ్రామం</label><input id="bio_village" placeholder="గ్రామం"></div>
        <div class="field"><label>సంప్రదింపు ఫోన్</label><input id="bio_phone" placeholder="ఫోన్ నంబర్"></div>
        <div class="field"><label>ఫోటో</label><input id="bio_photo" type="file" accept="image/*"></div>
        <div class="field" style="grid-column:1/-1"><label>ఇతర వివరాలు (ఎత్తు, గోత్రం, కుటుంబ వివరాలు)</label><textarea id="bio_details" rows="2" placeholder="వివరాలు"></textarea></div>
      </div>
      <button class="b" onclick="saveBiodata()">💾 బయోడేటా చేర్చు</button>
    </details>

    <div class="grid">
      ${list.length ? list.map(r => {
        const canEdit = isAdmin() || r.by === U.id;
        return `
          <div class="pc bd-card" data-text="${esc((r.name + ' ' + (r.education || r.edu || '') + ' ' + (r.job || '')).toLowerCase())}" data-gen="${esc(r.gender || '')}" data-vil="${esc((r.village || '').toLowerCase())}" data-age="${Number(r.age) || 0}">
            <div onclick="showBiodataDetail('${esc(r.id)}')" style="cursor:pointer">
              ${r.photo ? `<img src="${esc(r.photo)}" alt="" loading="lazy">` : '<div class="ph">💍</div>'}
              <b>${esc(r.name)}</b>
              ${r.gender ? `<span class="badge ok">${esc(r.gender)}</span>` : ''}
              <div>వయసు: ${esc(r.age || '-')} • ${esc(r.education || r.edu || '')}</div>
              ${r.job ? `<div>వృత్తి: ${esc(r.job)}</div>` : ''}
              ${r.village ? `<div>గ్రామం: ${esc(r.village)}</div>` : ''}
            </div>
            <div class="pc-actions">
              <button class="b s n" onclick="showBiodataDetail('${esc(r.id)}')">👁️ పూర్తి వివరాలు</button>
              ${canEdit ? `<button class="b o s" onclick="openEditModal('biodata','${esc(r.id)}')">✏️</button><button class="b r" onclick="delItem('biodata','${esc(r.id)}')">X</button>` : ''}
            </div>
          </div>`;
      }).join('') : '<p>ఇంకా బయోడేటా వివరాలు లేవు.</p>'}
    </div>`;
}

function filterBiodata() {
  const q = ($('bd_q').value || '').toLowerCase();
  const g = $('bd_gen').value;
  const v = ($('bd_vil').value || '').toLowerCase();
  const min = Number($('bd_min').value) || 0;
  const max = Number($('bd_max').value) || 999;
  document.querySelectorAll('.bd-card').forEach(el => {
    const age = Number(el.dataset.age) || 0;
    const ok = (!q || el.dataset.text.includes(q)) && (!g || el.dataset.gen === g) && (!v || el.dataset.vil === v) && (!age || (age >= min && age <= max));
    el.style.display = ok ? '' : 'none';
  });
}

async function saveBiodata() {
  if (!$('bio_name').value.trim()) return alert('పేరు రాయండి');
  const fd = new FormData();
  ['name', 'gender', 'age', 'education', 'job', 'village', 'phone', 'details'].forEach(k => fd.append(k, $('bio_' + k).value));
  const f = $('bio_photo').files[0];
  if (f) fd.append('photo', f);
  try { await api('/items/biodata', { method: 'POST', body: fd }); render(); } catch (e) { errAlert(e); }
}

function showBiodataDetail(id) {
  const r = itemsOf('biodata').find(x => x.id === id);
  if (!r) return;
  openMd(`
    <h3>💍 ${esc(r.name)} ${r.gender ? '(' + esc(r.gender) + ')' : ''}</h3>
    ${r.photo ? `<img src="${esc(r.photo)}" style="width:100%;max-height:260px;object-fit:cover;border-radius:10px;margin-bottom:10px">` : ''}
    <div style="line-height:1.8;font-size:14px">
      <div><b>వయసు:</b> ${esc(r.age || '-')}</div>
      <div><b>చదువు:</b> ${esc(r.education || r.edu || '-')}</div>
      <div><b>ఉద్యోగం / వృత్తి:</b> ${esc(r.job || '-')}</div>
      <div><b>గ్రామం:</b> ${esc(r.village || '-')}</div>
      <div><b>ఫోన్:</b> ${esc(r.phone || '-')}</div>
      ${r.details ? `<div style="margin-top:8px;white-space:pre-wrap"><b>వివరాలు:</b>\n${esc(r.details)}</div>` : ''}
    </div>
    <div style="margin-top:12px;text-align:right"><button class="b" onclick="closeMd()">మూసివేయి</button></div>`);
}

// ---------------- 8-12. Committees (Board, Ex-board, Honorary, Village, Core) ----------------
function committeeView(k) {
  const list = itemsOf(k).slice().sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
  const villages = [...new Set(list.map(x => x.village).filter(Boolean))].sort();

  return `
    ${isAdmin() ? `
      <details open style="margin-bottom:12px">
        <summary style="cursor:pointer;font-weight:700;color:var(--sf)">➕ కొత్త సభ్యుడిని చేర్చండి</summary>
        <div class="form-grid">
          <div class="field"><label>పేరు *</label><input id="cm_name" placeholder="పూర్తి పేరు"></div>
          <div class="field"><label>పదవి / హోదా</label><input id="cm_post" placeholder="అధ్యక్షుడు / కార్యదర్శి / సభ్యుడు"></div>
          <div class="field"><label>ఫోన్</label><input id="cm_phone" placeholder="ఫోన్ నంబర్"></div>
          <div class="field"><label>గ్రామం</label><input id="cm_village" placeholder="గ్రామం"></div>
          <div class="field"><label>క్రమ సంఖ్య (Order)</label><input id="cm_order" type="number" placeholder="1, 2, 3..."></div>
          <div class="field"><label>ఫోటో</label><input id="cm_photo" type="file" accept="image/*"></div>
        </div>
        <button class="b" onclick="saveCommittee('${k}')">💾 చేర్చు</button>
      </details>` : ''}
    <div class="toolbar">
      <div class="filters">
        <input id="cm_q" placeholder="🔍 పేరు / పదవి / గ్రామం వెతకండి" oninput="filterClass('.cm-card', this.value)">
        ${k === 'vcom' && villages.length ? `
          <select onchange="filterClass('.cm-card', this.value)">
            <option value="">అన్ని గ్రామాలు</option>
            ${villages.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('')}
          </select>` : ''}
      </div>
    </div>
    <div class="grid">
      ${list.length ? list.map(r => `
        <div class="pc cm-card">
          <div>
            ${r.photo ? `<img src="${esc(r.photo)}" alt="" loading="lazy">` : '<div class="ph">🏛️</div>'}
            <b>${esc(r.name)}</b>
            ${r.post ? `<div style="color:var(--sf);font-weight:700">${esc(r.post)}</div>` : ''}
            ${r.village ? `<div>గ్రామం: ${esc(r.village)}</div>` : ''}
            ${r.phone ? `<div>ఫోన్: ${esc(r.phone)}</div>` : ''}
          </div>
          ${isAdmin() ? `
            <div class="pc-actions">
              <button class="b o s" onclick="openEditModal('${k}','${esc(r.id)}')">✏️</button>
              <button class="b r" onclick="delItem('${k}','${esc(r.id)}')">X</button>
            </div>` : ''}
        </div>`).join('') : '<p>ఇంకా సభ్యుల వివరాలు చేర్చబడలేదు.</p>'}
    </div>`;
}

async function saveCommittee(k) {
  if (!$('cm_name').value.trim()) return alert('పేరు రాయండి');
  const fd = new FormData();
  ['name', 'post', 'phone', 'village', 'order'].forEach(f => fd.append(f, $('cm_' + f).value));
  const file = $('cm_photo').files[0];
  if (file) fd.append('photo', file);
  try { await api('/items/' + k, { method: 'POST', body: fd }); render(); } catch (e) { errAlert(e); }
}

// ---------------- Generic Edit Modal for Any Item ----------------
function openEditModal(k, id) {
  const item = itemsOf(k).find(x => x.id === id);
  if (!item) return;

  const schemas = {
    family: ['name:పేరు', 'surname:ఇంటి పేరు', 'gender:లింగం', 'dob:పుట్టిన తేదీ', 'father:తండ్రి', 'mother:తల్లి', 'spouse:జీవిత భాగస్వామి', 'village:గ్రామం', 'phone:ఫోన్'],
    katnalu: ['name:ఇచ్చినవారు', 'to:అందుకున్నవారు', 'amount:మొత్తం ₹', 'event:సందర్భం', 'date:తేదీ'],
    biodata: ['name:పేరు', 'gender:విభాగం', 'age:వయసు', 'education:చదువు', 'job:వృత్తి', 'village:గ్రామం', 'phone:ఫోన్', 'details:వివరాలు'],
    committee: ['name:పేరు', 'post:పదవి', 'phone:ఫోన్', 'village:గ్రామం', 'order:క్రమ సంఖ్య'],
    gallery: ['album:ఆల్బమ్', 'caption:వివరణ']
  };
  const fields = schemas[MODS[k] ? (MODS[k].type === 'committee' ? 'committee' : k) : k] || ['name:పేరు'];

  openMd(`
    <h3>✏️ వివరాలు సవరించండి</h3>
    <div class="form-grid" style="grid-template-columns:1fr">
      ${fields.map(f => {
        const [key, label] = f.split(':');
        return `<div class="field"><label>${esc(label)}</label><input id="ed_${key}" value="${esc(item[key] || '')}"></div>`;
      }).join('')}
      <div class="field"><label>కొత్త ఫోటో (అవసరమైతే)</label><input type="file" id="ed_photo" accept="image/*"></div>
    </div>
    <div style="display:flex;gap:8px;justify-content:flex-end">
      <button class="b ghost" onclick="closeMd()">రద్దు</button>
      <button class="b g" onclick="submitEditItem('${k}','${esc(id)}',${JSON.stringify(fields.map(f => f.split(':')[0])).replace(/"/g, '&quot;')})">💾 సేవ్ చేయండి</button>
    </div>`);
}

async function submitEditItem(k, id, keys) {
  const fd = new FormData();
  keys.forEach(key => fd.append(key, $('ed_' + key).value));
  const f = $('ed_photo').files[0];
  if (f) fd.append('photo', f);
  try {
    await api(`/items/${k}/${id}`, { method: 'PUT', body: fd });
    closeMd();
    render();
  } catch (e) { errAlert(e); }
}

async function delItem(k, id) {
  if (!confirm('ఈ రికార్డును తొలగించాలా?')) return;
  try { await api(`/items/${k}/${id}`, { method: 'DELETE' }); render(); } catch (e) { errAlert(e); }
}

// ---------------- 13-15. Chapter-wise Reader (History, Aims, Bylaws) ----------------
function readerView(k) {
  const chapters = CACHE['ch_' + k] || [];
  let idx = READER_STATE[k] || 0;
  if (idx >= chapters.length) idx = Math.max(0, chapters.length - 1);
  const cur = chapters[idx];

  return `
    <div class="toolbar no-print">
      <div style="font-size:13px;color:var(--muted)">మొత్తం అధ్యాయాలు: <b>${chapters.length}</b></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${k === 'bylaw' ? `
          <button class="b n" onclick="downloadBylaw()">📥 బైలా డౌన్‌లోడ్ (.txt)</button>
          <button class="b o" onclick="window.print()">🖨️ PDF / ప్రింట్</button>` : ''}
        ${isAdmin() ? `<button class="b g" onclick="openChapterModal('${k}')">➕ కొత్త అధ్యాయం</button>` : ''}
      </div>
    </div>

    ${chapters.length ? `
      <div class="reader">
        <div class="chap-list no-print">
          ${chapters.map((c, i) => `
            <button class="chap-btn ${i === idx ? 'active' : ''}" onclick="READER_STATE['${k}']=${i};render()">
              ${esc(c.title)}
            </button>`).join('')}
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <h3 style="margin:0">${esc(cur.title)}</h3>
            ${isAdmin() ? `
              <div style="display:flex;gap:6px" class="no-print">
                <button class="b o s" onclick="openChapterModal('${k}','${esc(cur.id)}')">✏️ సవరించు</button>
                <button class="b r" onclick="delChapter('${k}','${esc(cur.id)}')">🗑️ తొలగించు</button>
              </div>` : ''}
          </div>
          <div class="chap-body">${esc(cur.body)}</div>
          <div style="display:flex;justify-content:space-between;margin-top:12px" class="no-print">
            <button class="b ghost" ${idx === 0 ? 'disabled' : ''} onclick="READER_STATE['${k}']=${idx - 1};render()">‹ మునుపటి అధ్యాయం</button>
            <button class="b" ${idx >= chapters.length - 1 ? 'disabled' : ''} onclick="READER_STATE['${k}']=${idx + 1};render()">తదుపరి అధ్యాయం ›</button>
          </div>
        </div>
      </div>` : '<p>ఇంకా అధ్యాయాలు లేవు.</p>'}`;
}

async function downloadBylaw() {
  try {
    const res = await fetch('/api/bylaw/download', { headers: { Authorization: 'Bearer ' + TOKEN } });
    if (!res.ok) throw new Error('డౌన్‌లోడ్ విఫలమైంది');
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'BAS_Bylaws_159_2012.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch (e) { errAlert(e); }
}

function openChapterModal(k, id = '') {
  const ch = id ? (CACHE['ch_' + k] || []).find(x => x.id === id) : null;
  openMd(`
    <h3>${ch ? '✏️ అధ్యాయం సవరించండి' : '➕ కొత్త అధ్యాయం చేర్చండి'}</h3>
    <div class="form-grid" style="grid-template-columns:1fr">
      <div class="field"><label>శీర్షిక *</label><input id="ch_title" value="${esc(ch ? ch.title : '')}" placeholder="అధ్యాయం పేరు"></div>
      <div class="field"><label>వివరాలు *</label><textarea id="ch_body" rows="10" placeholder="విషయం రాయండి...">${esc(ch ? ch.body : '')}</textarea></div>
    </div>
    <div style="display:flex;gap:8px;justify-content:flex-end">
      <button class="b ghost" onclick="closeMd()">రద్దు</button>
      <button class="b g" onclick="saveChapter('${k}','${esc(id)}')">💾 సేవ్ చేయండి</button>
    </div>`, true);
}

async function saveChapter(k, id) {
  const title = $('ch_title').value.trim();
  const body = $('ch_body').value.trim();
  if (!title || !body) return alert('శీర్షిక మరియు వివరాలు రాయండి');
  try {
    if (id) await api(`/chapters/${k}/${id}`, { method: 'PUT', json: { title, body } });
    else await api(`/chapters/${k}`, { method: 'POST', json: { title, body } });
    closeMd();
    render();
  } catch (e) { errAlert(e); }
}

async function delChapter(k, id) {
  if (!confirm('ఈ అధ్యాయాన్ని తొలగించాలా?')) return;
  try {
    await api(`/chapters/${k}/${id}`, { method: 'DELETE' });
    READER_STATE[k] = 0;
    render();
  } catch (e) { errAlert(e); }
}

// ---------------- 16. Photo Gallery (Albums, Bulk Upload, Lazy Load, Lightbox) ----------------
function galleryView() {
  const all = itemsOf('gallery').slice().reverse();
  const albums = [...new Set(all.map(x => x.album || 'సాధారణ'))];
  const filtered = GALLERY_STATE.album === 'ALL' ? all : all.filter(x => (x.album || 'సాధారణ') === GALLERY_STATE.album);
  GALLERY_STATE.list = filtered;
  const shown = filtered.slice(0, GALLERY_STATE.limit);

  return `
    ${isAdmin() ? `
      <details open style="margin-bottom:12px">
        <summary style="cursor:pointer;font-weight:700;color:var(--sf)">📤 బల్క్ ఫోటో అప్‌లోడ్ (Albums)</summary>
        <div class="form-grid">
          <div class="field"><label>ఆల్బమ్ పేరు</label><input id="gal_album" value="వార్షిక సభలు" placeholder="ఉదా: కన్వెన్షన్ / వేడుకలు"></div>
          <div class="field"><label>వివరణ (Caption)</label><input id="gal_cap" placeholder="ఐచ్ఛికం"></div>
          <div class="field"><label>ఫోటోలు (ఒకేసారి 30 వరకు)</label><input id="gal_files" type="file" multiple accept="image/*"></div>
        </div>
        <button class="b" onclick="uploadBulkGallery()">📤 ఫోటోలు అప్‌లోడ్ చేయండి</button>
      </details>` : ''}

    <div class="tabs">
      <button class="tab ${GALLERY_STATE.album === 'ALL' ? 'active' : ''}" onclick="GALLERY_STATE.album='ALL';GALLERY_STATE.limit=36;render()">అన్ని (${all.length})</button>
      ${albums.map(a => `
        <button class="tab ${GALLERY_STATE.album === a ? 'active' : ''}" onclick="GALLERY_STATE.album='${esc(a)}';GALLERY_STATE.limit=36;render()">
          📁 ${esc(a)} (${all.filter(x => (x.album || 'సాధారణ') === a).length})
        </button>`).join('')}
    </div>

    <div class="grid">
      ${shown.length ? shown.map((x, idx) => `
        <div class="pc">
          <div onclick="openLightbox(${idx})" style="cursor:pointer">
            <img src="${esc(x.photo)}" alt="${esc(x.caption || '')}" loading="lazy">
            ${x.caption ? `<div style="margin-top:4px;font-weight:600">${esc(x.caption)}</div>` : ''}
            <div style="font-size:11px;color:var(--muted)">📁 ${esc(x.album || 'సాధారణ')}</div>
          </div>
          ${isAdmin() ? `
            <div class="pc-actions">
              <button class="b o s" onclick="openEditModal('gallery','${esc(x.id)}')">✏️</button>
              <button class="b r" onclick="delItem('gallery','${esc(x.id)}')">X</button>
            </div>` : ''}
        </div>`).join('') : '<p>ఈ ఆల్బమ్‌లో ఫోటోలు ఇంకా లేవు.</p>'}
    </div>
    ${filtered.length > GALLERY_STATE.limit ? `<div style="text-align:center;margin-top:14px"><button class="b n" onclick="GALLERY_STATE.limit+=36;render()">మరిన్ని ఫోటోలు చూపించు (${filtered.length - GALLERY_STATE.limit} మిగిలి ఉన్నాయి)</button></div>` : ''}`;
}

async function uploadBulkGallery() {
  const files = $('gal_files').files;
  if (!files || !files.length) return alert('ఫోటోలు ఎంచుకోండి');
  const fd = new FormData();
  fd.append('album', $('gal_album').value || 'సాధారణ');
  fd.append('caption', $('gal_cap').value || '');
  for (const f of files) fd.append('photos', f);
  try {
    await api('/gallery/bulk', { method: 'POST', body: fd });
    render();
  } catch (e) { errAlert(e); }
}

function openLightbox(idx) {
  const list = GALLERY_STATE.list;
  if (!list.length) return;
  const i = (idx + list.length) % list.length;
  const cur = list[i];
  openMd(`
    <div style="text-align:center">
      <img class="lb-img" src="${esc(cur.photo)}" alt="">
      <p style="margin:8px 0"><b>${esc(cur.caption || 'ఫోటో')}</b> • 📁 ${esc(cur.album || 'సాధారణ')} (${i + 1}/${list.length})</p>
      <div style="display:flex;justify-content:space-between;gap:8px">
        <button class="b n" onclick="openLightbox(${i - 1})">‹ మునుపటి</button>
        <button class="b ghost" onclick="closeMd()">మూసివేయి ✕</button>
        <button class="b n" onclick="openLightbox(${i + 1})">తదుపరి ›</button>
      </div>
    </div>`, true);
}

// ---------------- 17-20. Exportable Lists ----------------
function exportListView(k, title) {
  const rows = itemsOf(k).slice().reverse();
  const total = rows.reduce((s, r) => s + (Number(r.amount) || 0), 0);
  return `
    <div class="toolbar no-print">
      <input placeholder="🔍 జాబితాలో వెతకండి" oninput="filterTable('lst_tbl', this.value)">
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="b o" onclick="exportListCSV('${k}')">📥 Excel / CSV డౌన్‌లోడ్</button>
        <button class="b n" onclick="window.print()">🖨️ PDF / ప్రింట్</button>
      </div>
    </div>
    <div class="st">
      <div>మొత్తం ఎంట్రీలు<strong>${rows.length}</strong></div>
      <div>మొత్తం విలువ<strong>₹${total.toLocaleString('en-IN')}</strong></div>
    </div>
    <div class="tw">
      <table id="lst_tbl">
        <tr><th>#</th><th>తేదీ</th><th>పేరు</th><th>వివరం</th><th>గ్రామం</th><th>మొత్తం</th><th>స్థితి / Txn</th></tr>
        ${rows.map((r, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${esc(r.date || '-')}</td>
            <td><b>${esc(r.name)}</b></td>
            <td>${esc(r.planLabel || r.policyLabel || r.purpose || (r.to ? 'ఎవరికి: ' + r.to : '') || r.event || r.note || '-')}</td>
            <td>${esc(r.village || '-')}</td>
            <td><b>₹${esc(r.amount || 0)}</b></td>
            <td>${r.txn ? `<span class="badge demo">${esc(r.status || 'DEMO')}</span> ${esc(r.txn)}` : esc(r.event || '-')}</td>
          </tr>`).join('')}
      </table>
    </div>`;
}

function exportListCSV(k) {
  const rows = itemsOf(k);
  exportCSV(`BAS_${k}_list.csv`,
    ['తేదీ', 'పేరు', 'వివరం', 'గ్రామం', 'మొత్తం', 'Txn ID', 'స్థితి'],
    rows.map(r => [r.date || '', r.name || '', r.planLabel || r.policyLabel || r.purpose || r.to || r.event || r.note || '', r.village || '', r.amount || 0, r.txn || '', r.status || ''])
  );
}

// ---------------- 21. Income / Expenses / Balance Sheet ----------------
function financeView() {
  const period = window._finPeriod || 'all';
  const now = new Date();
  const curMonth = now.toISOString().slice(0, 7);
  const curYear = now.toISOString().slice(0, 4);

  const matchPeriod = r => {
    const iso = r.isoDate || (r.createdAt ? r.createdAt.slice(0, 10) : '');
    if (period === 'month') return iso.startsWith(curMonth);
    if (period === 'year') return iso.startsWith(curYear);
    return true;
  };

  const payRows = [
    ...itemsOf('member').map(r => ({ ...r, cat: 'సభ్యత్వం', type: 'in' })),
    ...itemsOf('insure').map(r => ({ ...r, cat: 'ఇన్సూరెన్స్', type: 'in' })),
    ...itemsOf('donate').map(r => ({ ...r, cat: 'డోనేషన్స్', type: 'in' }))
  ].filter(matchPeriod);

  const manual = itemsOf('fin').filter(matchPeriod);
  const payIn = payRows.reduce((s, r) => s + (Number(r.amount) || 0), 0);
  const manIn = manual.filter(r => r.type === 'in').reduce((s, r) => s + (Number(r.amount) || 0), 0);
  const totalIn = payIn + manIn;
  const totalOut = manual.filter(r => r.type === 'out').reduce((s, r) => s + (Number(r.amount) || 0), 0);

  return `
    <div class="toolbar no-print">
      <div class="filters">
        <select onchange="window._finPeriod=this.value;render()">
          <option value="all" ${period === 'all' ? 'selected' : ''}>అన్ని కాలాలు (All Time)</option>
          <option value="month" ${period === 'month' ? 'selected' : ''}>ఈ నెల (${curMonth})</option>
          <option value="year" ${period === 'year' ? 'selected' : ''}>ఈ సంవత్సరం (${curYear})</option>
        </select>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="b o" onclick="exportFinanceCSV()">📥 Excel / CSV</button>
        <button class="b n" onclick="window.print()">🖨️ PDF / ప్రింట్</button>
      </div>
    </div>

    <div class="st">
      <div>మొత్తం జమలు (Income)<strong style="color:var(--green)">₹${totalIn.toLocaleString('en-IN')}</strong></div>
      <div>మొత్తం ఖర్చులు (Expenses)<strong style="color:#b91c1c">₹${totalOut.toLocaleString('en-IN')}</strong></div>
      <div>నికర బ్యాలెన్స్ (Balance)<strong>₹${(totalIn - totalOut).toLocaleString('en-IN')}</strong></div>
    </div>
    <p class="note">సభ్యత్వం, ఇన్సూరెన్స్ మరియు డోనేషన్స్ ద్వారా వచ్చిన ఆదాయం (₹${payIn.toLocaleString('en-IN')}) ఆటోమేటిక్‌గా జమలలో కలుస్తుంది.</p>

    ${isAdmin() ? `
      <details open style="margin-bottom:12px" class="no-print">
        <summary style="cursor:pointer;font-weight:700;color:var(--sf)">➕ కొత్త జమ / ఖర్చు నమోదు చేయండి</summary>
        <div class="form-grid">
          <div class="field"><label>రకం</label>
            <select id="fin_type"><option value="in">జమ (Income)</option><option value="out">ఖర్చు (Expense)</option></select>
          </div>
          <div class="field"><label>విభాగం (Category)</label><input id="fin_cat" placeholder="సభ నిర్వహణ / సహాయం / ఇతర"></div>
          <div class="field"><label>వివరం</label><input id="fin_note" placeholder="పూర్తి వివరం"></div>
          <div class="field"><label>మొత్తం ₹ *</label><input id="fin_amt" type="number" placeholder="మొత్తం ₹"></div>
          <div class="field"><label>తేదీ</label><input id="fin_date" type="date" value="${now.toISOString().slice(0, 10)}"></div>
        </div>
        <button class="b" onclick="saveFinance()">💾 నమోదు చేయి</button>
      </details>` : ''}

    <h3>📒 జమలు & ఖర్చుల పట్టీ</h3>
    <div class="tw">
      <table>
        <tr><th>తేదీ</th><th>రకం</th><th>విభాగం</th><th>వివరం</th><th>మొత్తం ₹</th>${isAdmin() ? '<th class="no-print">చర్య</th>' : ''}</tr>
        ${manual.slice().reverse().map(r => `
          <tr>
            <td>${esc(r.isoDate || r.date || '-')}</td>
            <td><span class="badge ${r.type === 'in' ? 'ok' : 'blocked'}">${r.type === 'in' ? 'జమ' : 'ఖర్చు'}</span></td>
            <td>${esc(r.category || '-')}</td>
            <td>${esc(r.note || '-')}</td>
            <td><b>₹${esc(r.amount)}</b></td>
            ${isAdmin() ? `<td class="no-print"><button class="b r" onclick="delItem('fin','${esc(r.id)}')">X</button></td>` : ''}
          </tr>`).join('')}
      </table>
    </div>

    <h3 style="margin-top:16px">💳 చెల్లింపు రికార్డులు (సభ్యత్వం / ఇన్సూరెన్స్ / డోనేషన్స్)</h3>
    <div class="tw">
      <table>
        <tr><th>తేదీ</th><th>విభాగం</th><th>పేరు</th><th>మొత్తం ₹</th><th>Txn ID</th></tr>
        ${payRows.slice().reverse().map(r => `
          <tr>
            <td>${esc(r.date || '-')}</td>
            <td>${esc(r.cat)}</td>
            <td>${esc(r.name)}</td>
            <td><b>₹${esc(r.amount)}</b></td>
            <td>${esc(r.txn || '-')}</td>
          </tr>`).join('')}
      </table>
    </div>`;
}

async function saveFinance() {
  const amt = Number($('fin_amt').value);
  if (!(amt > 0)) return alert('మొత్తం ₹ రాయండి');
  const d = $('fin_date').value;
  try {
    await api('/items/fin', {
      method: 'POST',
      json: { type: $('fin_type').value, category: $('fin_cat').value, note: $('fin_note').value, amount: amt, isoDate: d, date: d }
    });
    render();
  } catch (e) { errAlert(e); }
}

function exportFinanceCSV() {
  const rows = [
    ...itemsOf('fin').map(r => [r.isoDate || r.date || '', r.type === 'in' ? 'జమ' : 'ఖర్చు', r.category || '', r.note || '', r.amount]),
    ...itemsOf('member').map(r => [r.date || '', 'జమ', 'సభ్యత్వం', r.name, r.amount]),
    ...itemsOf('insure').map(r => [r.date || '', 'జమ', 'ఇన్సూరెన్స్', r.name, r.amount]),
    ...itemsOf('donate').map(r => [r.date || '', 'జమ', 'డోనేషన్', r.name, r.amount])
  ];
  exportCSV('BAS_Finance_Sheet.csv', ['తేదీ', 'రకం', 'విభాగం', 'వివరం', 'మొత్తం ₹'], rows);
}

// ---------------- Admin Panel ----------------
async function adminView() {
  const [dash, usersRaw, memberApps] = await Promise.all([
    api('/admin/dashboard'),
    api('/users'),
    api('/items/member')
  ]);

  const order = { pending: 0, ok: 1, blocked: 2, rejected: 3 };
  const users = usersRaw.slice().sort((a, b) => (order[a.st] ?? 9) - (order[b.st] ?? 9));

  const statusBadge = st => {
    if (st === 'ok') return '<span class="badge ok">✅ ఆమోదించబడింది</span>';
    if (st === 'pending') return '<span class="badge pending">⏳ పెండింగ్</span>';
    if (st === 'blocked') return '<span class="badge blocked">🚫 బ్లాక్</span>';
    return '<span class="badge blocked">❌ తిరస్కరించబడింది</span>';
  };

  return `
    <div class="card">
      <h2>⚙️ అడ్మిన్ ప్యానెల్ (Admin Dashboard) <button class="b s n" onclick="render()">🔄 రిఫ్రెష్</button></h2>
      <div class="st">
        <div>మొత్తం యూజర్లు<strong>${dash.usersTotal}</strong></div>
        <div>ఆమోదం పెండింగ్<strong style="color:#b45309">${dash.usersPending}</strong></div>
        <div>కుటుంబ సభ్యులు<strong>${dash.familyCount}</strong></div>
        <div>సభ్యత్వ దరఖాస్తులు<strong>${dash.memberCount}</strong></div>
        <div>పెళ్లి సంబంధాలు<strong>${dash.biodataCount}</strong></div>
        <div>డోనేషన్స్ మొత్తం<strong>₹${dash.donateTotal.toLocaleString('en-IN')}</strong></div>
        <div>ఇన్సూరెన్స్ (${dash.insureCount})<strong>₹${dash.insureTotal.toLocaleString('en-IN')}</strong></div>
        <div>నికర బ్యాలెన్స్<strong style="color:var(--green)">₹${dash.balance.toLocaleString('en-IN')}</strong></div>
        <div>గ్యాలరీ ఫోటోలు<strong>${dash.galleryCount}</strong></div>
      </div>
    </div>

    <div class="card">
      <h2>👥 యూజర్ ఖాతాల నిర్వహణ (సభ్యులు & అడ్మిన్లు)</h2>
      <div class="toolbar">
        <input placeholder="🔍 పేరు / ఫోన్ / గ్రామం వెతకండి" oninput="filterTable('adm_users_tbl', this.value)">
      </div>
      <div class="tw">
        <table id="adm_users_tbl">
          <tr><th>పేరు</th><th>ఫోన్</th><th>గ్రామం</th><th>పాత్ర</th><th>స్థితి</th><th>చర్యలు</th></tr>
          ${users.map(u => `
            <tr>
              <td><b>${esc(u.name)}</b></td>
              <td>${esc(u.phone)}</td>
              <td>${esc(u.village || '-')}</td>
              <td><span class="badge ${u.role === 'admin' ? 'demo' : 'ok'}">${u.role === 'admin' ? 'అడ్మిన్' : 'కుటుంబ సభ్యుడు'}</span></td>
              <td>${statusBadge(u.st)}</td>
              <td style="white-space:nowrap">
                ${u.id !== U.id ? `
                  ${u.st !== 'ok' ? `<button class="b g s" onclick="setUserStatus('${esc(u.id)}','ok',this)">✅ ఆమోదించు</button> ` : ''}
                  ${u.st === 'pending' ? `<button class="b w" onclick="setUserStatus('${esc(u.id)}','rejected',this)">❌ తిరస్కరించు</button> ` : ''}
                  ${u.st === 'ok' ? `<button class="b w" onclick="setUserStatus('${esc(u.id)}','blocked',this)">🚫 బ్లాక్</button> ` : ''}
                  ${u.st === 'blocked' ? `<button class="b g s" onclick="setUserStatus('${esc(u.id)}','ok',this)">🔓 అన్‌బ్లాక్</button> ` : ''}
                  <button class="b o s" onclick="toggleUserRole('${esc(u.id)}','${u.role === 'admin' ? 'member' : 'admin'}')">${u.role === 'admin' ? '👤 సభ్యుడిగా' : '⭐ అడ్మిన్‌గా'}</button>
                  <button class="b n s" onclick="resetUserPw('${esc(u.id)}')">🔑 పాస్‌వర్డ్</button>
                  <button class="b r" onclick="delUser('${esc(u.id)}')">🗑️</button>
                ` : '<i>మీ ఖాతా</i>'}
              </td>
            </tr>`).join('')}
        </table>
      </div>
    </div>

    <div class="card">
      <h2>🪪 సభ్యత్వ దరఖాస్తులు & చెల్లింపులు (${memberApps.length})</h2>
      ${memberApps.length ? `
        <div class="tw">
          <table>
            <tr><th>తేదీ</th><th>పేరు</th><th>ఫోన్ / గ్రామం</th><th>ప్లాన్</th><th>మొత్తం</th><th>Txn ID</th><th>చర్య</th></tr>
            ${memberApps.slice().reverse().map(m => `
              <tr>
                <td>${esc(m.date || '-')}</td>
                <td><b>${esc(m.name)}</b></td>
                <td>${esc(m.phone || '-')} ${m.village ? '• ' + esc(m.village) : ''}</td>
                <td>${esc(m.planLabel || '-')}</td>
                <td><b>₹${esc(m.amount || 0)}</b></td>
                <td><span class="badge demo">${esc(m.status || 'DEMO')}</span> ${esc(m.txn || '')}</td>
                <td><button class="b r" onclick="delItem('member','${esc(m.id)}')">🗑️</button></td>
              </tr>`).join('')}
          </table>
        </div>` : '<p>ఇంకా సభ్యత్వ దరఖాస్తులు లేవు.</p>'}
    </div>

    <div class="card">
      <h2>🖼️ వెబ్‌సైట్ సెట్టింగ్స్ & హెడర్ పేర్లు</h2>
      <div class="form-grid">
        <div class="field"><label>ఎడమ ఫోటో పేరు (సోదరుడు 1)</label><input id="set_n0" value="${esc(SETTINGS.names[0] || '')}"></div>
        <div class="field"><label>ఎడమ ఫోటో హోదా</label><input id="set_r0" value="${esc(SETTINGS.roles[0] || '')}"></div>
        <div class="field"><label>కుడి ఫోటో పేరు (సోదరుడు 2)</label><input id="set_n1" value="${esc(SETTINGS.names[1] || '')}"></div>
        <div class="field"><label>కుడి ఫోటో హోదా</label><input id="set_r1" value="${esc(SETTINGS.roles[1] || '')}"></div>
        <div class="field"><label>మూడో ఫోటో పేరు</label><input id="set_n2" value="${esc(SETTINGS.names[2] || '')}"></div>
        <div class="field"><label>మూడో ఫోటో హోదా</label><input id="set_r2" value="${esc(SETTINGS.roles[2] || '')}"></div>
        <div class="field" style="grid-column:1/-1"><label>స్క్రోలింగ్ నోటీసు (Marquee)</label><input id="set_mq" value="${esc(SETTINGS.marquee || '')}"></div>
        <div class="field"><label>చిరునామా</label><input id="set_addr" value="${esc(SETTINGS.address || '')}"></div>
        <div class="field"><label>సంప్రదింపు వివరాలు</label><input id="set_cnt" value="${esc(SETTINGS.contact || '')}"></div>
        <div class="field"><label>WhatsApp లింక్</label><input id="set_wa" value="${esc((SETTINGS.socials || {}).whatsapp || '')}"></div>
        <div class="field"><label>YouTube లింక్</label><input id="set_yt" value="${esc((SETTINGS.socials || {}).youtube || '')}"></div>
        <div class="field"><label>Facebook లింక్</label><input id="set_fb" value="${esc((SETTINGS.socials || {}).facebook || '')}"></div>
        <div class="field"><label>Instagram లింక్</label><input id="set_ig" value="${esc((SETTINGS.socials || {}).instagram || '')}"></div>
      </div>
      <button class="b g" onclick="saveSettings()">💾 సెట్టింగ్స్ సేవ్ చేయండి</button>
    </div>

    <div class="card">
      <h2>🛠️ అన్ని విభాగాల నిర్వహణ (Quick Links)</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${Object.entries(MODS).map(([k, v]) => `<button class="b n" onclick="go('${k}')">${v.icon} ${esc(v.title)}</button>`).join('')}
      </div>
    </div>`;
}

async function setUserStatus(id, st, btn) {
  if (btn) btn.disabled = true;
  try {
    await api(`/users/${id}/status`, { method: 'POST', json: { st } });
    await render();
  } catch (e) {
    if (btn) btn.disabled = false;
    errAlert(e);
  }
}

async function toggleUserRole(id, role) {
  if (!confirm(`ఈ యూజర్ పాత్రను "${role === 'admin' ? 'అడ్మిన్' : 'కుటుంబ సభ్యుడు'}" గా మార్చాలా?`)) return;
  try { await api(`/users/${id}/role`, { method: 'POST', json: { role } }); render(); } catch (e) { errAlert(e); }
}

async function resetUserPw(id) {
  const pw = prompt('కొత్త పాస్‌వర్డ్ రాయండి (కనీసం 4 అక్షరాలు):');
  if (!pw) return;
  try { await api(`/users/${id}/reset-password`, { method: 'POST', json: { pw } }); alert('✅ పాస్‌వర్డ్ మార్చబడింది'); } catch (e) { errAlert(e); }
}

async function delUser(id) {
  if (!confirm('ఈ యూజర్ ఖాతాను శాశ్వతంగా తొలగించాలా?')) return;
  try { await api(`/users/${id}`, { method: 'DELETE' }); render(); } catch (e) { errAlert(e); }
}

async function saveSettings() {
  try {
    const payload = {
      names: [$('set_n0').value, $('set_n1').value, $('set_n2').value],
      roles: [$('set_r0').value, $('set_r1').value, $('set_r2').value],
      marquee: $('set_mq').value,
      address: $('set_addr').value,
      contact: $('set_cnt').value,
      socials: {
        whatsapp: $('set_wa').value,
        youtube: $('set_yt').value,
        facebook: $('set_fb').value,
        instagram: $('set_ig').value
      }
    };
    const res = await api('/settings', { method: 'PUT', json: payload });
    SETTINGS = { ...SETTINGS, ...res.settings };
    alert('✅ సెట్టింగ్స్ సేవ్ అయ్యాయి');
    render();
  } catch (e) { errAlert(e); }
}

// ---------------- Shared Search Helpers ----------------
function filterClass(selector, query) {
  const q = (query || '').toLowerCase();
  document.querySelectorAll(selector).forEach(el => {
    el.style.display = !q || el.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
}

function filterTable(tableId, query) {
  const q = (query || '').toLowerCase();
  const rows = document.querySelectorAll(`#${tableId} tr`);
  rows.forEach((tr, i) => {
    if (i === 0) return;
    tr.style.display = !q || tr.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
}

// ---------------- Interactive Vinayaka Intro Animation & Boot ----------------
let INTRO_TIMER = null;

function extendIntroTimer(ms = 10000) {
  if (INTRO_TIMER) clearTimeout(INTRO_TIMER);
  INTRO_TIMER = setTimeout(closeIntroScreen, ms);
}

function closeIntroScreen() {
  const el = $('intro');
  if (!el) return;
  if (INTRO_TIMER) clearTimeout(INTRO_TIMER);
  el.style.opacity = '0';
  el.style.pointerEvents = 'none';
  setTimeout(() => el.remove(), 850);
  try { sessionStorage.bas_intro = '1'; } catch (e) {}
}

function playBellChime() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    [880, 1320, 1760].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.08 / (i + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.45);
    });
  } catch (e) {}
}

function spawnBurst(cx, cy, count = 14) {
  const icons = ['🌸', '🌼', '🌺', '✨', '🪷', '🪔'];
  for (let i = 0; i < count; i++) {
    const sp = document.createElement('span');
    sp.className = 'burst-pt';
    sp.textContent = icons[i % icons.length];
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const dist = 65 + Math.random() * 95;
    sp.style.left = cx + 'px';
    sp.style.top = cy + 'px';
    sp.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    sp.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
    document.body.appendChild(sp);
    setTimeout(() => sp.remove(), 1050);
  }
}

function blessVinayaka(ev) {
  extendIntroTimer(12000);
  playBellChime();
  const frame = $('vinayaka_frame');
  if (frame) {
    frame.classList.add('blessed');
    setTimeout(() => frame.classList.remove('blessed'), 900);
    const ring = document.createElement('div');
    ring.className = 'ripple-ring';
    frame.appendChild(ring);
    setTimeout(() => ring.remove(), 950);

    const rect = frame.getBoundingClientRect();
    const cx = ev && ev.clientX ? ev.clientX : rect.left + rect.width / 2;
    const cy = ev && ev.clientY ? ev.clientY : rect.top + rect.height / 2;
    spawnBurst(cx, cy, 16);
  }
}

function ringBell() {
  extendIntroTimer(10000);
  playBellChime();
  const b = $('intro_bell');
  if (b) {
    b.classList.remove('ringing');
    void b.offsetWidth;
    b.classList.add('ringing');
    const r = b.getBoundingClientRect();
    spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 10);
  }
}

function triggerAarti() {
  extendIntroTimer(12000);
  playBellChime();
  const st = $('vinayaka_stage');
  if (st) {
    st.classList.add('aarti-on');
    setTimeout(() => st.classList.remove('aarti-on'), 7200);
  }
}

function showerFlowers(count = 28) {
  extendIntroTimer(10000);
  const pts = $('pts');
  if (!pts) return;
  for (let i = 0; i < count; i++) {
    const sp = document.createElement('span');
    sp.className = 'pt';
    sp.textContent = ['🌸', '🌼', '🌺', '🪷', '✨'][i % 5];
    sp.style.cssText = `left:${Math.random() * 100}%;font-size:${18 + Math.random() * 18}px;animation-duration:${2.6 + Math.random() * 2.4}s;animation-delay:${Math.random() * 0.8}s`;
    pts.appendChild(sp);
    setTimeout(() => sp.remove(), 5500);
  }
}

function replayIntro() {
  try { sessionStorage.removeItem('bas_intro'); } catch (e) {}
  location.reload();
}

(function initIntro() {
  try {
    if (sessionStorage.bas_intro) {
      $('intro').remove();
      return;
    }
  } catch (e) {}

  showerFlowers(26);

  // 3D interactive tilt following cursor / touch
  const introEl = $('intro');
  const frame = $('vinayaka_frame');
  if (introEl && frame) {
    const tilt = (x, y) => {
      const rx = ((y / window.innerHeight) - 0.5) * -18;
      const ry = ((x / window.innerWidth) - 0.5) * 18;
      frame.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
    };
    introEl.addEventListener('mousemove', e => tilt(e.clientX, e.clientY));
    introEl.addEventListener('touchmove', e => {
      if (e.touches && e.touches[0]) tilt(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    introEl.addEventListener('mouseleave', () => { frame.style.transform = ''; });
  }

  $('skip').onclick = closeIntroScreen;
  extendIntroTimer(6000);
})();

window.addEventListener('hashchange', render);

(async function boot() {
  try {
    const s = await fetch('/api/settings').then(r => r.json());
    SETTINGS = { ...SETTINGS, ...s };
  } catch (e) {}
  if (TOKEN) {
    try { U = (await api('/me')).u; } catch (e) {}
  }
  render();
})();

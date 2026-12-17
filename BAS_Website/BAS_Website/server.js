const express = require('express');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { DEFAULT_CHAPTERS, DEFAULT_SETTINGS } = require('./seed');

const SECRET = process.env.JWT_SECRET || 'change-this-secret';
const PORT = process.env.PORT || 3000;
const IS_VERCEL = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const BUNDLED_DB = path.join(__dirname, 'data', 'db.json');
const DATA_DIR = IS_VERCEL ? path.join('/tmp', 'bas-data') : path.join(__dirname, 'data');
const UPLOAD_DIR = IS_VERCEL ? path.join('/tmp', 'bas-uploads') : path.join(__dirname, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'db.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
if (IS_VERCEL && !fs.existsSync(DB_FILE) && fs.existsSync(BUNDLED_DB)) {
  try { fs.copyFileSync(BUNDLED_DB, DB_FILE); } catch (e) {}
}

const KEYS = ['family', 'member', 'insure', 'donate', 'katnalu', 'biodata', 'board', 'exboard', 'honor', 'vcom', 'core', 'gallery', 'fin'];
const PAY_KEYS = ['member', 'insure', 'donate'];
const MEMBER_OPEN_KEYS = ['family', 'biodata', ...PAY_KEYS];
const TEXT_KEYS = ['history', 'aims', 'bylaw'];

function loadDb() {
  let data = { users: [], items: {}, text: {}, chapters: {}, settings: { ...DEFAULT_SETTINGS }, names: ['', '', ''] };
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      data = { ...data, ...raw };
    } catch (err) {
      console.error('Failed to parse db.json, using defaults:', err.message);
    }
  }
  if (!Array.isArray(data.users)) data.users = [];
  if (!data.items || typeof data.items !== 'object') data.items = {};
  if (!data.text || typeof data.text !== 'object') data.text = {};
  if (!data.chapters || typeof data.chapters !== 'object') data.chapters = {};
  if (!data.settings || typeof data.settings !== 'object') data.settings = { ...DEFAULT_SETTINGS };

  // Keep settings.names synced with legacy db.names, and fill defaults if empty
  if (Array.isArray(data.names) && (!Array.isArray(data.settings.names) || data.settings.names.every(x => !x))) {
    data.settings.names = [0, 1, 2].map(i => String(data.names[i] || ''));
  }
  data.settings = { ...DEFAULT_SETTINGS, ...data.settings };
  const curNames = [0, 1, 2].map(i => String((data.settings.names || [])[i] || ''));
  const curRoles = [0, 1, 2].map(i => String((data.settings.roles || [])[i] || ''));
  data.settings.names = curNames.every(x => !x) ? [...DEFAULT_SETTINGS.names] : curNames;
  data.settings.roles = curRoles.every(x => !x) ? [...DEFAULT_SETTINGS.roles] : curRoles;
  data.names = [...data.settings.names];

  // Seed default chapters if empty (or migrate legacy db.text if present)
  for (const k of TEXT_KEYS) {
    if (!Array.isArray(data.chapters[k]) || data.chapters[k].length === 0) {
      if (data.text[k] && String(data.text[k]).trim()) {
        data.chapters[k] = [{ id: `${k}-1`, title: 'అధ్యాయం 1', body: String(data.text[k]) }];
      } else {
        data.chapters[k] = DEFAULT_CHAPTERS[k].map(c => ({ ...c }));
      }
    }
  }
  return data;
}

const db = loadDb();
const save = () => fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));

if (!db.users.some(u => u.role === 'admin')) {
  db.users.push({
    id: 'admin1',
    name: 'Admin',
    phone: process.env.ADMIN_PHONE || 'admin',
    village: 'Headquarters',
    pw: bcrypt.hashSync(process.env.ADMIN_PASS || 'admin123', 8),
    role: 'admin',
    st: 'ok',
    createdAt: new Date().toISOString()
  });
}
save();

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '');
      cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext || '.jpg'}`);
    }
  }),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /^image\//.test(file.mimetype))
});

const app = express();
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(UPLOAD_DIR));
app.use(express.static(path.join(__dirname, 'public')));

const pubUser = u => ({
  id: u.id,
  name: u.name,
  phone: u.phone,
  village: u.village || '',
  photo: u.photo || '',
  role: u.role,
  st: u.st,
  createdAt: u.createdAt || ''
});

const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function removeUploadedFile(photoUrl) {
  if (!photoUrl || !String(photoUrl).startsWith('/uploads/')) return;
  const full = path.join(UPLOAD_DIR, path.basename(photoUrl));
  fs.unlink(full, () => {});
}

// Auth middlewares
const auth = (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const payload = jwt.verify(token, SECRET);
    const user = db.users.find(u => u.id === payload.id && u.st === 'ok');
    if (!user) throw new Error('Unauthorized');
    req.u = user;
    next();
  } catch (err) {
    res.status(401).json({ e: 'దయచేసి మళ్లీ లాగిన్ చేయండి' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.u.role === 'admin') return next();
  res.status(403).json({ e: 'అడ్మిన్ అనుమతి మాత్రమే' });
};

const validKey = (req, res, next) => {
  if (KEYS.includes(req.params.k)) return next();
  res.status(404).json({ e: 'విభాగం కనుగొనబడలేదు' });
};

function sanitizeBody(body) {
  const out = {};
  for (const k in body || {}) {
    if (k === 'id' || k === 'by' || k === 'txn' || k === 'status') continue;
    const val = body[k];
    if (typeof val === 'string' || typeof val === 'number') {
      out[k] = String(val).trim().slice(0, 1500);
    }
  }
  if (out.amount !== undefined && out.amount !== '' && Number.isFinite(Number(out.amount))) {
    out.amount = Number(out.amount);
  }
  return out;
}

// Payment Gateway Adapter (Demo Only - replace with Razorpay/Stripe adapter later)
function processDemoPayment({ amount, method }) {
  const allowedMethods = ['UPI', 'Card', 'NetBanking'];
  const chosenMethod = allowedMethods.includes(method) ? method : 'UPI';
  return {
    status: 'DEMO',
    method: chosenMethod,
    txn: 'DEMO' + Date.now().toString().slice(-8) + Math.floor(10 + Math.random() * 89),
    date: new Date().toLocaleDateString('en-IN'),
    isoDate: new Date().toISOString().slice(0, 10),
    amount: Number(amount)
  };
}

// ---------------- Auth & Profile Routes ----------------
app.post('/api/register', (req, res) => {
  const { name, phone, village, pw } = req.body || {};
  const cleanPhone = String(phone || '').trim();
  if (!name || !cleanPhone || !pw || String(pw).length < 4) {
    return res.status(400).json({ e: 'పేరు, ఫోన్ నంబర్ మరియు కనీసం 4 అక్షరాల పాస్‌వర్డ్ రాయండి' });
  }
  if (db.users.some(u => u.phone === cleanPhone)) {
    return res.status(400).json({ e: 'ఈ ఫోన్ నంబర్ ఇప్పటికే నమోదు అయింది' });
  }
  db.users.push({
    id: genId(),
    name: String(name).trim().slice(0, 80),
    phone: cleanPhone.slice(0, 20),
    village: String(village || '').trim().slice(0, 80),
    photo: '',
    pw: bcrypt.hashSync(String(pw), 8),
    role: 'member',
    st: 'pending',
    createdAt: new Date().toISOString()
  });
  save();
  res.json({ ok: 1 });
});

app.post('/api/login', (req, res) => {
  const { phone, pw } = req.body || {};
  const cleanPhone = String(phone || '').trim();
  const user = db.users.find(u => u.phone === cleanPhone);
  if (!user || !bcrypt.compareSync(String(pw || ''), user.pw)) {
    return res.status(400).json({ e: 'ఫోన్ నంబర్ లేదా పాస్‌వర్డ్ తప్పు' });
  }
  if (user.st === 'pending') {
    return res.status(403).json({ e: 'మీ ఖాతా ఇంకా అడ్మిన్ ఆమోదం కోసం వేచి ఉంది' });
  }
  if (user.st === 'blocked') {
    return res.status(403).json({ e: 'మీ ఖాతా బ్లాక్ చేయబడింది. అడ్మిన్‌ను సంప్రదించండి' });
  }
  if (user.st === 'rejected') {
    return res.status(403).json({ e: 'మీ ఖాతా తిరస్కరించబడింది' });
  }
  if (user.st !== 'ok') {
    return res.status(403).json({ e: 'ఖాతా అనుమతి లేదు' });
  }
  const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: '30d' });
  res.json({ token, u: pubUser(user) });
});

app.get('/api/me', auth, (req, res) => {
  res.json({ u: pubUser(req.u) });
});

app.put('/api/me', auth, upload.single('photo'), (req, res) => {
  const { name, village, oldPw, newPw } = req.body || {};
  if (name && String(name).trim()) {
    req.u.name = String(name).trim().slice(0, 80);
  }
  if (village !== undefined) {
    req.u.village = String(village).trim().slice(0, 80);
  }
  if (req.file) {
    removeUploadedFile(req.u.photo);
    req.u.photo = '/uploads/' + req.file.filename;
  }
  if (newPw) {
    if (String(newPw).length < 4) {
      return res.status(400).json({ e: 'కొత్త పాస్‌వర్డ్ కనీసం 4 అక్షరాలు ఉండాలి' });
    }
    if (!oldPw || !bcrypt.compareSync(String(oldPw), req.u.pw)) {
      return res.status(400).json({ e: 'పాత పాస్‌వర్డ్ సరిపోలలేదు' });
    }
    req.u.pw = bcrypt.hashSync(String(newPw), 8);
  }
  save();
  res.json({ u: pubUser(req.u) });
});

app.get('/api/my-payments', auth, (req, res) => {
  const mine = k => (db.items[k] || []).filter(x => x.by === req.u.id || (x.phone && x.phone === req.u.phone));
  res.json({
    member: mine('member'),
    insure: mine('insure'),
    donate: mine('donate')
  });
});

// ---------------- Settings Routes ----------------
app.get('/api/settings', (req, res) => {
  res.json({
    names: db.settings.names,
    roles: db.settings.roles,
    marquee: db.settings.marquee,
    contact: db.settings.contact,
    address: db.settings.address,
    demoMode: true
  });
});

app.put('/api/settings', auth, adminOnly, (req, res) => {
  const body = req.body || {};
  if (Array.isArray(body.names)) {
    db.settings.names = [0, 1, 2].map(i => String(body.names[i] || '').trim().slice(0, 60));
    db.names = [...db.settings.names];
  }
  if (Array.isArray(body.roles)) {
    db.settings.roles = [0, 1, 2].map(i => String(body.roles[i] || '').trim().slice(0, 60));
  }
  if (body.marquee !== undefined) db.settings.marquee = String(body.marquee).trim().slice(0, 400);
  if (body.contact !== undefined) db.settings.contact = String(body.contact).trim().slice(0, 160);
  if (body.address !== undefined) db.settings.address = String(body.address).trim().slice(0, 160);
  save();
  res.json({ ok: 1, settings: db.settings });
});

// ---------------- Items CRUD Routes ----------------
app.get('/api/items/:k', auth, validKey, (req, res) => {
  res.json(db.items[req.params.k] || []);
});

app.post(
  '/api/items/:k',
  auth,
  validKey,
  (req, res, next) => {
    if (req.u.role === 'admin' || MEMBER_OPEN_KEYS.includes(req.params.k)) return next();
    return res.status(403).json({ e: 'అడ్మిన్ మాత్రమే ఈ విభాగంలో చేర్చగలరు' });
  },
  upload.single('photo'),
  (req, res) => {
    const k = req.params.k;
    const item = sanitizeBody(req.body);
    if (req.file) item.photo = '/uploads/' + req.file.filename;
    item.id = genId();
    item.by = req.u.id;
    item.createdAt = new Date().toISOString();

    if (PAY_KEYS.includes(k)) {
      if (!(item.amount > 0)) {
        return res.status(400).json({ e: 'చెల్లుబాటు అయ్యే మొత్తం ₹ రాయండి' });
      }
      const receipt = processDemoPayment({ amount: item.amount, method: item.method });
      Object.assign(item, receipt);
      if (!item.name) item.name = req.u.name;
      if (!item.phone) item.phone = req.u.phone;
      if (!item.village) item.village = req.u.village || '';
    }

    if (k === 'katnalu' || k === 'fin') {
      if (!item.date) item.date = new Date().toLocaleDateString('en-IN');
      if (!item.isoDate) item.isoDate = new Date().toISOString().slice(0, 10);
    }

    if (k === 'gallery' && !item.photo) {
      return res.status(400).json({ e: 'ఫోటో అవసరం' });
    }

    db.items[k] = db.items[k] || [];
    db.items[k].push(item);
    save();
    res.json(item);
  }
);

app.post('/api/gallery/bulk', auth, adminOnly, upload.array('photos', 30), (req, res) => {
  const files = req.files || [];
  if (!files.length) return res.status(400).json({ e: 'కనీసం ఒక ఫోటో ఎంచుకోండి' });
  const album = String((req.body || {}).album || 'సాధారణ').trim().slice(0, 80);
  const caption = String((req.body || {}).caption || '').trim().slice(0, 200);
  db.items.gallery = db.items.gallery || [];
  const added = files.map(f => {
    const entry = {
      id: genId(),
      album,
      caption,
      photo: '/uploads/' + f.filename,
      date: new Date().toLocaleDateString('en-IN'),
      by: req.u.id,
      createdAt: new Date().toISOString()
    };
    db.items.gallery.push(entry);
    return entry;
  });
  save();
  res.json({ ok: 1, count: added.length, items: added });
});

app.put('/api/items/:k/:id', auth, validKey, upload.single('photo'), (req, res) => {
  const k = req.params.k;
  const arr = db.items[k] || [];
  const idx = arr.findIndex(x => x.id === req.params.id);
  if (idx < 0) return res.status(404).json({ e: 'రికార్డు కనుగొనబడలేదు' });

  const existing = arr[idx];
  const isOwnerEditable = (k === 'family' || k === 'biodata') && existing.by === req.u.id;
  if (req.u.role !== 'admin' && !isOwnerEditable) {
    return res.status(403).json({ e: 'సవరించడానికి అనుమతి లేదు' });
  }

  const updates = sanitizeBody(req.body);
  if (req.file) {
    removeUploadedFile(existing.photo);
    updates.photo = '/uploads/' + req.file.filename;
  }
  // Preserve protected payment fields
  if (PAY_KEYS.includes(k)) {
    delete updates.txn;
    delete updates.status;
  }
  arr[idx] = { ...existing, ...updates, updatedAt: new Date().toISOString() };
  save();
  res.json(arr[idx]);
});

app.delete('/api/items/:k/:id', auth, validKey, (req, res) => {
  const k = req.params.k;
  const arr = db.items[k] || [];
  const idx = arr.findIndex(x => x.id === req.params.id);
  if (idx < 0) return res.status(404).json({ e: 'రికార్డు కనుగొనబడలేదు' });

  const existing = arr[idx];
  const isOwnerDeletable = (k === 'family' || k === 'biodata') && existing.by === req.u.id;
  if (req.u.role !== 'admin' && !isOwnerDeletable) {
    return res.status(403).json({ e: 'తొలగించడానికి అనుమతి లేదు' });
  }

  removeUploadedFile(existing.photo);
  arr.splice(idx, 1);
  save();
  res.json({ ok: 1 });
});

// ---------------- Chapters / Text / Bylaws ----------------
app.get('/api/chapters/:k', auth, (req, res) => {
  const k = req.params.k;
  if (!TEXT_KEYS.includes(k)) return res.status(404).json({ e: 'not found' });
  res.json(db.chapters[k] || []);
});

app.post('/api/chapters/:k', auth, adminOnly, (req, res) => {
  const k = req.params.k;
  if (!TEXT_KEYS.includes(k)) return res.status(404).json({ e: 'not found' });
  const { title, body } = req.body || {};
  if (!title || !body) return res.status(400).json({ e: 'శీర్షిక మరియు వివరాలు రాయండి' });
  const chapter = {
    id: genId(),
    title: String(title).trim().slice(0, 200),
    body: String(body).trim().slice(0, 50000)
  };
  db.chapters[k] = db.chapters[k] || [];
  db.chapters[k].push(chapter);
  save();
  res.json(chapter);
});

app.put('/api/chapters/:k/:id', auth, adminOnly, (req, res) => {
  const k = req.params.k;
  if (!TEXT_KEYS.includes(k)) return res.status(404).json({ e: 'not found' });
  const arr = db.chapters[k] || [];
  const ch = arr.find(c => c.id === req.params.id);
  if (!ch) return res.status(404).json({ e: 'అధ్యాయం కనుగొనబడలేదు' });
  const { title, body } = req.body || {};
  if (title !== undefined) ch.title = String(title).trim().slice(0, 200);
  if (body !== undefined) ch.body = String(body).trim().slice(0, 50000);
  save();
  res.json(ch);
});

app.delete('/api/chapters/:k/:id', auth, adminOnly, (req, res) => {
  const k = req.params.k;
  if (!TEXT_KEYS.includes(k)) return res.status(404).json({ e: 'not found' });
  db.chapters[k] = (db.chapters[k] || []).filter(c => c.id !== req.params.id);
  save();
  res.json({ ok: 1 });
});

app.get('/api/bylaw/download', auth, (req, res) => {
  const chapters = db.chapters.bylaw || [];
  const content = [
    'బొర్సు ఆత్మీయ సంస్థ (Borusu Aatmiya Samsta)',
    'రిజిస్ట్రేషన్ నెం. 159/2012 • సమిష్టిగా ముందుకు',
    'సంఘము రూల్స్ (బైలా / Rules & Bylaws)',
    '==================================================',
    '',
    ...chapters.flatMap(c => [c.title, '--------------------------------------------------', c.body, ''])
  ].join('\n');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="BAS_Bylaws_159_2012.txt"');
  res.send('\uFEFF' + content);
});

// Backward-compatible text endpoints
app.get('/api/text/:k', auth, (req, res) => {
  const k = req.params.k;
  if (!TEXT_KEYS.includes(k)) return res.status(404).json({ e: 'not found' });
  const joined = (db.chapters[k] || []).map(c => `${c.title}\n\n${c.body}`).join('\n\n---\n\n');
  res.json({ text: joined || db.text[k] || '' });
});

app.put('/api/text/:k', auth, adminOnly, (req, res) => {
  const k = req.params.k;
  if (!TEXT_KEYS.includes(k)) return res.status(404).json({ e: 'not found' });
  db.text[k] = String((req.body || {}).text || '').slice(0, 200000);
  save();
  res.json({ ok: 1 });
});

// ---------------- Admin Users & Dashboard Routes ----------------
app.get('/api/users', auth, adminOnly, (req, res) => {
  res.json(db.users.map(pubUser));
});

app.post('/api/users/:id/approve', auth, adminOnly, (req, res) => {
  const u = db.users.find(x => x.id === req.params.id);
  if (!u) return res.status(404).json({ e: 'సభ్యుడు కనుగొనబడలేదు' });
  u.st = 'ok';
  save();
  res.json({ ok: 1 });
});

app.post('/api/users/:id/status', auth, adminOnly, (req, res) => {
  const u = db.users.find(x => x.id === req.params.id);
  if (!u) return res.status(404).json({ e: 'సభ్యుడు కనుగొనబడలేదు' });
  if (u.id === req.u.id) return res.status(400).json({ e: 'మీ స్వంత ఖాతా స్థితిని మార్చలేరు' });
  const st = String((req.body || {}).st || '');
  if (!['ok', 'pending', 'blocked', 'rejected'].includes(st)) {
    return res.status(400).json({ e: 'చెల్లని స్థితి' });
  }
  u.st = st;
  save();
  res.json({ ok: 1, u: pubUser(u) });
});

app.post('/api/users/:id/role', auth, adminOnly, (req, res) => {
  const u = db.users.find(x => x.id === req.params.id);
  if (!u) return res.status(404).json({ e: 'సభ్యుడు కనుగొనబడలేదు' });
  const role = String((req.body || {}).role || '');
  if (!['member', 'admin'].includes(role)) return res.status(400).json({ e: 'చెల్లని పాత్ర' });
  if (u.id === req.u.id && role !== 'admin') {
    return res.status(400).json({ e: 'మీ స్వంత అడ్మిన్ పాత్రను తొలగించలేరు' });
  }
  u.role = role;
  save();
  res.json({ ok: 1, u: pubUser(u) });
});

app.post('/api/users/:id/reset-password', auth, adminOnly, (req, res) => {
  const u = db.users.find(x => x.id === req.params.id);
  if (!u) return res.status(404).json({ e: 'సభ్యుడు కనుగొనబడలేదు' });
  const pw = String((req.body || {}).pw || '');
  if (pw.length < 4) return res.status(400).json({ e: 'పాస్‌వర్డ్ కనీసం 4 అక్షరాలు ఉండాలి' });
  u.pw = bcrypt.hashSync(pw, 8);
  save();
  res.json({ ok: 1 });
});

app.delete('/api/users/:id', auth, adminOnly, (req, res) => {
  const u = db.users.find(x => x.id === req.params.id);
  if (!u) return res.status(404).json({ e: 'సభ్యుడు కనుగొనబడలేదు' });
  if (u.id === req.u.id) return res.status(400).json({ e: 'మీ స్వంత ఖాతాను తొలగించలేరు' });
  if (u.role === 'admin' && db.users.filter(x => x.role === 'admin').length <= 1) {
    return res.status(400).json({ e: 'కనీసం ఒక అడ్మిన్ ఉండాలి' });
  }
  removeUploadedFile(u.photo);
  db.users = db.users.filter(x => x.id !== req.params.id);
  save();
  res.json({ ok: 1 });
});

app.get('/api/admin/dashboard', auth, adminOnly, (req, res) => {
  const sum = k => (db.items[k] || []).reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
  const fin = db.items.fin || [];
  const manualIn = fin.filter(r => r.type === 'in').reduce((a, r) => a + (Number(r.amount) || 0), 0);
  const manualOut = fin.filter(r => r.type === 'out').reduce((a, r) => a + (Number(r.amount) || 0), 0);
  const memberTotal = sum('member');
  const insureTotal = sum('insure');
  const donateTotal = sum('donate');
  const totalIn = memberTotal + insureTotal + donateTotal + manualIn;

  res.json({
    usersTotal: db.users.length,
    usersOk: db.users.filter(u => u.st === 'ok').length,
    usersPending: db.users.filter(u => u.st === 'pending').length,
    usersBlocked: db.users.filter(u => u.st === 'blocked' || u.st === 'rejected').length,
    familyCount: (db.items.family || []).length,
    biodataCount: (db.items.biodata || []).length,
    memberCount: (db.items.member || []).length,
    memberTotal,
    insureCount: (db.items.insure || []).length,
    insureTotal,
    donateCount: (db.items.donate || []).length,
    donateTotal,
    katnaluCount: (db.items.katnalu || []).length,
    galleryCount: (db.items.gallery || []).length,
    totalIn,
    totalOut: manualOut,
    balance: totalIn - manualOut
  });
});

app.use((err, req, res, next) => {
  res.status(400).json({ e: err.message || 'విజ్ఞప్తి విఫలమైంది' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log('BAS website running: http://localhost:' + PORT);
  });
}

module.exports = app;

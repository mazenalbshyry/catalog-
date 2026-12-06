import { auth, db, A, F, configured } from './firebase.js';
import { PLATFORM } from './config.js';
import { LOGO, LOGO_W } from './logo.js';
import { q, qa, esc, ic, toast, errText, modal } from './ui.js';
const root = q('#root');
export const S = { user: null, admin: false, org: null, orgId: null, member: null, cfg: {}, unsub: [] };
const MSG = {
  suspended: 'نعتذر عن الإزعاج، فخدمة منشأتكم متوقفة مؤقتاً. نرجو التواصل مع مالك المنشأة أو مع فريق {n} وسنكون سعداء بمساعدتكم.',
  expelled: 'تم إيقاف منشأتك. للحصول على السبب يرجى التواصل مع فريق دعم {n}.',
  pending: 'طلب منشأتك قيد المراجعة لدى فريق {n}. سنوثّق حسابك ونفعّله قريباً.'
};
const msgOf = k => (S.cfg[k + 'Msg'] || MSG[k]).replace('{n}', S.cfg.name || PLATFORM.name);
const wa = () => `https://wa.me/${(S.cfg.whatsapp || PLATFORM.whatsapp).replace(/\D/g, '')}`;

export function screen(icon, bg, fg, title, text, extra = '') {
  root.innerHTML = `<div class="ms"><div style="width:200px">${LOGO}</div><div style="width:84px;height:84px;border-radius:50%;background:${bg};color:${fg};display:flex;align-items:center;justify-content:center">${ic(icon, 40)}</div><h2>${esc(title)}</h2><div class="mu" style="font-size:15px;line-height:1.9">${text}</div>${extra}<button class="btn b2" id="lo">${ic('out', 16)} تسجيل الخروج</button></div>`;
  q('#lo').onclick = () => A.signOut(auth);
}
// ---------------- auth screens
function authShell(inner) {
  root.innerHTML = `<div class="au"><div class="l"><div>${LOGO_W}</div><div><h1>كم بعنا؟ كم اشترينا؟ كم لنا وكم علينا؟ الجواب في شاشة واحدة.</h1><p style="color:#B9C6D6">مصمم لمباسط مواد البناء: أرقام واضحة وخطوات قليلة، على الجوال والكمبيوتر.</p></div><div class="sm" style="color:#7F93A8">بيانات كل منشأة معزولة تماماً · حفظ سحابي تلقائي</div></div><div class="r">${inner}</div></div>`;
}
const field = (n, l, t = 'text', ph = '') => `<label class="f">${l}<input name="${n}" type="${t}" placeholder="${ph}" required autocomplete="${t === 'password' ? 'current-password' : 'on'}"></label>`;
function setBusy(b, v) { b.disabled = v; }
export function showAuth(mode = 'login') {
  if (!configured) { authShell(`<div class="err">لم تُضبط إعدادات Firebase بعد. افتح js/config.js والصق إعدادات مشروعك (راجع README).</div>`); return; }
  const tabs = `<div class="rl" style="grid-template-columns:repeat(3,1fr)"><div data-m="login" class="${mode === 'login' ? 'on' : ''}">دخول</div><div data-m="reg" class="${mode === 'reg' ? 'on' : ''}">منشأة جديدة</div><div data-m="join" class="${mode === 'join' ? 'on' : ''}">انضمام بالرمز</div></div>`;
  const forms = {
    login: `<h2 style="margin:0">مرحباً بعودتك</h2><form id="f" class="g" style="gap:12px">${field('email', 'البريد الإلكتروني', 'email')}${field('password', 'كلمة المرور', 'password')}<button class="btn" style="height:48px">دخول</button><a href="#" id="fg" class="sm">نسيت كلمة المرور؟</a></form>`,
    reg: `<h2 style="margin:0">إنشاء حساب منشأة</h2><form id="f" class="g" style="gap:12px">${field('org', 'اسم المنشأة / المؤسسة / الشركة')}${field('name', 'اسم المالك')}${field('phone', 'رقم الجوال', 'tel')}${field('email', 'البريد الإلكتروني', 'email')}${field('password', 'كلمة المرور (6 أحرف فأكثر)', 'password')}<div class="note sm">بعد التسجيل يراجع فريق ${esc(PLATFORM.name)} طلبك ويوثّق منشأتك، ثم يظهر لك رمز المنشأة لتشاركه مع موظفيك.</div><button class="btn" style="height:48px">إرسال الطلب</button></form>`,
    join: `<h2 style="margin:0">انضم إلى منشأتك</h2><div class="mu">اطلب رمز المنشأة من مالكها</div><form id="f" class="g" style="gap:12px">${field('code', 'رمز المنشأة', 'text', 'XXXX-XXXX')}${field('name', 'الاسم الكامل')}${field('phone', 'رقم الجوال', 'tel')}${field('email', 'البريد الإلكتروني', 'email')}${field('password', 'كلمة المرور', 'password')}<button class="btn" style="height:48px">تسجيل وإرسال الطلب</button></form>`
  };
  authShell(`${tabs}${forms[mode]}`);
  qa('[data-m]').forEach(b => b.onclick = () => showAuth(b.dataset.m));
  const f = q('#f'); f.onsubmit = async e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(f)); const btn = q('button', f); setBusy(btn, true);
    try { if (mode === 'login') await A.signInWithEmailAndPassword(auth, d.email.trim(), d.password); else if (mode === 'reg') await registerOrg(d); else await joinOrg(d); }
    catch (er) { console.error(er); toast(errText(er), 'bad'); setBusy(btn, false); }
  };
  const fg = q('#fg'); if (fg) fg.onclick = async e => { e.preventDefault(); const em = f.email.value.trim(); if (!em) return toast('اكتب بريدك أولاً'); try { await A.sendPasswordResetEmail(auth, em); toast('أُرسل رابط استعادة كلمة المرور إلى بريدك', 'ok'); } catch (er) { toast(errText(er), 'bad'); } };
}
const genCode = () => { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const r = n => Array.from({ length: n }, () => c[Math.floor(Math.random() * c.length)]).join(''); return `${r(4)}-${r(4)}`; };
async function registerOrg(d) {
  const cred = await A.createUserWithEmailAndPassword(auth, d.email.trim(), d.password); const uid = cred.user.uid;
  const orgRef = F.doc(F.collection(db, 'organizations')); let code, tries = 0;
  do { code = genCode(); const ex = await F.getDoc(F.doc(db, 'orgCodes', code)); if (!ex.exists()) break; } while (++tries < 5);
  const b = F.writeBatch(db); const ts = F.serverTimestamp();
  b.set(F.doc(db, 'users', uid), { name: d.name, email: d.email.trim(), orgId: orgRef.id, createdAt: ts });
  b.set(orgRef, { name: d.org, ownerUid: uid, ownerName: d.name, ownerEmail: d.email.trim(), phone: d.phone, code, status: 'pending', verified: false, limits: { accountant: 0, driver: 0 }, used: { accountant: 0, driver: 0 }, contract: { start: '', end: '' }, createdAt: ts });
  b.set(F.doc(db, 'organizations', orgRef.id, 'members', uid), { userId: uid, name: d.name, email: d.email.trim(), phone: d.phone, role: 'owner', status: 'active', hidden: [], createdAt: ts });
  b.set(F.doc(db, 'orgCodes', code), { orgId: orgRef.id, name: d.org });
  await b.commit();
}
async function joinOrg(d) {
  const code = d.code.trim().toUpperCase(); const cred = await A.createUserWithEmailAndPassword(auth, d.email.trim(), d.password); const uid = cred.user.uid;
  try {
    const c = await F.getDoc(F.doc(db, 'orgCodes', code)); if (!c.exists()) throw { message: 'رمز المنشأة غير صحيح' };
    const orgId = c.data().orgId; const b = F.writeBatch(db); const ts = F.serverTimestamp();
    b.set(F.doc(db, 'users', uid), { name: d.name, email: d.email.trim(), orgId, createdAt: ts });
    b.set(F.doc(db, 'organizations', orgId, 'members', uid), { userId: uid, name: d.name, email: d.email.trim(), phone: d.phone, role: '', status: 'requested', hidden: [], createdAt: ts });
    await b.commit();
  } catch (e) { await A.deleteUser(cred.user).catch(() => { }); throw e; }
}
// ---------------- session / state
function clear() { S.unsub.forEach(u => u()); S.unsub = []; S.org = S.member = S.orgId = null; S.key = null; }
const today = () => new Date().toISOString().slice(0, 10);
async function start(user) {
  clear(); S.user = user; root.innerHTML = '<div class="ms"><div class="mu">جارٍ التحميل…</div></div>';
  try { const c = await F.getDoc(F.doc(db, 'platform', 'config')); S.cfg = c.exists() ? c.data() : {}; } catch { S.cfg = {}; }
  try { S.admin = (await F.getDoc(F.doc(db, 'platformAdmins', user.uid))).exists(); } catch { S.admin = false; }
  if (S.admin) { const m = await import('./platform.js'); return m.mountPlatform(S); }
  const u = await F.getDoc(F.doc(db, 'users', user.uid));
  if (!u.exists() || !u.data().orgId) return screen('lk', '#FEF3F2', '#B42318', 'حسابك غير مرتبط بمنشأة', 'سجّل منشأة جديدة أو انضم برمز المنشأة.');
  S.orgId = u.data().orgId; let first = true;
  S.unsub.push(F.onSnapshot(F.doc(db, 'organizations', S.orgId), s => { S.org = s.data(); if (!first) route(); }, e => console.error(e)));
  S.unsub.push(F.onSnapshot(F.doc(db, 'organizations', S.orgId, 'members', user.uid), s => { S.member = s.data(); if (!first) route(); }, e => console.error(e)));
  await new Promise(r => setTimeout(r, 700)); first = false; route();
}
let mounted = '';
async function route() {
  const o = S.org, m = S.member; if (!o || !m) return screen('lk', '#FEF3F2', '#B42318', 'تعذر تحميل حسابك', 'تحقق من الاتصال أو من أن الحساب مكتمل التسجيل.');
  const key = [o.status, o.verified, m.status, m.role, JSON.stringify(m.hidden || []), o.contract?.end].join('|'); if (key === S.key) return; S.key = key;
  if (o.status === 'expelled') return screen('lk', '#FEF3F2', '#B42318', 'تم إيقاف منشأتك', msgOf('expelled'), `<a class="btn b2" href="${wa()}" target="_blank" rel="noopener">تواصل مع فريق الدعم</a>`);
  if (o.status === 'pending') return screen('sh', '#EFF8FF', '#175CD3', 'شكراً لتسجيلك', msgOf('pending'), `<a class="btn" style="background:#12B76A" href="${wa()}" target="_blank" rel="noopener">تواصل عبر واتساب</a>`);
  const expired = o.contract?.end && o.contract.end < today();
  if (o.status === 'suspended' || expired) return screen('bl', '#FFFAEB', '#B54708', 'الخدمة متوقفة مؤقتاً', msgOf('suspended'), `<a class="btn b2" href="${wa()}" target="_blank" rel="noopener">تواصل مع الدعم</a>`);
  if (m.status === 'requested') return screen('lk', '#FFFAEB', '#B54708', 'طلبك قيد المراجعة', `تم إرسال طلب انضمامك إلى <b>${esc(o.name)}</b>. ستُفتح لك الواجهة المناسبة بمجرد اعتماد المالك لك.`);
  if (m.status === 'rejected') return screen('lk', '#FEF3F2', '#B42318', 'تعذر قبول طلبك', 'لم يعتمد مالك المنشأة طلب انضمامك. تواصل معه مباشرة.');
  if (m.status !== 'active') return screen('bl', '#FFFAEB', '#B54708', 'حسابك متوقف', 'تم إيقاف حسابك في هذه المنشأة. تواصل مع مالك المنشأة.');
  if (m.role === 'driver') { const d = await import('./driver.js'); return d.mountDriver(S); }
  const x = await import('./org.js'); x.mountOrg(S);
}
if (configured) A.onAuthStateChanged(auth, u => { if (u) start(u); else { clear(); showAuth(); } }); else showAuth();

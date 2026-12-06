import { auth, db, A, F } from './firebase.js';
import { LOGO_W } from './logo.js';
import { q, qa, esc, ic, toast, modal, confirmBox, badge, inputField, today } from './ui.js';
const root = q('#root'); let S, orgs = [], view = 'home', filter = 'all';
const ST = { pending: ['بانتظار التوثيق', 'pi'], active: ['نشطة', ''], suspended: ['موقوفة', 'pw'], expelled: ['مطرودة', 'pd'] };
export async function mountPlatform(s) { S = s; await load(); draw(); }
async function load() { const r = await F.getDocs(F.collection(db, 'organizations')); orgs = r.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)); }
const addMonths = (d, n) => { const x = new Date(d); x.setMonth(x.getMonth() + Number(n)); return x.toISOString().slice(0, 10); };
function draw() {
  const nav = [['home', 'home', 'لوحة المنصة'], ['orgs', 'users', 'المنشآت'], ['set', 'gear', 'إعدادات المنصة']];
  root.innerHTML = `<div class="app"><aside class="sd"><div class="lg">${LOGO_W.replace('<svg', '<svg style="width:150px;background:none;padding:0;height:auto"')}</div><div class="og" style="background:#3B1D1D">${ic('sh', 16)}<b>مالك المنصة</b></div>${nav.map(n => `<div class="gr ${view === n[0] ? 'op' : ''}" data-v="${n[0]}">${ic(n[1])}<span>${n[2]}</span></div>`).join('')}<div class="fx"></div><div class="gr" id="lo">${ic('out')}<span>تسجيل الخروج</span></div></aside><div class="mn"><div class="tp"><span class="fx mu">${esc(S.user.email)}</span></div><div class="ct" id="c"></div></div></div>`;
  qa('[data-v]').forEach(b => b.onclick = () => { view = b.dataset.v; draw(); });
  q('#lo').onclick = () => A.signOut(auth); ({ home, orgs: orgsView, set: settings })[view]();
}
function home() {
  const c = s => orgs.filter(o => o.status === s).length; const soon = orgs.filter(o => o.status === 'active' && o.contract?.end && o.contract.end <= addMonths(today(), 1) && o.contract.end >= today());
  q('#c').innerHTML = `<div class="hd"><div class="fx"><div class="cr">المنصة</div><h1>لوحة مالك المنصة</h1></div></div><div class="g g4" style="margin-bottom:14px">${[['منشآت موثّقة', c('active'), 'pl'], ['تنتظر التوثيق', c('pending'), 'pi'], ['موقوفة', c('suspended'), 'pw'], ['مطرودة', c('expelled'), 'pd']].map(k => `<div class="card kp"><div class="fx"><small>${k[0]}</small><b>${k[1]}</b></div></div>`).join('')}</div>
  <div class="g g2"><div class="card"><h3>طلبات تسجيل جديدة</h3>${orgTable(orgs.filter(o => o.status === 'pending'))}</div><div class="card"><h3>عقود تنتهي خلال 30 يوماً</h3>${soon.length ? soon.map(o => `<div class="row" style="padding:8px 0"><span class="fx">${esc(o.name)}</span>${badge(o.contract.end, 'pw')}</div>`).join('') : '<div class="mu">لا يوجد</div>'}</div></div><div class="note sm">لوحتك تعرض الأعداد والعقود فقط، ولا تظهر فواتير المنشآت ولا عملاؤها (القواعد تمنع ذلك).</div>`;
  bind();
}
const orgTable = list => list.length ? `<div class="tw"><table><tr><th>المنشأة</th><th>البريد</th><th>العقد</th><th>المحاسبون</th><th>السائقون</th><th>الحالة</th><th></th></tr>${list.map(o => `<tr><td><b>${esc(o.name)}</b> ${o.verified ? '<span class="vb">✓ موثّقة</span>' : ''}<div class="sm mu">${esc(o.ownerName)}</div></td><td class="sm">${esc(o.ownerEmail)}</td><td class="sm">${o.contract?.end ? esc(o.contract.start) + ' ← ' + esc(o.contract.end) : '—'}</td><td>${o.used?.accountant || 0} / ${o.limits?.accountant || 0}</td><td>${o.used?.driver || 0} / ${o.limits?.driver || 0}</td><td>${badge(...ST[o.status])}</td><td><button class="btn b2 bs" data-o="${o.id}">إدارة</button></td></tr>`).join('')}</table></div>` : '<div class="mu">لا يوجد</div>';
function orgsView() {
  const l = orgs.filter(o => filter === 'all' || o.status === filter);
  q('#c').innerHTML = `<div class="hd"><div class="fx"><div class="cr">المنشآت</div><h1>المؤسسات المسجلة</h1></div></div><div class="tabs">${[['all', 'الكل'], ['active', 'موثّقة'], ['pending', 'بانتظار التوثيق'], ['suspended', 'موقوفة'], ['expelled', 'مطرودة']].map(t => `<a href="#" data-f="${t[0]}" class="${filter === t[0] ? 'on' : ''}">${t[1]}</a>`).join('')}</div><div class="card">${orgTable(l)}</div>`;
  qa('[data-f]').forEach(a => a.onclick = e => { e.preventDefault(); filter = a.dataset.f; orgsView(); }); bind();
}
function bind() { qa('[data-o]').forEach(b => b.onclick = () => manage(orgs.find(o => o.id === b.dataset.o))); }
async function save(o, patch, msg) { await F.updateDoc(F.doc(db, 'organizations', o.id), patch); Object.assign(o, patch); toast(msg || 'تم الحفظ', 'ok'); view === 'home' ? home() : orgsView(); }
function manage(o) {
  const dt = o.contract || {}; const L = o.limits || {};
  modal({
    title: o.name, wide: true, submit: 'حفظ العقد والحدود والتوثيق',
    body: `<div class="row"><span>${badge(...ST[o.status])}</span><span class="mu sm">${esc(o.ownerName)} · ${esc(o.ownerEmail)} · ${esc(o.phone || '')} · رمز المنشأة <b dir="ltr">${esc(o.code)}</b></span></div><div class="dv"></div>
    <div class="row">${inputField({ k: 'start', l: 'بداية العقد', t: 'date' }, dt.start || today())}${inputField({ k: 'months', l: 'مدة العقد (أشهر) — تحسب النهاية', t: 'number', ph: '12' }, '')}${inputField({ k: 'end', l: 'نهاية العقد', t: 'date' }, dt.end || '')}</div>
    <div class="row" style="margin-top:10px">${inputField({ k: 'acc', l: 'عدد المحاسبين المسموح', t: 'number' }, L.accountant ?? 2)}${inputField({ k: 'drv', l: 'عدد السائقين المسموح', t: 'number' }, L.driver ?? 5)}</div>
    <div class="dv"></div><div class="row"><button type="button" class="btn b2 bs" data-a="suspended">إيقاف مؤقت</button><button type="button" class="btn b2 bs" data-a="active">إعادة تفعيل</button><button type="button" class="btn bd bs" data-a="expelled">طرد المنشأة</button></div><div class="sm mu" style="margin-top:6px">الإيقاف المؤقت يُظهر رسالة مهذبة للموظفين. الطرد للحالات الطارئة ويُظهر رسالة التواصل مع الدعم.</div>`,
    onSubmit: async d => { const end = d.months ? addMonths(d.start, d.months) : d.end; await save(o, { status: o.status === 'pending' ? 'active' : o.status, verified: true, contract: { start: d.start, end }, limits: { accountant: +d.acc || 0, driver: +d.drv || 0 } }, 'تم توثيق المنشأة وحفظ العقد'); },
    onMount: (ov, close) => qa('[data-a]', ov).forEach(b => b.onclick = async () => { const a = b.dataset.a; if (a === 'expelled' && !(await confirmBox('تأكيد طرد المنشأة؟ ستظهر لموظفيها رسالة الإيقاف.'))) return; await save(o, { status: a, ...(a === 'active' ? { verified: true } : {}) }, 'تم تحديث الحالة'); close(); })
  });
}
async function settings() {
  const c = S.cfg || {};
  q('#c').innerHTML = `<div class="hd"><div class="fx"><div class="cr">المنصة</div><h1>إعدادات المنصة والرسائل</h1></div></div><form id="f" class="card"><div class="row">${inputField({ k: 'name', l: 'اسم النظام' }, c.name || 'قطافي')}${inputField({ k: 'whatsapp', l: 'رقم واتساب الدعم (بصيغة دولية)' }, c.whatsapp || '')}</div><div class="row" style="margin-top:10px">${inputField({ k: 'suspendedMsg', l: 'رسالة الإيقاف المؤقت', t: 'textarea' }, c.suspendedMsg || '')}${inputField({ k: 'expelledMsg', l: 'رسالة الطرد', t: 'textarea' }, c.expelledMsg || '')}${inputField({ k: 'pendingMsg', l: 'رسالة انتظار التوثيق', t: 'textarea' }, c.pendingMsg || '')}</div><div class="sm mu">اكتب {n} ليُستبدل باسم النظام. اترك الحقل فارغاً لاستخدام الرسالة الافتراضية.</div><button class="btn" style="margin-top:12px">حفظ</button></form>`;
  q('#f').onsubmit = async e => { e.preventDefault(); try { const d = Object.fromEntries(new FormData(e.target)); await F.setDoc(F.doc(db, 'platform', 'config'), d); S.cfg = d; toast('تم الحفظ', 'ok'); } catch (er) { toast(er.message, 'bad'); } };
}

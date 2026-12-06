import { auth, db, A, F } from './firebase.js';
import { MARK } from './logo.js';
import { q, qa, esc, ic, toast, money, today, badge, modal, inputField, r2 } from './ui.js';
const root = q('#root'); let S, tab = 'home', rep = null, id;
export async function mountDriver(s) { S = s; id = `${S.user.uid}_${today()}`; await loadRep(); draw(); }
const col = n => F.collection(db, 'organizations', S.orgId, n);
async function loadRep() { const d = await F.getDoc(F.doc(col('driverReports'), id)); rep = d.exists() ? d.data() : { driverUid: S.user.uid, driverName: S.member.name, date: today(), completed: 0, failed: 0, expenses: [], notes: '', status: 'draft' }; }
const locked = () => rep.status === 'submitted' || rep.status === 'approved';
async function save(extra = {}) { Object.assign(rep, extra); const ref = F.doc(col('driverReports'), id); const sv = q('#sv'); if (sv) { sv.textContent = 'جارٍ الحفظ…'; sv.className = 'sv w'; } try { await F.setDoc(ref, { ...rep, updatedAt: F.serverTimestamp() }); if (sv) { sv.textContent = 'تم الحفظ ' + new Date().toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' }); sv.className = 'sv'; } } catch (e) { console.error(e); if (sv) { sv.textContent = 'فشل الحفظ'; sv.className = 'sv e'; } toast('تعذر الحفظ، تحقق من الاتصال', 'bad'); } }
function draw() {
  const head = `<div class="dh"><div class="row" style="flex-wrap:nowrap"><span style="width:38px">${MARK}</span><div class="fx"><b>${esc(S.member.name)}</b><div class="sm" style="color:#B9C6D6">${esc(S.org.name)} · ${esc(S.member.plate || '')}</div></div>${S.org.verified ? '<span class="vb">✓ موثّقة</span>' : ''}</div><div class="row" style="margin-top:10px"><span class="sv" id="sv">متصل</span><span class="fx"></span><button class="btn b2 bs" id="lo">${ic('out', 14)}</button></div></div>`;
  const tabs = `<nav class="dtab">${[['home', 'home', 'الرئيسية'], ['rep', 'sales', 'تقرير اليوم'], ['me', 'wallet', 'حسابي']].map(t => `<a href="#" data-t="${t[0]}" class="${tab === t[0] ? 'on' : ''}">${ic(t[1], 22)}${t[2]}</a>`).join('')}</nav>`;
  root.innerHTML = `<div class="drv" style="display:flex">${head}<div class="dc" id="dc"></div>${tabs}</div>`;
  q('#lo').onclick = () => A.signOut(auth); qa('[data-t]').forEach(a => a.onclick = e => { e.preventDefault(); tab = a.dataset.t; draw(); });
  ({ home, rep: report, me })[tab]();
}
const exT = () => rep.expenses.reduce((t, e) => t + Number(e.amount || 0), 0);
async function home() {
  const dc = q('#dc'); dc.innerHTML = `<div class="g g2" style="gap:12px"><div class="card" style="margin:0"><small class="mu">طلبات اليوم</small><b style="font-size:26px;display:block">${rep.completed}</b></div><div class="card" style="margin:0"><small class="mu">مصروفات اليوم</small><b style="font-size:26px;display:block">${money(exT())}</b></div></div><button class="btn" style="height:60px;font-size:16px" id="g1">${ic('pl', 22)} تسجيل طلبات اليوم</button><button class="btn b2" style="height:52px" id="g2">إضافة مصروف (بنزين وغيره)</button>${rep.status === 'returned' ? '<div class="warn">أُعيد تقريرك للتعديل. راجع الملاحظات وأعد الإرسال.</div>' : ''}<div class="card" style="margin:0"><h3>مهامي (سندات التسليم)</h3><div id="tk" class="mu">جارٍ التحميل…</div></div>`;
  q('#g1').onclick = () => { tab = 'rep'; draw(); }; q('#g2').onclick = () => { tab = 'rep'; draw(); };
  try { const r = await F.getDocs(F.query(col('docs'), F.where('driverUid', '==', S.user.uid))); const l = r.docs.map(d => ({ id: d.id, ...d.data() })).filter(d => d.type === 'delivery' && d.status === 'issued').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10); q('#tk').innerHTML = l.length ? l.map(d => `<div class="row" style="padding:8px 0;border-bottom:1px solid #EEF1F5"><span class="fx"><b>${esc(d.number)}</b><div class="sm mu">${esc(d.partyName)} · ${esc(d.date)}</div></span>${badge('بانتظار التسليم', 'pw')}</div>`).join('') : 'لا توجد مهام مسندة.'; } catch { const t = q('#tk'); if (t) t.textContent = 'لا توجد مهام مسندة.'; }
}
function report() {
  const L = locked(); const dc = q('#dc');
  const stp = (k, t) => `<div class="card stp" style="margin:0"><span class="fx">${t}</span><button data-k="${k}" data-d="-1" ${L ? 'disabled' : ''}>−</button><b>${rep[k]}</b><button data-k="${k}" data-d="1" ${L ? 'disabled' : ''}>+</button></div>`;
  dc.innerHTML = `<div class="row"><h3 style="margin:0" class="fx">تقرير ${today()}</h3>${badge(L ? (rep.status === 'approved' ? 'معتمد' : 'أُرسل للمراجعة') : 'مسودة', L ? '' : 'pw')}</div>${stp('completed', 'توصيلات مكتملة')}${stp('failed', 'توصيلات متعثرة')}<div class="card" style="margin:0"><div class="row"><h3 class="fx" style="margin:0">المصروفات</h3>${L ? '' : '<button class="btn bs" id="ae">+ مصروف</button>'}</div>${rep.expenses.map((e, i) => `<div class="row" style="padding:8px 0;border-bottom:1px solid #EEF1F5"><span class="fx">${esc(e.type)} ${esc(e.note || '')}</span><b>${money(e.amount)}</b>${L ? '' : `<button class="btn b2 bs" data-rx="${i}">${ic('x', 12)}</button>`}</div>`).join('') || '<div class="mu sm">لا توجد مصروفات</div>'}</div><label class="f">ملاحظة (اختياري)<textarea id="nt" ${L ? 'disabled' : ''}>${esc(rep.notes)}</textarea></label>${L ? '' : '<button class="btn" style="height:56px" id="sb">إرسال للمراجعة</button><button class="btn b2" id="sd">حفظ مسودة</button>'}`;
  qa('[data-k]').forEach(b => b.onclick = async () => { const k = b.dataset.k; rep[k] = Math.max(0, rep[k] + Number(b.dataset.d)); report(); await save(); });
  qa('[data-rx]').forEach(b => b.onclick = async () => { rep.expenses.splice(+b.dataset.rx, 1); report(); await save(); });
  const ae = q('#ae'); if (ae) ae.onclick = () => modal({ title: 'إضافة مصروف', body: `<div class="row">${inputField({ k: 'type', l: 'النوع', t: 'select', req: 1, opts: ['بنزين', 'زيت', 'صيانة', 'غسيل', 'أخرى'] }, 'بنزين')}${inputField({ k: 'amount', l: 'المبلغ', t: 'number', req: 1 }, '')}</div>${inputField({ k: 'note', l: 'ملاحظة' }, '')}`, onSubmit: async d => { rep.expenses.push({ type: d.type, amount: r2(d.amount), note: d.note || '' }); report(); await save(); } });
  const nt = q('#nt'); if (nt) nt.onchange = () => save({ notes: nt.value });
  const sd = q('#sd'); if (sd) sd.onclick = async () => { rep.notes = q('#nt').value; await save(); toast('تم حفظ المسودة', 'ok'); };
  const sb = q('#sb'); if (sb) sb.onclick = async () => { rep.notes = q('#nt').value; await save({ status: 'submitted', submittedAt: F.serverTimestamp() }); toast('أُرسل التقرير للمراجعة', 'ok'); report(); };
}
async function me() {
  const dc = q('#dc'); dc.innerHTML = '<div class="mu">جارٍ التحميل…</div>';
  const get = async n => { try { const r = await F.getDocs(F.query(col(n), F.where('driverUid', '==', S.user.uid))); return r.docs.map(d => d.data()).sort((a, b) => b.date.localeCompare(a.date)); } catch { return []; } };
  const [w, v] = await Promise.all([get('withdrawals'), get('violations')]);
  const t = a => a.reduce((s, x) => s + Number(x.amount || 0), 0);
  dc.innerHTML = `<div class="card" style="margin:0"><h3>السحوبات <span class="pl pi">${money(t(w))}</span></h3>${w.map(x => `<div class="row" style="padding:6px 0"><span class="fx">${esc(x.date)} — ${esc(x.reason || '')}</span><b>${money(x.amount)}</b></div>`).join('') || '<div class="mu sm">لا يوجد</div>'}</div><div class="card" style="margin:0"><h3>المخالفات <span class="pl pd">${money(t(v))}</span></h3>${v.map(x => `<div class="row" style="padding:6px 0"><span class="fx">${esc(x.date)} — ${esc(x.kind || '')}</span><b>${money(x.amount)}</b></div>`).join('') || '<div class="mu sm">لا يوجد</div>'}</div><div class="card" style="margin:0"><h3>مركبتي</h3><div class="row"><span class="fx">رقم اللوحة</span><b>${esc(S.member.plate || '—')}</b></div></div>`;
}

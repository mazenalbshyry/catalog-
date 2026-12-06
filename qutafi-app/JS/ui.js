export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const q = (s, r = document) => r.querySelector(s);
export const qa = (s, r = document) => [...r.querySelectorAll(s)];
export const r2 = n => Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;
export const money = n => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const today = () => new Date().toISOString().slice(0, 10);
export const uid8 = () => Math.random().toString(36).slice(2, 10);
const P = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10', sales: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', users: 'M16 19v-1a4 4 0 00-4-4H8a4 4 0 00-4 4v1M10 11a3 3 0 100-6 3 3 0 000 6M20 19v-1a3 3 0 00-2-2.8',
  box: 'M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10', cart: 'M3 4h2l2 11h11l2-8H7M9 20a1 1 0 100-2 1 1 0 000 2M17 20a1 1 0 100-2 1 1 0 000 2', wallet: 'M3 7h16a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2zM16 13h3M3 7l12-3v3',
  id: 'M4 5h16v14H4zM9 11a2 2 0 100-4 2 2 0 000 4M6 17c0-2 1.5-3 3-3s3 1 3 3M14 9h4M14 13h4', chart: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3', tpl: 'M5 3h10l4 4v14H5zM14 3v5h5M8 13h8M8 17h5', gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
  ch: 'M6 9l6 6 6-6', se: 'M11 18a7 7 0 100-14 7 7 0 000 14M21 21l-4.3-4.3', bl: 'M6 16v-5a6 6 0 1112 0v5l2 2H4zM10 20a2 2 0 004 0', in: 'M12 21a9 9 0 100-18 9 9 0 000 18M12 11v5M12 8h.01', pl: 'M12 5v14M5 12h14', pr: 'M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z',
  ck: 'M5 12l5 5L20 7', lk: 'M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z', tr: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3M17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3', sh: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', st: 'M12 3l3 6 6 1-4.5 4.5L18 21l-6-3-6 3 1.5-6.5L3 10l6-1z',
  x: 'M6 6l12 12M18 6L6 18', ed: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', tx: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3', menu: 'M4 6h16M4 12h16M4 18h16', out: 'M14 8V5H5v14h9v-3M10 12h11M18 9l3 3-3 3'
};
export const ic = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n] || P.in}"/></svg>`;
let tt; export function toast(m, k = '') { q('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast ' + k; d.textContent = m; document.body.append(d); clearTimeout(tt); tt = setTimeout(() => d.remove(), 3500); }
export function modal({ title, body, submit = 'حفظ', onSubmit, wide = false, onMount }) {
  const ov = document.createElement('div'); ov.className = 'ov';
  ov.innerHTML = `<form class="md ${wide ? 'wide' : ''}"><div class="row"><h2 class="fx">${esc(title)}</h2><button type="button" class="btn b2 bs" data-x>${ic('x', 16)}</button></div>${body}<div class="row" style="margin-top:14px;justify-content:flex-end">${onSubmit ? `<button class="btn" type="submit">${esc(submit)}</button>` : ''}<button type="button" class="btn b2" data-x>إغلاق</button></div></form>`;
  document.body.append(ov); const close = () => ov.remove();
  qa('[data-x]', ov).forEach(b => b.onclick = close);
  const form = q('form', ov);
  form.onsubmit = async e => { e.preventDefault(); if (!onSubmit) return; const btn = q('[type=submit]', ov); btn.disabled = true; try { const fd = Object.fromEntries(new FormData(form)); const r = await onSubmit(fd, close); if (r !== false) close(); } catch (er) { console.error(er); toast(errText(er), 'bad'); } finally { btn.disabled = false; } };
  onMount && onMount(ov, close); return { close, ov };
}
export const confirmBox = msg => new Promise(res => modal({ title: 'تأكيد', body: `<p>${esc(msg)}</p>`, submit: 'تأكيد', onSubmit: async () => { res(true); }, onMount: (ov) => { qa('[data-x]', ov).forEach(b => b.addEventListener('click', () => res(false))); } }));
export function errText(e) {
  const c = e?.code || ''; const m = {
    'auth/invalid-credential': 'البريد أو كلمة المرور غير صحيحة', 'auth/wrong-password': 'كلمة المرور غير صحيحة', 'auth/user-not-found': 'لا يوجد حساب بهذا البريد', 'auth/email-already-in-use': 'هذا البريد مسجل مسبقاً، سجّل الدخول',
    'auth/weak-password': 'كلمة المرور ضعيفة (6 أحرف على الأقل)', 'auth/invalid-email': 'البريد غير صحيح', 'permission-denied': 'لا تملك صلاحية لهذه العملية', 'auth/too-many-requests': 'محاولات كثيرة، حاول لاحقاً', 'auth/network-request-failed': 'لا يوجد اتصال بالإنترنت'
  }; return m[c] || e?.message || 'حدث خطأ غير متوقع';
}
export const badge = (t, k = '') => `<span class="pl ${k}">${esc(t)}</span>`;
export const inputField = (f, v = '') => {
  const nm = `name="${f.k}"`, rq = f.req ? 'required' : '';
  if (f.t === 'select') return `<label class="f">${esc(f.l)}<select ${nm} ${rq}><option value="">اختر</option>${(f.opts || []).map(o => { const [ov, ol] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(ov)}" ${String(ov) === String(v) ? 'selected' : ''}>${esc(ol)}</option>`; }).join('')}</select></label>`;
  if (f.t === 'textarea') return `<label class="f">${esc(f.l)}<textarea ${nm}>${esc(v)}</textarea></label>`;
  return `<label class="f">${esc(f.l)}<input ${nm} ${rq} type="${f.t || 'text'}" ${f.t === 'number' ? 'step="any" min="0"' : ''} value="${esc(v)}" placeholder="${esc(f.ph || '')}"></label>`;
};

import { db, F } from './firebase.js';
export const C = (S, n) => F.collection(db, 'organizations', S.orgId, n);
export const D = (S, n, id) => F.doc(db, 'organizations', S.orgId, n, id);
export async function all(S, n, ...cons) { const r = await F.getDocs(cons.length ? F.query(C(S, n), ...cons) : C(S, n)); return r.docs.map(d => ({ id: d.id, ...d.data() })); }
export const one = async (S, n, id) => { const d = await F.getDoc(D(S, n, id)); return d.exists() ? { id: d.id, ...d.data() } : null; };
export const stamp = S => ({ createdBy: S.user.uid, createdByName: S.member?.name || '', createdAt: F.serverTimestamp() });
export const sum = (a, f) => a.reduce((t, x) => t + (Number(f(x)) || 0), 0);
export const issued = d => d.status === 'issued';
export const lineTotal = i => Math.round((Number(i.qty || 0) * Number(i.price || 0) - Number(i.discount || 0) + Number.EPSILON) * 100) / 100;
export const docTotals = items => { const sub = sum(items, i => Number(i.qty || 0) * Number(i.price || 0)), dis = sum(items, i => i.discount); return { subtotal: Math.round(sub * 100) / 100, discountTotal: Math.round(dis * 100) / 100, total: Math.round((sub - dis) * 100) / 100 }; };
export const TYPES = { invoice: ['فاتورة', 'INV'], quote: ['عرض سعر', 'QUO'], delivery: ['سند تسليم', 'DLV'], purchase: ['فاتورة شراء', 'PUR'], receipt: ['سند قبض', 'RCV'] };
export async function nextNumber(tx, S, prefix) { const y = new Date().getFullYear(); const ref = D(S, 'counters', `${prefix}_${y}`); const s = await tx.get(ref); const n = (s.exists() ? s.data().last : 0) + 1; tx.set(ref, { last: n }); return { number: `${prefix}-${y}-${String(n).padStart(6, '0')}`, seq: n }; }

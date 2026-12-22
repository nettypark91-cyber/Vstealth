'use strict';
const C = require('./common');
const key = () => C.env('PAYSTACK_SECRET_KEY');
const testMode = () => key().startsWith('sk_test_');
const plans = () => ({ monthly: C.env('PAYSTACK_PLAN_MONTHLY'), yearly: C.env('PAYSTACK_PLAN_YEARLY') });

async function ps(path, body) {
  if (!key()) throw new C.HttpError(500, 'Payments are not set up yet.');
  const r = await fetch('https://api.paystack.co' + path, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + key(), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.status) throw new C.HttpError(400, j.message || 'Paystack error');
  return j.data;
}

// Ask Paystack itself about a payment, then grant access. Safe to call twice for the same reference.
async function applyPayment(reference, expectUser) {
  const d = await ps('/transaction/verify/' + encodeURIComponent(reference));
  if (d.status !== 'success') return { status: 'not_paid' };
  const code = (d.plan_object && d.plan_object.plan_code) || (d.plan && d.plan.plan_code) || d.plan;
  const plan = Object.keys(plans()).find((k) => plans()[k] && plans()[k] === code);
  if (!plan) return { status: 'unknown_plan' };
  const cust = d.customer.customer_code;
  let user = d.metadata && d.metadata.user_id;
  if (!user) {
    const rows = await C.sb('/paystack_customers?customer_code=eq.' + encodeURIComponent(cust) + '&select=user_id');
    user = rows[0] && rows[0].user_id;
  }
  if (!user || (expectUser && user !== expectUser)) return { status: 'unknown_user' };
  const amount = d.amount / 100;
  const status = await C.sb('/rpc/apply_paystack_payment', { method: 'POST', body: { p_reference: d.reference, p_user_id: user, p_plan: plan, p_amount: amount, p_currency: d.currency, p_customer: cust } });
  // Runs on repeats too: the database allows only one commission per referred customer.
  if (!testMode()) {
    try { await C.sb('/rpc/record_partner_commission', { method: 'POST', body: { p_user_id: user, p_provider: 'paystack', p_payment_id: d.reference, p_amount: amount, p_currency: d.currency } }); }
    catch (e) { console.error('commission', e.message); }
  }
  return { status, plan };
}

async function subscriptions(userId) {
  const rows = await C.sb('/paystack_customers?user_id=eq.' + userId + '&select=customer_code');
  if (!rows[0]) return [];
  const c = await ps('/customer/' + encodeURIComponent(rows[0].customer_code));
  return Promise.all((c.subscriptions || []).map((s) => ps('/subscription/' + s.subscription_code)));
}

module.exports = { ps, plans, testMode, applyPayment, subscriptions };

'use strict';
const crypto = require('crypto');
const C = require('./_lib/common');
const P = require('./_lib/paystack');

async function rawBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(Buffer.from(c));
  if (chunks.length) return Buffer.concat(chunks).toString('utf8');
  return typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return C.send(res, 405, {});
  try {
    const raw = await rawBody(req);
    const want = crypto.createHmac('sha512', C.env('PAYSTACK_SECRET_KEY')).update(raw).digest('hex');
    const got = String(req.headers['x-paystack-signature'] || '');
    if (!C.env('PAYSTACK_SECRET_KEY') || got.length !== want.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))) return C.send(res, 401, {});
    const { event, data } = JSON.parse(raw);
    if (event === 'charge.success') await P.applyPayment(data.reference);
    if (event === 'refund.processed') await C.sb('/rpc/cancel_partner_commission_for_payment', { method: 'POST', body: { p_provider: 'paystack', p_payment_id: data.transaction_reference } });
    C.send(res, 200, { ok: true });
  } catch (e) {
    console.error('paystack webhook', e.message);
    C.send(res, 500, {}); // Paystack retries later
  }
};

'use strict';
const C = require('./_lib/common');
const P = require('./_lib/paystack');
const cfg = require('../site.config.json');

module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST') return C.send(res, 405, { error: 'Method not allowed' });
    const user = await C.userFromToken(C.bearer(req));
    if (!user) throw new C.HttpError(401, 'Please sign in.');
    await C.rateLimit(req, 'paystack', 20, 60);
    const b = await C.readBody(req);

    if (b.action === 'checkout') {
      // Test cards are free, so in test mode only an admin may buy.
      if (P.testMode()) await C.requireAdmin(req);
      const code = P.plans()[b.plan];
      if (!code) throw new C.HttpError(400, 'That plan is not available.');
      if ((await P.subscriptions(user.id)).some((s) => s.status === 'active')) throw new C.HttpError(400, 'You already have an active subscription. Cancel it first to change plan.');
      const d = await P.ps('/transaction/initialize', { email: user.email, amount: Math.round(cfg.pricing[b.plan] * 100), currency: C.env('PAYSTACK_CURRENCY', 'USD'), plan: code, channels: ['card'], callback_url: C.SITE() + '/account', metadata: { user_id: user.id } });
      return C.send(res, 200, { url: d.authorization_url });
    }
    if (b.action === 'verify') return C.send(res, 200, await P.applyPayment(String(b.reference || ''), user.id));
    if (b.action === 'cancel' || b.action === 'resume') {
      const off = b.action === 'cancel';
      const subs = (await P.subscriptions(user.id)).filter((s) => (off ? s.status === 'active' : s.status === 'non-renewing'));
      for (const s of subs) await P.ps('/subscription/' + (off ? 'disable' : 'enable'), { code: s.subscription_code, token: s.email_token });
      return C.send(res, 200, { changed: subs.length });
    }
    throw new C.HttpError(400, 'Unknown action.');
  } catch (e) {
    C.send(res, e.status || 500, { error: e.status ? e.message : 'Something went wrong.' });
  }
};

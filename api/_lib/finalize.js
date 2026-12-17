/* Runs once per order, after Razorpay confirms the payment — from /api/verify (the buyer's browser)
   or /api/razorpay-webhook (Razorpay itself), whichever arrives first.
   pending → paid (only one caller wins), paintings marked sold, Shiprocket order, emails. */
import { getOrder, sellWorks, unholdPrints, updateOrder, updateWork } from './db.js';
import { configured as shiprocketConfigured, createOrder } from './shiprocket.js';
import { artistAlert, customerConfirmation, customerMailConfigured, mailConfigured } from './mail.js';
import { forgetCatalog, getCatalog } from './catalog.js';
import { triggerRebuild } from './deploy.js';
import { paidTotals } from '../../src/data/shipping.js';

/* the catalogue says Sold too (admin panel, and the next build's SEO pages) — best effort:
   the holds table already keeps these paintings from being sold again */
async function markSoldInCatalog(ids) {
  try {
    const { works, source } = await getCatalog({ fresh: true });
    if (source !== 'db') return;
    const sold = works.filter((w) => ids.includes(w.id) && w.status !== 'sold');
    for (const { id, ...w } of sold) await updateWork(id, { id, ...w, status: 'sold' });
    if (sold.length) {
      forgetCatalog();
      await triggerRebuild();
    }
  } catch (err) {
    console.error('[finalize] marking sold in the catalogue', err);
  }
}

export async function finalizeOrder(orderId, paymentId) {
  /* a "cancelled" checkout can still be paid late (e.g. a UPI request approved after the window closed): honour it */
  const before = await getOrder(orderId);
  const claimed = await updateOrder(orderId, { status: 'paid', razorpay_payment_id: paymentId, paid_at: new Date().toISOString() }, { ifStatus: ['pending', 'cancelled', 'failed'] });
  if (!claimed) return getOrder(orderId); // already paid and handled by the other path

  const order = claimed;
  const problems = [];
  if (before && before.status !== 'pending') problems.push(`Payment arrived for a checkout that had been abandoned (${before.problem || before.status}).`);

  /* 1 · the paintings are now sold */
  let clash = [];
  const prints = order.works.filter((w) => w.print).map((w) => w.id);
  try {
    clash = ((await sellWorks(order.id)) || []).filter((id) => !prints.includes(id));
    await unholdPrints(prints);
    if (clash.length) problems.push(`Paid, but another order had already taken: ${clash.join(', ')}. Contact the customer about a refund or alternative.`);
  } catch (err) {
    problems.push(`Couldn’t mark the paintings sold (${err.message}). Mark them Sold in the admin panel.`);
  }
  await markSoldInCatalog(order.works.filter((w) => !w.print).map((w) => w.id).filter((id) => !clash.includes(id)));

  /* 2 · the shipping order */
  let shiprocket;
  if (clash.length >= order.works.length) shiprocket = { ok: false, error: 'Skipped: every painting in this order went to another buyer. Refund this payment in Razorpay.' };
  else if (!shiprocketConfigured()) shiprocket = { ok: false, error: 'Shiprocket is not set up (missing SHIPROCKET_* settings).' };
  else {
    try {
      const byId = new Map((await getCatalog()).works.map((w) => [w.id, w]));
      const works = order.works.map((w) => ({ ...byId.get(w.id), ...w, price: String(w.price) }));
      const out = await createOrder({ orderId: order.id, customer: order.customer, works, shipping: paidTotals(order).shipping });
      shiprocket = { ok: true, orderId: out.shiprocketOrderId, shipmentId: out.shipmentId };
    } catch (err) {
      console.error('[finalize] shiprocket', err);
      shiprocket = { ok: false, error: err.message };
    }
  }

  const done = { ...order, shiprocket, problem: problems.join(' ') || null, lost: clash };

  /* 3 · emails (the browser falls back to Web3Forms for the artist alert if these aren't set up) */
  let notified = false;
  if (mailConfigured()) {
    try {
      await artistAlert(done);
      notified = true;
    } catch (err) {
      console.error('[finalize] artist email', err);
    }
    if (customerMailConfigured()) await customerConfirmation(done).catch((err) => console.error('[finalize] customer email', err));
  }

  const saved = await updateOrder(order.id, { shiprocket, notified, problem: done.problem }).catch((err) => {
    console.error('[finalize] save', err);
    return null;
  });
  const { lost, ...row } = done;
  return saved ?? { ...row, notified };
}

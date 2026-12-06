
// ===== הזמנה ראשונה מדף "קמפיין אסאי לספקים" (tamaratlv.github.io/acai/order) =====
// נקרא עם action: 'acaiSupplierOrder'. המחירים מחושבים כאן בשרת, לא סומכים על הדפדפן.
const ACAI_PRODUCTS = {
  tub:  { name: 'אסאי 3.6 ליטר', price: 400, pack: 4 },
  pint: { name: 'פיינט אסאי', price: 135, pack: 6 },
};
const ACAI_SOURCE = 'קמפיין אסאי לספקים';

function acaiClean(v, max) {
  let s = String(v ?? '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
function acaiEsc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function acaiMoney(n) { return Number(n).toLocaleString('he-IL') + ' ₪'; }

function acaiQuoteHtml(d, lines, subtotal, vat, total, quoteNumber) {
  const rows = lines.map((l) =>
    `<tr><td style="padding:8px;border-bottom:1px solid #eadff0">${acaiEsc(l.name)}<br><span style="color:#7a6585;font-size:13px">קרטון של ${l.pack} יח' · ${acaiMoney(l.price)} לקרטון</span></td>` +
    `<td style="padding:8px;border-bottom:1px solid #eadff0;text-align:center">${l.qty}</td>` +
    `<td style="padding:8px;border-bottom:1px solid #eadff0;text-align:left">${acaiMoney(l.qty * l.price)}</td></tr>`).join('');
  return `<!doctype html><html dir="rtl" lang="he"><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f3ecf6;font-family:Arial,Helvetica,sans-serif;direction:rtl;color:#3a1d47">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f3ecf6"><tr><td align="center" style="padding:20px 10px">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;direction:rtl">
<tr><td style="background:#4a1f5c;color:#f6c133;padding:22px;text-align:center;font-size:24px;font-weight:bold">מדהים! ביצעתם את ההזמנה הראשונה שלכם</td></tr>
<tr><td style="padding:20px;font-size:15px;line-height:1.6">
<p style="margin:0 0 12px">שלום ${acaiEsc(d.name)},</p>
<p style="margin:0 0 16px">תודה על ההזמנה של Açaí Verão. מצורפת הצעת המחיר שאישרתם (מס' ${acaiEsc(quoteNumber)}). ניצור איתכם קשר בהקדם לביצוע תשלום ונעביר את פרטי ההזמנה לסוכן שלכם.</p>
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:14px;direction:rtl">
<tr style="background:#f3ecf6"><th style="padding:8px;text-align:right">מוצר</th><th style="padding:8px">קרטונים</th><th style="padding:8px;text-align:left">סכום</th></tr>
${rows}
<tr><td style="padding:8px" colspan="2">משלוח</td><td style="padding:8px;text-align:left;color:#1f7a3a;font-weight:bold">חינם</td></tr>
<tr><td style="padding:8px" colspan="2">סה"כ לפני מע"מ</td><td style="padding:8px;text-align:left">${acaiMoney(subtotal)}</td></tr>
<tr><td style="padding:8px" colspan="2">מע"מ 18%</td><td style="padding:8px;text-align:left">${acaiMoney(vat)}</td></tr>
<tr><td style="padding:10px 8px;font-size:17px;font-weight:bold;border-top:2px solid #4a1f5c" colspan="2">סה"כ כולל מע"מ</td><td style="padding:10px 8px;text-align:left;font-size:17px;font-weight:bold;border-top:2px solid #4a1f5c">${acaiMoney(total)}</td></tr>
</table>
<p style="margin:18px 0 4px;font-weight:bold">פרטי ההזמנה</p>
<p style="margin:0;color:#5b4566">${acaiEsc(d.business)} · חשבונית על שם: ${acaiEsc(d.invoice_name)} · ח.פ/ע.מ: ${acaiEsc(d.vat_id)}<br>
איש קשר: ${acaiEsc(d.name)} · ${acaiEsc(d.phone)}<br>כתובת למשלוח: ${acaiEsc(d.address)}, ${acaiEsc(d.city)}</p>
<p style="margin:16px 0 0;font-size:13px;color:#7a6585">מההזמנה השנייה: מינימום הזמנה 1,200 ₪ לפני מע"מ, משלוח חינם.</p>
</td></tr>
<tr><td style="background:#f3ecf6;padding:14px;text-align:center;font-size:13px;color:#5b4566">תמרה · וואטסאפ 053-8247255 · tamaratlv.co.il</td></tr>
</table></td></tr></table></body></html>`;
}

async function handleAcaiSupplierOrder(base44, body) {
  if (body.website) return Response.json({ ok: true }); // honeypot
  const d = {
    business: acaiClean(body.business, 100),
    invoice_name: acaiClean(body.invoice_name, 100),
    vat_id: String(body.vat_id ?? '').replace(/\D/g, '').slice(0, 9),
    name: acaiClean(body.name, 80),
    phone: acaiClean(body.phone, 20),
    email: acaiClean(body.email, 120).toLowerCase(),
    city: acaiClean(body.city, 60),
    address: acaiClean(body.address, 120),
  };
  const bad = (f) => Response.json({ ok: false, error: 'invalid', field: f }, { status: 400 });
  if (d.business.length < 2) return bad('business');
  if (d.invoice_name.length < 2) return bad('invoice_name');
  if (!/^\d{8,9}$/.test(d.vat_id)) return bad('vat_id');
  if (d.name.length < 2) return bad('name');
  if (d.phone.replace(/\D/g, '').length < 9) return bad('phone');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return bad('email');
  if (d.city.length < 2) return bad('city');
  if (d.address.length < 2) return bad('address');

  const lines = [];
  let subtotal = 0;
  for (const k of Object.keys(ACAI_PRODUCTS)) {
    const q = Math.floor(Number(body.qty?.[k]) || 0);
    if (q < 0 || q > 50) return bad('qty');
    if (q > 0) { const p = ACAI_PRODUCTS[k]; lines.push({ ...p, qty: q }); subtotal += q * p.price; }
  }
  if (!lines.length) return bad('qty');
  const vat = Math.round(subtotal * 0.18);
  const total = subtotal + vat;

  if (body.dry_run === true) return Response.json({ ok: true, dry_run: true, subtotal, vat, total });

  // הגנה מכפילויות: אותו טלפון ב-10 הדקות האחרונות
  try {
    const recent = await base44.asServiceRole.entities.Order.filter({ contact_phone: d.phone, order_source: ACAI_SOURCE }, '-created_date', 3);
    if ((recent || []).some((o) => Date.now() - new Date(o.created_date).getTime() < 10 * 60 * 1000)) {
      return Response.json({ ok: true, duplicate: true });
    }
  } catch (_) { /* ממשיכים */ }

  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' });
  const quoteNumber = 'AC-' + String(Date.now()).slice(-6);
  const itemsText = lines.map((l) => `${l.name}: ${l.qty} קרטונים (${l.qty * l.pack} יח')`).join(', ');
  const invoiceText = `חשבונית על שם: ${d.invoice_name} | ח.פ/ע.מ: ${d.vat_id}`;

  const quote = await base44.asServiceRole.entities.Quote.create({
    quote_number: quoteNumber,
    date: today,
    client_name: d.business,
    contact: d.name,
    phone: d.phone,
    email: d.email,
    address: `${d.address}, ${d.city}`,
    products: lines.map((l) => ({ description: `${l.name} – קרטון ${l.pack} יח'`, qty: l.qty, unit_price: l.price, total: l.qty * l.price })),
    notes: `${ACAI_SOURCE} – הזמנה ראשונה שאושרה בדף. ${invoiceText}. לקחת תשלום מהלקוח. משלוח חינם.`,
    subtotal,
    discount: 0,
    vat,
    total,
    status: 'אושרה',
  });

  const order = await base44.asServiceRole.entities.Order.create({
    customer: d.business,
    email: d.email,
    date: today,
    contact_name: d.name,
    contact_phone: d.phone,
    destination: `${d.address}, ${d.city}`,
    notes: 'לקחת תשלום מהלקוח',
    additional_notes: `הזמנה ראשונה מ${ACAI_SOURCE}. ${itemsText}. ${invoiceText}. הצעת מחיר ${quoteNumber}. משלוח חינם.`,
    products: lines.map((l) => ({ name: l.name, qty: l.qty * l.pack })),
    amount_before_vat: subtotal,
    total_amount: total,
    amount_source: 'הצעת מחיר',
    status: 'התקבלה',
    order_source: ACAI_SOURCE,
    quote_id: quote.id,
    _sync_source: 'quote', // ההתראה נוצרת כאן, לא ב-notifyNewOrder
  });

  await base44.asServiceRole.entities.Notification.create({
    title: `הזמנה חדשה מקמפיין אסאי לספקים — ${d.business}`,
    message: `${itemsText}. סה"כ ${acaiMoney(subtotal)} לפני מע"מ (${acaiMoney(total)} כולל). איש קשר: ${d.name} ${d.phone}. לקחת תשלום מהלקוח.`,
    type: 'new_order',
    link: '/orders?orderId=' + order.id,
    secondary_link: '/quotes',
    read: false,
  });

  let emailed = false;
  try {
    await sendViaGmail(base44, `הצעת המחיר שלכם – Açaí Verão (${quoteNumber})`, acaiQuoteHtml(d, lines, subtotal, vat, total, quoteNumber), d.email);
    emailed = true;
  } catch (e) {
    console.error('acaiSupplierOrder email failed', e?.message);
  }
  return Response.json({ ok: true, emailed });
}

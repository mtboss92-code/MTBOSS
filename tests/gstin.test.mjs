import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import PDFDocument from 'pdfkit';
import { PDFParse } from 'pdf-parse';
import { unzipSync, strFromU8 } from 'fflate';
import { normalizeGstin, isValidOptionalGstin, GSTIN_ERROR } from '../src/lib/gstin.mjs';
import { buildMaterialOrderTaxInvoiceDocx } from '../src/lib/mtboss-tax-invoice-docx.mjs';
import * as phone from '../src/lib/phone-utils.js';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const gstin = '09ABCDE1234F1Z5';
const order = { id: 1, order_id: 'MO-TEST', type: 'shop_order', customer_name: 'Test Customer', customer_phone: '9876543210', customer_email: 'test@example.test', delivery_address: 'Test address', product_name: 'Cement', quantity_text: '1 bag', indicative_unit_price: 100, grand_total: 100, billing_gstin: gstin };
async function isolated(path, dependencies) {
  const key = '__gstin' + Math.random().toString(36).slice(2);
  globalThis[key] = dependencies;
  const source = read(path).replace(/^import .*;\r?\n/gm, '');
  try {
    return await import('data:text/javascript;base64,' + Buffer.from(`const {${Object.keys(dependencies).join(',')}} = globalThis.${key};\n` + source).toString('base64'));
  } finally { delete globalThis[key]; }
}
const history = await isolated('src/lib/orders-history.js', { PDFDocument, ...phone });
async function pdfText(buffer) {
  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  try { return (await parser.getText()).text; } finally { await parser.destroy(); }
}
function docxText(buffer) {
  return strFromU8(unzipSync(buffer)['word/document.xml']).replace(/<[^>]+>/g, '');
}
test('optional GSTIN normalizes case and edge spaces; rejects malformed and non-text input', () => {
  assert.equal(normalizeGstin('  09abcde1234f1z5  '), gstin);
  for (const value of [undefined, null, '', '  ', gstin, '  09abcde1234f1z5  ']) assert.ok(isValidOptionalGstin(value));
  for (const value of ['123', gstin + '0', '09ABCDE1234F0Z5', '09ABCDE1234F1X5', '09ABC DE1234F1Z5', {}, 123, false]) assert.equal(isValidOptionalGstin(value), false);
});
test('checkout API rejects invalid GSTIN with HTTP 400 before checkout side effects', async () => {
  const route = await isolated('src/app/api/material-enquiries/route.js', {
    NextResponse: Response, pool: { query: async () => ({ rows: [] }) },
    createInitializationGuard: fn => fn, ensureMaterialOrderSchema: async () => {}, ensureCashbackSchema: async () => {},
    requireActiveUser: async () => ({ user: { id: 1 } }), isValidOptionalGstin, normalizeGstin, GSTIN_ERROR,
  });
  for (const value of ['invalid', {}, 123]) {
    const result = await route.POST({ json: async () => ({ billing_gstin: value }) });
    assert.equal(result.status, 400);
    assert.equal((await result.json()).error, GSTIN_ERROR);
  }
});
for (const value of [gstin, '', undefined]) {
  test(`PDF and DOCX render customer GSTIN conditionally (${String(value)})`, async () => {
    const sample = { ...order, billing_gstin: value };
    const pdf = await pdfText(await history.generateOrderInvoicePdf(sample));
    const docx = docxText(buildMaterialOrderTaxInvoiceDocx(sample).buffer);
    assert.equal(pdf.includes(gstin), Boolean(value));
    assert.equal(docx.includes(gstin), Boolean(value));
    assert.equal(docx.includes('GSTIN (if applicable):'), Boolean(value));
    assert.ok(docx.includes('09AASCM2480K1ZT'), 'seller GSTIN retained');
    if (value) assert.ok(docx.indexOf(gstin) > docx.indexOf('BILL TO') && docx.indexOf(gstin) < docx.indexOf('SHIP TO'));
  });
}
test('invoice download and print responses contain the saved customer GSTIN', async () => {
  const route = await isolated('src/app/api/orders/[id]/invoice/pdf/route.js', {
    NextResponse: Response, requireRole: () => ({ id: 1 }),
    getOrderForInvoiceRequest: async () => ({ order }), generateOrderInvoicePdf: history.generateOrderInvoicePdf,
  });
  for (const disposition of ['inline', 'attachment']) {
    const response = await route.GET(new Request(`https://example.test/api/orders/1/invoice/pdf?type=shop_order&disposition=${disposition}`), { params: Promise.resolve({ id: '1' }) });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'application/pdf');
    assert.ok(response.headers.get('content-disposition').startsWith(disposition));
    assert.ok((await pdfText(Buffer.from(await response.arrayBuffer()))).includes(gstin));
  }
});
test('email receipt attaches DOCX generated from the order snapshot', async () => {
  let mail;
  const communications = await isolated('src/lib/customer-communications.js', {
    sendMail: async value => { mail = value; }, getAdminOrderById: async () => order, buildMaterialOrderTaxInvoiceDocx,
  });
  await communications.deliverMaterialOrderReceipt({ email: 'test@example.test', orderReference: order.order_id, customerName: order.customer_name });
  assert.equal(mail.attachments.length, 1);
  assert.ok(docxText(mail.attachments[0].content).includes(gstin));
});
test('checkout SQL contract includes the normalized GSTIN snapshot', async () => {
  const source = read('src/app/api/material-enquiries/route.js');
  const sql = source.match(/`INSERT INTO material_enquiries[\s\S]*?RETURNING[^`]+`/)[0].slice(1, -1);
  const columns = sql.match(/\(([\s\S]*?)\)\s*VALUES/)[1].split(',').map(s => s.trim());
  const placeholders = sql.match(/VALUES \(([^)]+)\)/)[1].split(',');
  assert.equal(columns.length, placeholders.length);
  assert.equal(columns.indexOf('billing_gstin'), 33);
  assert.equal(placeholders[33], '$34');
  assert.match(source, /itemWalletUsed, itemWalletStatus, billingGstin,/);
  assert.match(source, /const billingGstin = normalizeGstin\(body.billing_gstin\) \|\| null/);
  assert.match(read('src/lib/orders-history.js'), /to_jsonb\(me\) ->> 'billing_gstin' AS billing_gstin/);
});

test('an invoice with a customer ID is private even if its contact email matches another customer', () => {
  const actor = { role: 'user', id: 1, email: order.customer_email };
  assert.equal(history.canActorAccessOrderInvoice({ ...order, customer_id: 2 }, actor), false);
  assert.equal(history.canActorAccessOrderInvoice({ ...order, customer_id: 1 }, actor), true);
  assert.equal(history.canActorAccessOrderInvoice(order, actor), true);
});

test('order card uses the invoice GST calculation for discounted items and shipping', () => {
  const previous = process.env.COMPANY_GSTIN;
  try {
    process.env.COMPANY_GSTIN = '09AASCM2480K1ZT';
    assert.equal(history.materialInvoiceGst({ product_total: 128, coupon_discount: 10, shipping_cost: 59 }), 27);
    delete process.env.COMPANY_GSTIN;
    assert.equal(history.materialInvoiceGst({ product_total: 118 }), null);
  } finally {
    if (previous === undefined) delete process.env.COMPANY_GSTIN;
    else process.env.COMPANY_GSTIN = previous;
  }
});

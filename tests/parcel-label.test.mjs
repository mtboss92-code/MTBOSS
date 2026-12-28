import test from 'node:test';
import assert from 'node:assert/strict';
import { renderParcelLabel } from '../src/lib/parcel-label.mjs';

const shipment = {
  id: 123, package_number: 1, total_packages: 2, courier_name: 'Test courier',
  courier_awb: 'EXAMPLE', shipping_address_snapshot: {
    name: 'Example customer', address: 'Street, City, City', city: 'City', pin_code: '244001'
  },
  order_snapshot: {
    order_id: 'MO-TEST', payment_type: 'COD', cod_amount: 75,
    sender: {name: 'Example sender', dispatch_address: 'Example road', city: 'City', pin_code: '244001'},
    items: [{name: 'Cement', variant: '50 kg', sku: 'CEM-1', quantity: '1 bag', unit: 'bag'}]
  }
};
const url = 'https://www.mtboss.in/track/example';
for (const [thermal, dimensions] of [[true,'288 432'],[false,'595.28 841.89']]) {
  test('single parcel fits one page of '+dimensions, async () => {
    const pdf = (await renderParcelLabel(shipment,thermal,url)).toString('latin1');
    assert.ok(pdf.includes('/MediaBox [0 0 '+dimensions+']'));
    assert.match(pdf,/\/Count 1\b/);
  });
}
test('long descriptions continue across packing list pages', async () => {
  const sample=structuredClone(shipment);
  sample.order_snapshot.items[0].name='Detailed specification '.repeat(400);
  const pdf=(await renderParcelLabel(sample,true,url)).toString('latin1');
  assert.ok(Number(pdf.match(/\/Count (\d+)/)[1])>1);
});

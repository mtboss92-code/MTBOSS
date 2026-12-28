import test from 'node:test';
import assert from 'node:assert/strict';
import {ownsTrackedOrder,courierDisplay,trackingDetails} from '../src/lib/tracking-details.mjs';
test('private tracking requires a matching customer identity',()=>{
 assert.equal(ownsTrackedOrder({role:'user',id:7},'7'),true);
 for(const account of [null,{role:'user',id:8},{role:'supplier',id:7}]) assert.equal(ownsTrackedOrder(account,7),false);
 assert.equal(ownsTrackedOrder({role:'user',id:0},null),false);
});
test('delivery mode and courier use distinct data',()=>{
 assert.equal(courierDisplay({delivery_type:'self',courier_name:'Seller'}),'MTBOSS Self Delivery');
 assert.equal(courierDisplay({seller:'Seller',courier_name:'Seller'}),'Courier not assigned');
 assert.equal(courierDisplay({courier_name:'Courier X'}),'Courier X');
});
test('keeps shipment contents and historic payment totals',()=>{
 const record={purchase:{grand_total:'105',payment_status:'PAID',payment_method:'ONLINE'},shipping_address_snapshot:{},order_snapshot:{payment_type:'PREPAID',items:[{name:'One',rate:40},{name:'Two',rate:65}]}};
 const d=trackingDetails(record,{},false);
 assert.deepEqual(d.items.map(i=>i.price),[40,65]);assert.equal(d.summary.total,'105');assert.equal(d.summary.cod,null);assert.equal(d.admin,false);
});

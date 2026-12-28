import PDFDocument from 'pdfkit';
import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';

const clean = value => String(value ?? '').trim().replace(/^(undefined|null|n\/a)$/i, '');
const unique = parts => [...new Map(parts.map(clean).filter(Boolean).map(v => [v.toLowerCase(), v])).values()];
export async function renderParcelLabel(s, small, trackingUrl) {
  const a = s.shipping_address_snapshot, o = s.order_snapshot, sender = o.sender;
  const ref = 'MT-' + s.id, parcel = s.package_number + '/' + s.total_packages;
  const pdf = new PDFDocument({ size: small ? [288,432] : 'A4', margin: 0 });
  const chunks = [];
  const output = new Promise((resolve,reject) => {
    pdf.on('data', c => chunks.push(c)); pdf.on('end', () => resolve(Buffer.concat(chunks))); pdf.on('error',reject);
  });
  const qr = await QRCode.toBuffer(trackingUrl,{margin:4,scale:8,errorCorrectionLevel:'Q'});
  const code = {};
  JsBarcode(code,ref,{format:'CODE128'});
  const bits = code.encodings.map(e=>e.data).join('');
  const x = small ? 9 : 30, w = pdf.page.width - 2*x, bottom = pdf.page.height-x;
  let y=x;
  const font=(size,bold)=>pdf.font(bold?'Helvetica-Bold':'Helvetica').fontSize(size);
  const box=(left,top,width,height)=>pdf.lineWidth(0.65).rect(left,top,width,height).stroke();
  const txt=(v,left,top,width,size=8,bold=false,align='left')=>font(size,bold).text(v,left,top,{width,align});
  const height=(v,width,size=8,bold=false)=>font(size,bold).heightOfString(v,{width});
  function page(title) {
    pdf.addPage(); y=x; txt(title+'   /   '+ref,x,y,w,11,true); y+=20;
  }
  function row(values,widths,bold=false,size=8,title='Packing list') {
    const h=Math.max(...values.map((v,i)=>height(v,widths[i]-10,size,bold)))+8;
    if(y+h>bottom) page(title);
    if(y+h>bottom) throw new Error('A label field is too long to print safely. Shorten it before printing.');
    let left=x;
    values.forEach((v,i)=>{box(left,y,widths[i],h);txt(v,left+5,y+4,widths[i]-10,size,bold);left+=widths[i];}); y+=h;
  }
  function barcode(left,top,width,h) {
    const barWidth=Math.min(1.5,width/(bits.length+22)), start=left+(width-bits.length*barWidth)/2;
    for(let i=0;i<bits.length;i++) if(bits[i]==='1') pdf.rect(start+i*barWidth,top,barWidth,h).fill();
  }
  box(x,y,w,25);
  if(sender.logo) pdf.image(Buffer.from(sender.logo.split(',')[1],'base64'),x+4,y+3,{fit:[54,19]});
  else txt('MTBOSS',x+5,y+4,w/2,14,true);
  txt('SHIPPING LABEL',x+w/2,y+7,w/2-5,10,true,'right');y+=25;
  const self=o.delivery_type==='self';
  row([self?'Self delivery':s.courier_name || 'Courier',o.payment_type==='COD'?'COD   INR '+Number(o.cod_amount).toFixed(2):'PREPAID','Order '+o.order_id],[w*.29,w*.29,w*.42],true);
  const left=w*.34,right=w-left, rx=x+left, q=small?76:105;
  const pin=clean(a.pin_code);
  const lines=unique([a.address,a.address_line_2,a.landmark,a.city,a.state].flatMap(v=>clean(v).replace(pin,'').split(/[,\n]/)).map(v=>v.replace(/[\s-]+$/,'')));
  const ship=[['SHIP TO',8,true],[clean(a.name),12,true],[lines.join(', '),9,false],['PIN '+pin,12,true],[clean(a.phone),9,false]].filter(v=>v[0]);
  const meta=unique(['SHIPMENT',ref,'Package '+parcel,s.dispatched_at && 'Dispatched '+new Date(s.dispatched_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'}),s.courier_awb && 'AWB '+s.courier_awb]).join('\n');
  const measuredHeight=Math.max(q+8+ship.reduce((sum,[v,sz,b])=>sum+height(v,right-12,sz,b)+3,0)+5,42+height(meta,left-10,9,true));
  const fullWidthAddress=y+measuredHeight>bottom;
  const h=fullWidthAddress ? Math.max(q+4,42+height(meta,left-10,9,true)) : measuredHeight;
  box(x,y,left,h);box(rx,y,right,h);barcode(x+2,y+8,left-4,23);txt(meta,x+5,y+37,left-10,9,true);
  pdf.image(qr,rx+(right-q)/2,y+1,{width:q}); pdf.moveTo(rx,y+q+2).lineTo(rx+right,y+q+2).stroke();
  let at=y+q+6;
  if (!fullWidthAddress) {
    for(const [v,sz,b] of ship){txt(v,rx+6,at,right-12,sz,b);at+=height(v,right-12,sz,b)+3;}
  }
  y+=h;
  if (fullWidthAddress) {
    for (const [value,size,bold] of ship) row([value],[w],bold,size,'Delivery address');
  }
  const location=unique([sender.dispatch_address,sender.city,sender.state,sender.pin_code]).join(', ');
  row(['SOLD BY / SENDER   '+sender.name+'\n'+location+[sender.return_address && sender.return_address!==sender.dispatch_address && 'Return: '+sender.return_address,sender.contact,sender.gstin && 'GSTIN '+sender.gstin].filter(Boolean).map(v=>'\n'+v).join('')],[w],false,8,'Sender details');
  const cols=[w*.22,w*.59,w*.19], headings=['SKU ID','Product description','QTY'];
  const items=o.items || [];
  if(y+55>bottom) page('Packing list');
  row(headings,cols,true);
  for(const item of items){
    const qty=clean(item.quantity),unit=clean(item.unit);
    const quantity=unit && !qty.toLowerCase().endsWith(unit.toLowerCase()) ? qty+' '+unit : qty;
    const description=unique([item.name,item.variant]).join(' / ');
    let rest=description;
    do {
      if(y+32>bottom){page('Packing list');row(headings,cols,true);}
      let count=rest.length;
      if(height(rest,cols[1]-10)+8>bottom-y){
        let lo=1,hi=count;
        while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(height(rest.slice(0,mid),cols[1]-10)+8<=bottom-y)lo=mid;else hi=mid-1;} count=lo;
      }
      const first=rest===description;
      row([first?clean(item.sku):'',rest.slice(0,count),first?quantity:''],cols);
      rest=rest.slice(count);
    } while(rest);
  }
  if(y+29>bottom) page('Parcel identification');
  box(x,y,w,29); barcode(x+4,y+4,w*.58,15);txt(ref,x+3,y+19,w*.58,7,true,'center');
  txt('PACKAGE   '+parcel,x+w*.6,y+10,w*.38,9,true,'right');
  pdf.end();return output;
}

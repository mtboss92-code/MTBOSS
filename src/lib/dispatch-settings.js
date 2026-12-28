import pool from './db';
export const senderFields=['name','dispatch_address','return_address','city','state','pin_code','contact','gstin','logo'];
export function senderWarning(s) {
  if (!s?.name || !s.dispatch_address || !s.city || !s.state || !/^[1-9]\d{5}$/.test(s.pin_code || '')) return 'Configure Dispatch Address with a legal name, dispatch address, city, state and six-digit PIN before printing.';
  return '';
}
export async function dispatchSettings() {
  const {rows}=await pool.query("SELECT value FROM pm_settings WHERE key='shipping_sender'");
  return {name:process.env.SHIPPING_BUSINESS_NAME || 'MTBOSS',dispatch_address:process.env.SHIPPING_DISPATCH_ADDRESS || '',return_address:process.env.SHIPPING_RETURN_ADDRESS || '',gstin:process.env.SHIPPING_GSTIN || '',...JSON.parse(rows[0]?.value || '{}')};
}

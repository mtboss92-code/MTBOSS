import Link from 'next/link';
import OrderWhatsAppButton from './OrderWhatsAppButton';
import ClearShopCartWhenPaid from './ClearShopCartWhenPaid';

export default async function PayUResultPage({ searchParams }) {
  const params = await searchParams;
  const status = String(params.status || '').toLowerCase();
  const success = status === 'success';
  const pending = status === 'pending';
  const returnTo = typeof params.returnTo === 'string'
    && params.returnTo.startsWith('/')
    && !params.returnTo.startsWith('//')
    ? params.returnTo
    : '/userdashboard';
  const isShopOrder = returnTo.startsWith('/material-orders');
  const purchasedItems = typeof params.service === 'string' ? params.service : '';

  const title = success
    ? (isShopOrder ? 'Order confirmed' : 'Payment successful')
    : pending
      ? 'Payment confirmation pending'
      : 'Payment unsuccessful';

  const defaultMessage = success
    ? (isShopOrder
      ? 'Payment received. The material you bought is saved in your orders.'
      : 'Your booking is confirmed and nearby vendors have been notified.')
    : pending
      ? 'Your payment is being confirmed with the bank. Please do not pay again. This page will update after verification.'
      : 'Your payment was not completed. No successful payment was recorded.';

  const receiptText = [
    'MTBOSS Construction - Payment Receipt',
    params.booking ? `Reference: ${params.booking}` : null,
    params.service ? `Service / Plan: ${params.service}` : null,
    params.amount ? `Amount paid: INR ${Number(params.amount).toLocaleString('en-IN')}` : null,
    params.paymentId ? `Payment ID: ${params.paymentId}` : null,
    'Status: PAID',
    'A detailed invoice has also been sent to your registered email.',
  ].filter(Boolean).join('\n');
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(receiptText)}`;

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center px-6">
      <ClearShopCartWhenPaid enabled={success && isShopOrder} />
      <section className="w-full max-w-lg border border-zinc-800 bg-zinc-900 p-8 text-center shadow-2xl">
        <div className="text-5xl mb-5" aria-hidden="true">
          {success ? '✓' : pending ? '…' : '!'}
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-yellow-400 mb-3">
          PayU Payment
        </p>
        <h1 className="text-3xl font-black uppercase tracking-tight mb-4">
          {title}
        </h1>
        <p className="text-sm text-zinc-400 leading-6 mb-3">
          {params.message || defaultMessage}
        </p>
        {success && isShopOrder && purchasedItems && (
          <div className="mb-5 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-4 text-left">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-400 mb-2">You bought</p>
            <p className="text-sm font-bold leading-6 text-white">{purchasedItems}</p>
            {params.amount && (
              <p className="mt-2 text-sm text-zinc-300">
                Amount paid: ₹{Number(params.amount).toLocaleString('en-IN')}
              </p>
            )}
          </div>
        )}
        {params.booking && (success || !isShopOrder) && (
          <p className="text-sm font-bold mb-7">
            {isShopOrder ? 'Order reference' : pending ? 'Merchant reference' : 'Booking reference'}: {params.booking}
          </p>
        )}
        <div className="flex gap-3 justify-center flex-wrap">
          {(success || !isShopOrder) && <Link href={returnTo} className="px-5 py-3 bg-yellow-400 text-black text-xs font-black uppercase tracking-wider">
            {isShopOrder ? 'View your order' : 'Continue'}
          </Link>}
          {!success && !pending && (
            <Link href={isShopOrder ? '/ShopNow' : returnTo} className="px-5 py-3 border border-zinc-700 text-xs font-black uppercase tracking-wider">
              Try again
            </Link>
          )}
          {pending && !isShopOrder && (
            <Link href={returnTo} className="px-5 py-3 border border-zinc-700 text-xs font-black uppercase tracking-wider">
              Check order status
            </Link>
          )}
          {success && (
            <OrderWhatsAppButton fallbackUrl={whatsappShareUrl} />
          )}
        </div>
      </section>
    </main>
  );
}

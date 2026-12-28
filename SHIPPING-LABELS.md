# Shipping labels implementation

Admin order details now include a Shipping Labels / Dispatch panel. Admin-only APIs generate a saved shipment per order/package, return existing labels on repeated generation, render PDFs, and record shipment status events. Public tracking exposes only shipment references and recorded progress.

## Configuration

- `NEXT_PUBLIC_SITE_URL` or `SITE_URL`: public tracking origin; defaults to `https://www.mtboss.in`.
- `SHIPPING_BUSINESS_NAME`: legal sender name.
- `SHIPPING_DISPATCH_ADDRESS`: actual dispatch address.
- `SHIPPING_RETURN_ADDRESS`: actual return address.
- `SHIPPING_GSTIN`: optional sender GSTIN.

Sender information and delivery details are snapshotted when a label is generated. Configure these before creating production labels.

## Database

The existing `ensureMaterialOrderSchema` initialization adds `material_shipments` and `material_shipment_events`. Shipments have unique tracking tokens and an order/package uniqueness constraint. Order row locking serializes generation for an order. No production database migration was manually executed during implementation.

## Verification and remaining work

- Existing suite: 97 tests passed.
- New route/component lint passed.
- Code 128 encoding smoke check passed; no physical scanner test performed.
- Production compilation passed; sandbox build failed at worker spawning and was retried outside the sandbox.
- Live database integration, PDF visual/physical size validation, scanner testing and mobile preview remain unverified.
- Current ecommerce schema creates one order row per cart product. The UI handles each such order individually; consolidated multi-order packing lists are not implemented.
- Courier entry is manual. No courier API adapter or official courier label integration is implemented.
- Public rate limiting is process-local; a shared rate limit store is required for consistent limits across deployment replicas.
- Dedicated fulfillment staff permissions and historical label versions beyond the initial snapshot are not implemented.

Do not treat the module as production validated until these remaining checks and requirements are completed.

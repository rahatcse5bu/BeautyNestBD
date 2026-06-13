import { Order, OrderStatus } from '../orders/schemas/order.schema';

const BRAND = '#db2777';

function taka(n: number) {
  return `৳${Math.round(n).toLocaleString('en-US')}`;
}

function itemsRows(order: Order) {
  return order.items
    .map(
      (i) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #f0f0f0;">
          <span style="color:#374151;">${i.name}</span>
          <span style="color:#9ca3af;"> × ${i.qty}</span>
        </td>
        <td style="padding:8px 0;border-bottom:1px solid #f0f0f0;text-align:right;color:#111827;">
          ${taka(i.price * i.qty)}
        </td>
      </tr>`,
    )
    .join('');
}

function shell(title: string, bodyHtml: string, storeUrl: string) {
  return `<!doctype html>
<html><body style="margin:0;background:#f9fafb;font-family:Arial,Helvetica,sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:24px;">
    <div style="text-align:center;padding:16px 0;">
      <a href="${storeUrl}" style="font-size:22px;font-weight:bold;color:${BRAND};text-decoration:none;">
        BeautyNest<span style="color:#111827;">BD</span>
      </a>
    </div>
    <div style="background:#ffffff;border-radius:12px;padding:24px;border:1px solid #f0f0f0;">
      <h1 style="font-size:18px;color:#111827;margin:0 0 12px;">${title}</h1>
      ${bodyHtml}
    </div>
    <p style="text-align:center;color:#9ca3af;font-size:12px;margin-top:16px;">
      © ${new Date().getFullYear()} BeautyNestBD · Authentic beauty products imported from China<br/>
      Cash on Delivery across Bangladesh
    </p>
  </div>
</body></html>`;
}

function summaryTable(order: Order) {
  return `
    <table style="width:100%;border-collapse:collapse;font-size:14px;margin:8px 0;">
      ${itemsRows(order)}
      <tr><td style="padding:8px 0;color:#6b7280;">Subtotal</td><td style="padding:8px 0;text-align:right;">${taka(order.itemsTotal)}</td></tr>
      <tr><td style="padding:4px 0;color:#6b7280;">Delivery</td><td style="padding:4px 0;text-align:right;">${order.shippingFee === 0 ? 'Free' : taka(order.shippingFee)}</td></tr>
      <tr><td style="padding:8px 0;font-weight:bold;font-size:16px;">Total</td><td style="padding:8px 0;text-align:right;font-weight:bold;font-size:16px;color:${BRAND};">${taka(order.grandTotal)}</td></tr>
    </table>`;
}

function addressBlock(order: Order) {
  const s = order.shipping;
  return `
    <p style="font-size:14px;color:#374151;line-height:1.6;margin:8px 0;">
      <strong>${s.fullName}</strong><br/>
      📞 ${s.phone}<br/>
      ${s.address}, ${s.area}<br/>
      ${s.district}, ${s.division}
      ${s.note ? `<br/><em style="color:#6b7280;">Note: ${s.note}</em>` : ''}
    </p>`;
}

const STATUS_MESSAGE: Record<OrderStatus, string> = {
  pending: 'We have received your order and it is awaiting confirmation.',
  confirmed: 'Your order has been confirmed! We are preparing it now.',
  processing: 'Your order is being processed and packed.',
  shipped: 'Good news! Your order is on the way. 🚚',
  delivered: 'Your order has been delivered. Thank you for shopping with us! 💄',
  cancelled: 'Your order has been cancelled. Contact us if this was a mistake.',
};

export function customerOrderPlaced(order: Order, storeUrl: string) {
  const trackUrl = `${storeUrl}/track?order=${order.orderNumber}`;
  const body = `
    <p style="font-size:14px;color:#374151;">
      Hi ${order.shipping.fullName.split(' ')[0]}, thank you for your order! We'll call you shortly to confirm.
    </p>
    <div style="background:#fdf2f8;border-radius:8px;padding:12px;margin:12px 0;">
      <span style="color:#6b7280;font-size:13px;">Order Number</span><br/>
      <strong style="color:${BRAND};font-size:18px;">${order.orderNumber}</strong>
    </div>
    <h3 style="font-size:14px;color:#111827;margin:16px 0 4px;">Order Summary</h3>
    ${summaryTable(order)}
    <h3 style="font-size:14px;color:#111827;margin:16px 0 4px;">Delivery Address</h3>
    ${addressBlock(order)}
    <p style="font-size:14px;color:#374151;">Payment: <strong style="text-transform:uppercase;">${order.paymentMethod}</strong></p>
    <div style="text-align:center;margin:20px 0 4px;">
      <a href="${trackUrl}" style="background:${BRAND};color:#fff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:bold;display:inline-block;">Track Your Order</a>
    </div>`;
  return {
    subject: `Order Confirmed — ${order.orderNumber} · BeautyNestBD`,
    html: shell('Thank you for your order! 🎉', body, storeUrl),
  };
}

export function adminOrderPlaced(order: Order, storeUrl: string) {
  const body = `
    <p style="font-size:14px;color:#374151;">A new order has been placed.</p>
    <div style="background:#f9fafb;border-radius:8px;padding:12px;margin:12px 0;">
      <span style="color:#6b7280;font-size:13px;">Order Number</span><br/>
      <strong style="color:${BRAND};font-size:18px;">${order.orderNumber}</strong>
    </div>
    ${summaryTable(order)}
    <h3 style="font-size:14px;color:#111827;margin:16px 0 4px;">Customer</h3>
    ${addressBlock(order)}
    <p style="font-size:14px;color:#374151;">
      Payment: <strong style="text-transform:uppercase;">${order.paymentMethod}</strong>
      ${order.paymentTxnId ? ` · TrxID: ${order.paymentTxnId}` : ''}
      ${order.isPaid ? ' (Paid)' : ' (Unpaid)'}
    </p>
    <div style="text-align:center;margin:20px 0 4px;">
      <a href="${storeUrl}/admin/orders" style="background:#111827;color:#fff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:bold;display:inline-block;">Open Admin Panel</a>
    </div>`;
  return {
    subject: `🛒 New Order ${order.orderNumber} — ${taka(order.grandTotal)}`,
    html: shell('New Order Received', body, storeUrl),
  };
}

export function customerStatusChanged(order: Order, storeUrl: string) {
  const trackUrl = `${storeUrl}/track?order=${order.orderNumber}`;
  const body = `
    <p style="font-size:14px;color:#374151;">Hi ${order.shipping.fullName.split(' ')[0]},</p>
    <p style="font-size:14px;color:#374151;">${STATUS_MESSAGE[order.status]}</p>
    <div style="background:#fdf2f8;border-radius:8px;padding:12px;margin:12px 0;">
      <span style="color:#6b7280;font-size:13px;">Order ${order.orderNumber} is now</span><br/>
      <strong style="color:${BRAND};font-size:18px;text-transform:capitalize;">${order.status}</strong>
    </div>
    ${summaryTable(order)}
    <div style="text-align:center;margin:20px 0 4px;">
      <a href="${trackUrl}" style="background:${BRAND};color:#fff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:bold;display:inline-block;">Track Your Order</a>
    </div>`;
  return {
    subject: `Order ${order.orderNumber} — ${order.status.charAt(0).toUpperCase() + order.status.slice(1)} · BeautyNestBD`,
    html: shell('Order Status Update', body, storeUrl),
  };
}

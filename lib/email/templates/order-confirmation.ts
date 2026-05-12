import { formatCurrency } from "@/lib/utils";

interface OrderEmailLine {
  name: string;
  variant?: string | null;
  quantity: number;
  unitPrice: number;
}

interface OrderEmailData {
  orderNumber: string;
  customerName: string;
  items: OrderEmailLine[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  address: {
    fullName: string;
    line1: string;
    line2?: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phone: string;
  };
  estimatedDelivery: string;
}

export function orderConfirmationSubject(orderNumber: string) {
  return `Order ${orderNumber} confirmed · VoltStore`;
}

export function orderConfirmationHtml(data: OrderEmailData) {
  const rows = data.items
    .map(
      (i) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #1f1f28;color:#e4e1ed;font-family:Inter,Arial,sans-serif;">
          <div style="font-weight:600;">${escapeHtml(i.name)}</div>
          ${
            i.variant
              ? `<div style="font-size:12px;color:#9f8a9d;">${escapeHtml(i.variant)}</div>`
              : ""
          }
        </td>
        <td style="padding:12px 0;border-bottom:1px solid #1f1f28;color:#d7c0d3;text-align:center;font-family:Inter,Arial,sans-serif;">
          ${i.quantity}
        </td>
        <td style="padding:12px 0;border-bottom:1px solid #1f1f28;color:#e4e1ed;text-align:right;font-family:Inter,Arial,sans-serif;">
          ${formatCurrency(i.unitPrice * i.quantity)}
        </td>
      </tr>`
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${orderConfirmationSubject(data.orderNumber)}</title>
</head>
<body style="margin:0;padding:0;background:#080810;font-family:Inter,Arial,sans-serif;color:#e4e1ed;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#080810;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:linear-gradient(180deg,#13131b,#0d0d16);border:1px solid #1f1f28;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="padding:32px 32px 0;">
              <div style="display:inline-block;padding:6px 12px;border-radius:9999px;background:linear-gradient(120deg,#c026d3,#6001d1);color:#fff;font-size:11px;letter-spacing:0.15em;text-transform:uppercase;font-weight:700;">
                Order confirmed
              </div>
              <h1 style="font-family:'Space Grotesk',Arial,sans-serif;font-size:28px;margin:16px 0 6px;color:#fff;letter-spacing:-0.02em;">
                Thanks ${escapeHtml(data.customerName)}, your gear is on its way.
              </h1>
              <p style="margin:0;color:#9f8a9d;font-size:14px;">
                Order <strong style="color:#e4e1ed;">${escapeHtml(
                  data.orderNumber
                )}</strong> · Estimated delivery ${escapeHtml(data.estimatedDelivery)}
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:24px 32px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <thead>
                  <tr>
                    <th align="left" style="padding-bottom:8px;font-size:11px;text-transform:uppercase;letter-spacing:0.15em;color:#9f8a9d;font-weight:600;">Item</th>
                    <th align="center" style="padding-bottom:8px;font-size:11px;text-transform:uppercase;letter-spacing:0.15em;color:#9f8a9d;font-weight:600;">Qty</th>
                    <th align="right" style="padding-bottom:8px;font-size:11px;text-transform:uppercase;letter-spacing:0.15em;color:#9f8a9d;font-weight:600;">Total</th>
                  </tr>
                </thead>
                <tbody>${rows}</tbody>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:24px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:14px;">
                <tr>
                  <td style="padding:4px 0;color:#9f8a9d;">Subtotal</td>
                  <td align="right" style="padding:4px 0;color:#e4e1ed;">${formatCurrency(data.subtotal)}</td>
                </tr>
                ${
                  data.discount > 0
                    ? `<tr>
                        <td style="padding:4px 0;color:#9f8a9d;">Discount</td>
                        <td align="right" style="padding:4px 0;color:#fda9ff;">− ${formatCurrency(data.discount)}</td>
                      </tr>`
                    : ""
                }
                <tr>
                  <td style="padding:4px 0;color:#9f8a9d;">Shipping</td>
                  <td align="right" style="padding:4px 0;color:#e4e1ed;">${
                    data.shipping === 0 ? "Free" : formatCurrency(data.shipping)
                  }</td>
                </tr>
                <tr>
                  <td style="padding:12px 0 0;border-top:1px solid #1f1f28;font-weight:700;font-size:16px;color:#fff;">Total</td>
                  <td align="right" style="padding:12px 0 0;border-top:1px solid #1f1f28;font-weight:700;font-size:16px;color:#fff;font-family:'Space Grotesk',Arial,sans-serif;">${formatCurrency(data.total)}</td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:0 32px 32px;">
              <div style="border:1px solid #1f1f28;border-radius:16px;padding:20px;background:rgba(255,255,255,0.02);">
                <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.15em;color:#9f8a9d;margin-bottom:8px;">Shipping to</div>
                <div style="font-weight:600;color:#fff;">${escapeHtml(data.address.fullName)}</div>
                <div style="color:#d7c0d3;font-size:14px;line-height:1.6;margin-top:4px;">
                  ${escapeHtml(data.address.line1)}${
    data.address.line2 ? "<br/>" + escapeHtml(data.address.line2) : ""
  }<br/>
                  ${escapeHtml(data.address.city)}, ${escapeHtml(data.address.state)} ${escapeHtml(data.address.postalCode)}<br/>
                  ${escapeHtml(data.address.country)}<br/>
                  ${escapeHtml(data.address.phone)}
                </div>
              </div>
            </td>
          </tr>

          <tr>
            <td style="padding:0 32px 32px;">
              <p style="margin:0;color:#9f8a9d;font-size:12px;line-height:1.6;">
                Payment method: <strong style="color:#e4e1ed;">Cash on delivery</strong><br/>
                Questions? Reply to this email or visit our help center.
              </p>
            </td>
          </tr>
        </table>

        <p style="margin:24px 0 0;color:#524151;font-size:11px;text-align:center;">
          © ${new Date().getFullYear()} VoltStore · The future, in stock.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function escapeHtml(s: string) {
  return s.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c] as string
  );
}

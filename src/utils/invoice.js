const paymentLabels = {
  CASH: 'Efectivo',
  CARD: 'Tarjeta',
  TRANSFER: 'Transferencia',
  OTHER: 'Otro'
};

const money = (value) =>
  new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(Number(value || 0));

const saleDate = (value) => (value ? new Date(value).toLocaleString('es-DO') : new Date().toLocaleString('es-DO'));

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function buildInvoiceHtml(sale) {
  const rows = (sale.items || []).map((item) => {
    const productName = item.product?.name || item.name || 'Producto';
    return `
      <tr>
        <td>
          <strong>${escapeHtml(productName)}</strong>
          <span>${escapeHtml(item.product?.code || '')}</span>
        </td>
        <td class="number">${Number(item.quantity || 0)}</td>
        <td class="number">${money(item.unitPrice)}</td>
        <td class="number">${money(item.subtotal)}</td>
      </tr>
    `;
  }).join('');

  return `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Factura ${escapeHtml(sale.id || '')}</title>
        <style>
          * { box-sizing: border-box; }
          body {
            margin: 0;
            background: #f7f2e6;
            color: #182b1f;
            font-family: Inter, Arial, sans-serif;
          }
          .invoice {
            width: 360px;
            margin: 24px auto;
            padding: 22px;
            background: #fffdf6;
            border: 1px solid #d9caa9;
          }
          .header { text-align: center; border-bottom: 1px dashed #8d7d5a; padding-bottom: 14px; }
          h1 { margin: 0; font-size: 22px; }
          .muted { color: #665f4e; font-size: 12px; }
          .meta { display: grid; gap: 5px; margin: 14px 0; font-size: 12px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th { border-bottom: 1px solid #d9caa9; color: #665f4e; font-weight: 700; padding: 7px 0; text-align: left; }
          td { border-bottom: 1px dashed #e5dbc4; padding: 8px 0; vertical-align: top; }
          td span { display: block; color: #665f4e; font-size: 10px; margin-top: 2px; }
          .number { text-align: right; white-space: nowrap; }
          .totals { margin-top: 14px; display: grid; gap: 7px; font-size: 13px; }
          .line { display: flex; justify-content: space-between; gap: 12px; }
          .total { border-top: 1px solid #8d7d5a; margin-top: 4px; padding-top: 10px; font-size: 18px; font-weight: 800; }
          .footer { margin-top: 18px; border-top: 1px dashed #8d7d5a; padding-top: 12px; text-align: center; font-size: 12px; }
          @media print {
            body { background: #fff; }
            .invoice { width: 100%; margin: 0; border: 0; }
            @page { margin: 8mm; }
          }
        </style>
      </head>
      <body>
        <main class="invoice">
          <section class="header">
            <h1>ColmadoApp</h1>
            <div class="muted">Factura de venta</div>
          </section>
          <section class="meta">
            <div><strong>Factura:</strong> ${escapeHtml((sale.id || '').slice(-8).toUpperCase())}</div>
            <div><strong>Fecha:</strong> ${escapeHtml(saleDate(sale.createdAt))}</div>
            <div><strong>Cajero:</strong> ${escapeHtml(sale.user?.name || 'N/D')}</div>
            <div><strong>Pago:</strong> ${escapeHtml(paymentLabels[sale.paymentMethod] || sale.paymentMethod || 'N/D')}</div>
          </section>
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th class="number">Cant.</th>
                <th class="number">Precio</th>
                <th class="number">Importe</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          <section class="totals">
            <div class="line"><span>Subtotal</span><strong>${money(sale.subtotal)}</strong></div>
            <div class="line"><span>Recibido</span><strong>${sale.paidAmount == null ? '-' : money(sale.paidAmount)}</strong></div>
            <div class="line"><span>Cambio</span><strong>${sale.changeAmount == null ? '-' : money(sale.changeAmount)}</strong></div>
            <div class="line total"><span>Total</span><span>${money(sale.total)}</span></div>
          </section>
          <section class="footer">Gracias por su compra</section>
        </main>
      </body>
    </html>
  `;
}

export function printSaleInvoice(sale) {
  const iframe = document.createElement('iframe');
  iframe.title = 'Factura de venta';
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const documentRef = iframe.contentWindow.document;
  documentRef.open();
  documentRef.write(buildInvoiceHtml(sale));
  documentRef.close();

  window.setTimeout(() => {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    window.setTimeout(() => iframe.remove(), 1000);
  }, 100);
}

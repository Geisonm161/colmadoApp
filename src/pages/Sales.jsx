import { CreditCard, Printer, ReceiptText, UserCircle } from 'lucide-react';
import { Badge, Button, PageHeader, Table } from '../components/ui.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { date, money } from '../utils/format.js';
import { printSaleInvoice } from '../utils/invoice.js';

export function Sales() {
  const { data, loading, error } = useFetch('/sales', []);
  return (
    <>
      <PageHeader title="Ventas" eyebrow="Historial comercial" />
      {error && <p className="text-red-300">{error}</p>}
      <Table loading={loading} rows={data} columns={[
        { key: 'createdAt', label: 'Fecha', render: (row) => date(row.createdAt) },
        { key: 'user', label: 'Usuario', render: (row) => <span className="flex items-center gap-2"><UserCircle size={15} className="text-primary" />{row.user?.name}</span> },
        { key: 'paymentMethod', label: 'Pago', render: (row) => <Badge><CreditCard size={12} />{row.paymentMethod}</Badge> },
        { key: 'items', label: 'Productos', render: (row) => <span className="flex items-center gap-2"><ReceiptText size={15} />{row.items?.length || 0}</span> },
        { key: 'total', label: 'Total', render: (row) => money(row.total) },
        { key: 'actions', label: '', render: (row) => <Button variant="secondary" size="sm" onClick={() => printSaleInvoice(row)}><Printer size={14} /> Reimprimir</Button> }
      ]} />
    </>
  );
}

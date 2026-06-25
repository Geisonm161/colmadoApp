import { useEffect, useState } from 'react';
import { Banknote, CalendarDays, CircleDollarSign, CreditCard, FileBarChart, ReceiptText, TrendingUp, WalletCards } from 'lucide-react';
import { Badge, Button, Card, PageHeader, StatCard, Status, Table } from '../components/ui.jsx';
import { api } from '../services/api.js';
import { money } from '../utils/format.js';

const methodLabels = {
  CASH: 'Efectivo',
  CARD: 'Tarjeta',
  TRANSFER: 'Transferencia',
  OTHER: 'Otro'
};

const methodIcons = {
  CASH: Banknote,
  CARD: CreditCard,
  TRANSFER: WalletCards,
  OTHER: ReceiptText
};

export function CashClosing() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      setData(await api(`/reports/cash-closing?date=${selectedDate}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  const methodRows = Object.entries(data?.byMethod || {}).map(([method, total]) => ({ id: method, method, total }));

  return (
    <>
      <PageHeader title="Cierre de caja" eyebrow="Resumen diario" />
      <Card className="mb-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
          <Button onClick={load} loading={loading}><FileBarChart size={16} /> Generar resumen</Button>
        </div>
      </Card>
      {error && <div className="mb-4"><Status type="error">{error}</Status></div>}
      {data && (
        <>
          <div className="mb-4 grid gap-4 md:grid-cols-3">
            <StatCard label="Total vendido" value={money(data.totalSold)} icon={CircleDollarSign} />
            <StatCard label="Ventas realizadas" value={data.salesCount} icon={ReceiptText} tone="violet" />
            <StatCard label="Fecha del cierre" value={data.date} icon={CalendarDays} />
          </div>

          <div className="mb-4 grid gap-4 lg:grid-cols-2">
            <Card>
              <h2 className="mb-3 flex items-center gap-2 font-semibold"><CreditCard size={18} className="text-primary" />Ventas por método de pago</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {['CASH', 'CARD', 'TRANSFER', 'OTHER'].map((method) => {
                  const Icon = methodIcons[method];
                  return (
                    <div key={method} className="rounded-lg border border-border/70 bg-secondary/50 p-3">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-sm text-muted-foreground"><Icon size={15} />{methodLabels[method]}</span>
                        <Badge>{method}</Badge>
                      </div>
                      <p className="mt-2 text-xl font-semibold">{money(data.byMethod?.[method] || 0)}</p>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card>
              <h2 className="mb-3 flex items-center gap-2 font-semibold"><TrendingUp size={18} className="text-primary" />Productos más vendidos del día</h2>
              <Table rows={data.topProducts || []} columns={[
                { key: 'name', label: 'Producto' },
                { key: 'quantity', label: 'Cantidad' },
                { key: 'total', label: 'Total', render: (row) => money(row.total) }
              ]} />
            </Card>
          </div>

          <Table rows={data.sales} columns={[
            { key: 'createdAt', label: 'Hora', render: (row) => new Date(row.createdAt).toLocaleTimeString('es-DO') },
            { key: 'user', label: 'Usuario', render: (row) => row.user?.name },
            { key: 'paymentMethod', label: 'Pago', render: (row) => <Badge>{methodLabels[row.paymentMethod] || row.paymentMethod}</Badge> },
            { key: 'items', label: 'Productos', render: (row) => row.items?.length || 0 },
            { key: 'total', label: 'Total', render: (row) => money(row.total) }
          ]} />
        </>
      )}
    </>
  );
}

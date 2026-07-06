import { useEffect, useState } from 'react';
import { AlertTriangle, BarChart3, CalendarClock, PackageX, TrendingUp } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, LoadingState, PageHeader, Table } from '../components/ui.jsx';
import { api } from '../services/api.js';
import { date, money } from '../utils/format.js';

export function Reports() {
  const [daily, setDaily] = useState([]);
  const [top, setTop] = useState([]);
  const [inventory, setInventory] = useState({ lowStock: [], outOfStock: [], expiring: [] });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([api('/reports/sales-daily'), api('/reports/top-products'), api('/reports/inventory')])
      .then(([d, t, i]) => { setDaily(d); setTop(t); setInventory(i); })
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader title="Reportes" eyebrow="Analítica comercial" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><BarChart3 size={18} className="text-primary" />Ventas por día</h2>
          <div className="h-72">
            {loading ? <LoadingState compact label="Cargando reporte..." /> : <ResponsiveContainer>
              <BarChart data={daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--popover-foreground))' }} formatter={(value) => money(value)} />
                <Bar dataKey="total" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>}
          </div>
        </Card>
        <Card>
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><TrendingUp size={18} className="text-primary" />Productos más vendidos</h2>
          <Table loading={loading} rows={top} columns={[{ key: 'name', label: 'Producto' }, { key: 'quantity', label: 'Cantidad' }, { key: 'total', label: 'Total', render: (row) => money(row.total) }]} />
        </Card>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card><h2 className="mb-3 flex items-center gap-2 font-semibold"><AlertTriangle size={18} className="text-primary" />Bajo inventario</h2><Table loading={loading} rows={inventory.lowStock} columns={[{ key: 'name', label: 'Producto' }, { key: 'stock', label: 'Stock' }]} /></Card>
        <Card><h2 className="mb-3 flex items-center gap-2 font-semibold"><PackageX size={18} className="text-red-300" />Agotados</h2><Table loading={loading} rows={inventory.outOfStock} columns={[{ key: 'name', label: 'Producto' }, { key: 'stock', label: 'Stock' }]} /></Card>
        <Card><h2 className="mb-3 flex items-center gap-2 font-semibold"><CalendarClock size={18} className="text-violet" />Próximos a vencer</h2><Table loading={loading} rows={inventory.expiring} columns={[{ key: 'name', label: 'Producto' }, { key: 'expirationDate', label: 'Vence', render: (row) => date(row.expirationDate) }]} /></Card>
      </div>
    </>
  );
}

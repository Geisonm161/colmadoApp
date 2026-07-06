import { Link } from 'react-router-dom';
import { AlertTriangle, Boxes, CreditCard, Gauge, PackageX, ReceiptText, ShoppingCart, Zap } from 'lucide-react';
import { Button, Card, LoadingState, PageHeader, StatCard, Table } from '../components/ui.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { date, money } from '../utils/format.js';

export function Dashboard() {
  const { data, loading, error } = useFetch('/reports/dashboard', []);
  if (loading) return <LoadingState label="Cargando dashboard..." />;
  if (error) return <p className="text-red-300">{error}</p>;

  const stats = [
    ['Total vendido hoy', money(data.totalSoldToday), CreditCard],
    ['Ventas de hoy', data.salesCountToday, ShoppingCart],
    ['Alertas activas', data.activeAlertCount, AlertTriangle],
    ['Productos agotados', data.outOfStock?.length || 0, PackageX]
  ];

  return (
    <>
      <PageHeader title="Dashboard" eyebrow="Centro de mando" />
      <div className="grid gap-4 md:grid-cols-4">
        {stats.map(([label, value, Icon], index) => <StatCard key={label} label={label} value={value} icon={Icon} tone={index === 2 ? 'violet' : index === 3 ? 'danger' : 'primary'} />)}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><ReceiptText size={18} className="text-primary" />Últimas ventas</h2>
          <Table columns={[
            { key: 'createdAt', label: 'Fecha', render: (row) => date(row.createdAt) },
            { key: 'user', label: 'Usuario', render: (row) => row.user?.name },
            { key: 'total', label: 'Total', render: (row) => money(row.total) }
          ]} rows={data.latestSales} />
        </Card>
        <Card>
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><Gauge size={18} className="text-primary" />Accesos rápidos</h2>
          <div className="grid gap-2">
            <Link to="/ventas/nueva"><Button className="w-full"><Zap size={16} /> Nueva venta</Button></Link>
            <Link to="/productos"><Button variant="secondary" className="w-full"><Boxes size={16} /> Productos</Button></Link>
            <Link to="/alertas"><Button variant="secondary" className="w-full"><AlertTriangle size={16} /> Alertas</Button></Link>
          </div>
        </Card>
      </div>
    </>
  );
}

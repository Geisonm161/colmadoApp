import { AlertTriangle, CheckCircle2, PackageSearch } from 'lucide-react';
import { Badge, Button, PageHeader, Table } from '../components/ui.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../services/api.js';
import { date } from '../utils/format.js';

export function Alerts() {
  const { data, setData, loading } = useFetch('/alerts', []);
  async function resolve(id) {
    await api(`/alerts/${id}/resolve`, { method: 'PATCH' });
    setData(data.filter((alert) => alert.id !== id));
  }
  return (
    <>
      <PageHeader title="Alertas" eyebrow="Monitoreo automático" />
      <Table loading={loading} rows={data} columns={[
        { key: 'type', label: 'Tipo', render: (row) => <Badge variant={row.type === 'OUT_OF_STOCK' ? 'danger' : 'violet'}><AlertTriangle size={12} />{row.type}</Badge> },
        { key: 'product', label: 'Producto', render: (row) => <span className="flex items-center gap-2"><PackageSearch size={15} className="text-primary" />{row.product?.name}</span> },
        { key: 'message', label: 'Mensaje' },
        { key: 'createdAt', label: 'Fecha', render: (row) => date(row.createdAt) },
        { key: 'actions', label: '', render: (row) => <Button variant="secondary" size="sm" onClick={() => resolve(row.id)}><CheckCircle2 size={14} /> Resolver</Button> }
      ]} />
    </>
  );
}

import { useEffect, useState } from 'react';
import { PackagePlus, Truck } from 'lucide-react';
import { Button, Card, PageHeader, Table } from '../components/ui.jsx';
import { api } from '../services/api.js';
import { date, money } from '../utils/format.js';

export function InventoryEntries() {
  const [products, setProducts] = useState([]);
  const [providers, setProviders] = useState([]);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ productId: '', providerId: '', quantity: 1, costPrice: '', expirationDate: '' });

  async function load() {
    setLoading(true);
    try {
      const [p, pr, e] = await Promise.all([api('/products'), api('/providers'), api('/inventory/entries')]);
      setProducts(p); setProviders(pr); setEntries(e);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  async function submit(event) {
    event.preventDefault();
    await api('/inventory/entries', { method: 'POST', body: form });
    setForm({ productId: '', providerId: '', quantity: 1, costPrice: '', expirationDate: '' });
    load();
  }

  return (
    <>
      <PageHeader title="Entradas de mercancía" eyebrow="Reposición de stock" />
      <Card className="mb-4">
        <form onSubmit={submit} className="grid gap-3 md:grid-cols-5">
          <select value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}><option value="">Producto</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          <select value={form.providerId} onChange={(e) => setForm({ ...form, providerId: e.target.value })}><option value="">Proveedor</option>{providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          <input type="number" placeholder="Cantidad" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
          <input type="number" placeholder="Costo" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} />
          <Button><Truck size={16} /> Registrar</Button>
        </form>
      </Card>
      <Table loading={loading} rows={entries} columns={[
        { key: 'entryDate', label: 'Fecha', render: (row) => date(row.entryDate) },
        { key: 'product', label: 'Producto', render: (row) => <span className="flex items-center gap-2"><PackagePlus size={15} className="text-primary" />{row.product?.name}</span> },
        { key: 'provider', label: 'Proveedor', render: (row) => row.provider?.name || '-' },
        { key: 'quantity', label: 'Cantidad' },
        { key: 'costPrice', label: 'Costo', render: (row) => money(row.costPrice) }
      ]} />
    </>
  );
}

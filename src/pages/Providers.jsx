import { useState } from 'react';
import { Building2, MapPin, Phone, Plus, Send } from 'lucide-react';
import { Button, Card, PageHeader, Table } from '../components/ui.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../services/api.js';

const empty = { name: '', phone: '', address: '', email: '', notes: '' };

export function Providers() {
  const { data, setData, loading } = useFetch('/providers', []);
  const [form, setForm] = useState(empty);

  async function submit(event) {
    event.preventDefault();
    const provider = await api('/providers', { method: 'POST', body: form });
    setData([provider, ...(data || [])]);
    setForm(empty);
  }

  return (
    <>
      <PageHeader title="Proveedores" eyebrow="Red de suministro" />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <form onSubmit={submit} className="grid gap-3">
            {Object.keys(empty).map((key) => <input key={key} placeholder={labels[key]} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />)}
            <Button><Plus size={16} /> Crear proveedor</Button>
          </form>
        </Card>
        <div className="lg:col-span-2">
          <Table loading={loading} rows={data} columns={[
            { key: 'name', label: 'Nombre', render: (row) => <span className="flex items-center gap-2"><Building2 size={16} className="text-primary" />{row.name}</span> },
            { key: 'phone', label: 'Teléfono', render: (row) => <span className="flex items-center gap-2"><Phone size={15} />{row.phone}</span> },
            { key: 'address', label: 'Dirección', render: (row) => <span className="flex items-center gap-2"><MapPin size={15} />{row.address}</span> },
            { key: 'email', label: 'Correo', render: (row) => row.email ? <span className="flex items-center gap-2"><Send size={15} />{row.email}</span> : '-' }
          ]} />
        </div>
      </div>
    </>
  );
}

const labels = { name: 'Nombre', phone: 'Teléfono', address: 'Dirección', email: 'Correo', notes: 'Notas' };

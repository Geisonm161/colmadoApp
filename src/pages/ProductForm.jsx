import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Barcode, CalendarClock, PackageCheck, Save } from 'lucide-react';
import { Button, Card, PageHeader, Status } from '../components/ui.jsx';
import { api } from '../services/api.js';

const empty = { code: '', name: '', category: '', purchasePrice: '', salePrice: '', stock: 0, minStock: 1, expirationDate: '', providerId: '' };

export function ProductForm() {
  const [form, setForm] = useState(empty);
  const [providers, setProviders] = useState([]);
  const [message, setMessage] = useState('');
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    api('/providers').then(setProviders).catch(() => setProviders([]));
    if (id) api(`/products/${id}`).then((product) => setForm({ ...product, expirationDate: product.expirationDate?.slice(0, 10) || '', providerId: product.providerId || '' }));
  }, [id]);

  async function submit(event) {
    event.preventDefault();
    try {
      await api(id ? `/products/${id}` : '/products', { method: id ? 'PUT' : 'POST', body: form });
      navigate('/productos');
    } catch (err) {
      setMessage(err.message);
    }
  }

  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  return (
    <>
      <PageHeader title={id ? 'Editar producto' : 'Nuevo producto'} eyebrow="Ficha de inventario" />
      <Card>
        <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
          {message && <div className="md:col-span-2"><Status type="error">{message}</Status></div>}
          {['code', 'name', 'category', 'purchasePrice', 'salePrice', 'stock', 'minStock'].map((key) => (
            <label key={key} className="grid gap-1 text-sm font-medium">
              <span className="flex items-center gap-2">{key === 'code' ? <Barcode size={15} className="text-primary" /> : <PackageCheck size={15} className="text-primary" />}{labels[key]}</span>
              <input value={form[key] ?? ''} onChange={set(key)} type={['purchasePrice', 'salePrice', 'stock', 'minStock'].includes(key) ? 'number' : 'text'} />
            </label>
          ))}
          <label className="grid gap-1 text-sm font-medium"><span className="flex items-center gap-2"><CalendarClock size={15} className="text-primary" />Fecha de vencimiento</span><input type="date" value={form.expirationDate} onChange={set('expirationDate')} /></label>
          <label className="grid gap-1 text-sm font-medium">Proveedor<select value={form.providerId} onChange={set('providerId')}><option value="">Sin proveedor</option>{providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <div className="md:col-span-2"><Button><Save size={16} /> Guardar producto</Button></div>
        </form>
      </Card>
    </>
  );
}

const labels = { code: 'Código', name: 'Nombre', category: 'Categoría', purchasePrice: 'Precio de compra', salePrice: 'Precio de venta', stock: 'Stock', minStock: 'Stock mínimo' };

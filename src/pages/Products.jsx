import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Boxes, CalendarClock, Edit3, Filter, Package, PackageCheck, PackagePlus, PackageX, Percent, PowerOff, Search, Tags, Truck } from 'lucide-react';
import { Badge, Button, Card, PageHeader, StatCard, Table } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../services/api.js';
import { date, money } from '../utils/format.js';

export function Products() {
  const { isAdmin } = useAuth();
  const { data, setData, loading, error } = useFetch('/products', []);
  const products = data || [];
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');

  const categories = useMemo(() => [...new Set(products.map((product) => product.category).filter(Boolean))].sort(), [products]);

  const metrics = useMemo(() => {
    const inventoryValue = products.reduce((sum, product) => sum + Number(product.purchasePrice || 0) * product.stock, 0);
    const lowStock = products.filter((product) => product.stock > 0 && product.stock <= product.minStock).length;
    const outOfStock = products.filter((product) => product.stock <= 0).length;
    const expiringSoon = products.filter((product) => {
      if (!product.expirationDate) return false;
      const diff = (new Date(product.expirationDate) - new Date()) / 86400000;
      return diff >= 0 && diff <= 7;
    }).length;
    return { inventoryValue, lowStock, outOfStock, expiringSoon };
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((product) => {
      const query = `${product.name} ${product.code} ${product.category} ${product.provider?.name || ''}`.toLowerCase();
      const matchesSearch = query.includes(search.toLowerCase());
      const matchesCategory = category === 'all' || product.category === category;
      const matchesStatus = status === 'all'
        || (status === 'low' && product.stock > 0 && product.stock <= product.minStock)
        || (status === 'out' && product.stock <= 0)
        || (status === 'expiring' && product.expirationDate && ((new Date(product.expirationDate) - new Date()) / 86400000) <= 7);
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, category, status]);

  async function remove(id) {
    await api(`/products/${id}`, { method: 'DELETE' });
    setData(products.filter((product) => product.id !== id));
  }

  return (
    <>
      <PageHeader title="Productos" eyebrow="Inventario activo" action={isAdmin && <Link to="/productos/nuevo"><Button><PackagePlus size={16} /> Nuevo producto</Button></Link>} />
      {error && <p className="text-red-300">{error}</p>}

      <div className="mb-4 grid gap-4 md:grid-cols-4">
        <StatCard label="Productos activos" value={products.length} icon={Boxes} />
        <StatCard label="Valor inventario" value={money(metrics.inventoryValue)} icon={PackageCheck} tone="violet" />
        <StatCard label="Stock bajo" value={metrics.lowStock} icon={AlertTriangle} tone="danger" />
        <StatCard label="Agotados / vencen" value={`${metrics.outOfStock} / ${metrics.expiringSoon}`} icon={PackageX} tone="danger" />
      </div>

      <Card className="mb-4">
        <div className="grid gap-3 lg:grid-cols-[1fr_220px_220px]">
          <label className="grid gap-2">
            <span className="flex items-center gap-2 text-sm font-medium"><Search size={15} className="text-primary" />Buscar producto, código, categoría o proveedor</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Ej. arroz, ARROZ-001, Distribuidora" />
          </label>
          <label className="grid gap-2">
            <span className="flex items-center gap-2 text-sm font-medium"><Tags size={15} className="text-primary" />Categoría</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="all">Todas</option>
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="grid gap-2">
            <span className="flex items-center gap-2 text-sm font-medium"><Filter size={15} className="text-primary" />Estado</span>
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="all">Todos</option>
              <option value="low">Stock bajo</option>
              <option value="out">Agotados</option>
              <option value="expiring">Próximos a vencer</option>
            </select>
          </label>
        </div>
      </Card>

      <div className="mb-4 grid gap-4 xl:grid-cols-3">
        {filtered.slice(0, 6).map((product) => <ProductCard key={product.id} product={product} />)}
      </div>

      <Table loading={loading} rows={filtered} columns={[
        { key: 'code', label: 'Código', render: (row) => <Badge>{row.code}</Badge> },
        { key: 'name', label: 'Producto', render: (row) => <span className="flex items-center gap-2"><Package size={16} className="text-primary" />{row.name}</span> },
        { key: 'category', label: 'Categoría', render: (row) => <Badge variant="violet">{row.category}</Badge> },
        { key: 'provider', label: 'Proveedor', render: (row) => row.provider?.name ? <span className="flex items-center gap-2"><Truck size={15} />{row.provider.name}</span> : '-' },
        { key: 'prices', label: 'Compra / Venta', render: (row) => <span>{money(row.purchasePrice)} / <b className="text-primary">{money(row.salePrice)}</b></span> },
        { key: 'margin', label: 'Margen', render: (row) => <Margin product={row} /> },
        { key: 'stock', label: 'Stock', render: (row) => <StockPill product={row} /> },
        { key: 'expirationDate', label: 'Vence', render: (row) => <Expiry product={row} /> },
        { key: 'actions', label: '', render: (row) => isAdmin && <div className="flex gap-2"><Link to={`/productos/${row.id}/editar`}><Button variant="secondary" size="sm"><Edit3 size={14} /> Editar</Button></Link><Button variant="danger" size="sm" onClick={() => remove(row.id)}><PowerOff size={14} /> Desactivar</Button></div> }
      ]} />
    </>
  );
}

function ProductCard({ product }) {
  return (
    <Card className="animate-in fade-in slide-in-from-bottom-2">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Badge>{product.code}</Badge>
          <h3 className="mt-3 font-semibold">{product.name}</h3>
          <p className="text-sm text-muted-foreground">{product.category} · {product.provider?.name || 'Sin proveedor'}</p>
        </div>
        <PackageCheck className="text-primary" size={22} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
        <MiniMetric label="Venta" value={money(product.salePrice)} />
        <MiniMetric label="Stock" value={product.stock} />
        <MiniMetric label="Mínimo" value={product.minStock} />
      </div>
      <div className="mt-3">
        <StockBar product={product} />
      </div>
    </Card>
  );
}

function MiniMetric({ label, value }) {
  return <div className="rounded-md border border-border/70 bg-secondary/50 p-2"><p className="text-xs text-muted-foreground">{label}</p><p className="font-semibold">{value}</p></div>;
}

function StockBar({ product }) {
  const percentage = Math.min(100, Math.max(4, (product.stock / Math.max(product.minStock * 3, 1)) * 100));
  const danger = product.stock <= product.minStock;
  return <div className="h-2 overflow-hidden rounded-full bg-secondary"><div className={`h-full rounded-full ${danger ? 'bg-red-400' : 'bg-primary'}`} style={{ width: `${percentage}%` }} /></div>;
}

function StockPill({ product }) {
  if (product.stock <= 0) return <Badge variant="danger"><PackageX size={12} />Agotado</Badge>;
  if (product.stock <= product.minStock) return <Badge variant="danger"><AlertTriangle size={12} />{product.stock} bajo</Badge>;
  return <Badge><PackageCheck size={12} />{product.stock} disponible</Badge>;
}

function Margin({ product }) {
  const purchase = Number(product.purchasePrice || 0);
  const sale = Number(product.salePrice || 0);
  const margin = sale ? ((sale - purchase) / sale) * 100 : 0;
  return <span className="flex items-center gap-2"><Percent size={14} className="text-primary" />{margin.toFixed(1)}%</span>;
}

function Expiry({ product }) {
  if (!product.expirationDate) return '-';
  const diff = Math.ceil((new Date(product.expirationDate) - new Date()) / 86400000);
  const danger = diff <= 7;
  return <span className={`flex items-center gap-2 ${danger ? 'text-red-300' : ''}`}><CalendarClock size={14} />{date(product.expirationDate)}</span>;
}

import { useEffect, useMemo, useState } from 'react';
import { Banknote, CreditCard, PackagePlus, ReceiptText, Search, ShoppingCart, WalletCards } from 'lucide-react';
import { Badge, Button, Card, LoadingState, PageHeader, Status, Table } from '../components/ui.jsx';
import { api } from '../services/api.js';
import { money } from '../utils/format.js';
import { printSaleInvoice } from '../utils/invoice.js';

export function NewSale() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [query, setQuery] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [paidAmount, setPaidAmount] = useState('');
  const [message, setMessage] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => { api('/products').then(setProducts).finally(() => setLoadingProducts(false)); }, []);
  const total = useMemo(() => cart.reduce((sum, item) => sum + Number(item.salePrice) * item.quantity, 0), [cart]);
  const filtered = products.filter((p) => `${p.name} ${p.code}`.toLowerCase().includes(query.toLowerCase())).slice(0, 8);

  function add(product) {
    setCart((items) => {
      const found = items.find((item) => item.id === product.id);
      if (found) return items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...items, { ...product, quantity: 1 }];
    });
  }

  async function confirm() {
    setMessage('');
    setProcessing(true);
    try {
      const sale = await api('/sales', { method: 'POST', body: { paymentMethod, paidAmount, items: cart.map((item) => ({ productId: item.id, quantity: item.quantity })) } });
      setCart([]);
      setPaidAmount('');
      setMessage('Venta registrada correctamente. Factura generada.');
      printSaleInvoice(sale);
      api('/products').then(setProducts).catch(() => {});
    } catch (err) {
      setMessage(err.message);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <>
      <PageHeader title="Punto de venta" eyebrow="Terminal de ventas" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <label className="grid gap-2">
            <span className="flex items-center gap-2 text-sm font-medium"><Search size={16} className="text-primary" />Buscar por nombre o código</span>
            <input placeholder="Ej. arroz, leche, ARROZ-001" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <div className="mt-3 grid gap-2">
            {loadingProducts ? <LoadingState compact label="Cargando productos..." /> : filtered.map((product) => (
              <button key={product.id} onClick={() => add(product)} className="group flex items-center justify-between rounded-md border border-border/70 bg-card/70 px-3 py-3 text-left transition hover:border-primary/40 hover:bg-primary/10">
                <span className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-md border border-border/70 bg-secondary/70 text-primary"><PackagePlus size={17} /></span>
                  <span>{product.name}<small className="block text-muted-foreground">{product.code} · Stock {product.stock}</small></span>
                </span>
                <b className="text-primary">{money(product.salePrice)}</b>
              </button>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><ShoppingCart size={18} className="text-primary" />Carrito</h2>
          {message && <div className="mb-3"><Status type={message.includes('correctamente') ? 'info' : 'error'}>{message}</Status></div>}
          <Table rows={cart} columns={[
            { key: 'name', label: 'Producto' },
            { key: 'quantity', label: 'Cant.', render: (row) => <input className="w-20" type="number" min="1" value={row.quantity} onChange={(e) => setCart(cart.map((item) => item.id === row.id ? { ...item, quantity: Number(e.target.value) } : item))} /> },
            { key: 'subtotal', label: 'Subtotal', render: (row) => money(Number(row.salePrice) * row.quantity) }
          ]} />
          <div className="mt-4 grid gap-3">
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              {[['CASH', 'Efectivo', Banknote], ['CARD', 'Tarjeta', CreditCard], ['TRANSFER', 'Transferencia', WalletCards], ['OTHER', 'Otro', ReceiptText]].map(([value, label, Icon]) => (
                <button key={value} type="button" onClick={() => setPaymentMethod(value)} className={`flex items-center justify-center gap-2 rounded-md border px-2 py-2 text-xs transition ${paymentMethod === value ? 'border-primary/50 bg-primary/15 text-primary shadow-md shadow-primary/10' : 'border-border/70 bg-card/70 text-muted-foreground hover:text-foreground'}`}>
                  <Icon size={15} /> {label}
                </button>
              ))}
            </div>
            <input type="number" placeholder="Monto recibido" value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} />
            <div className="rounded-lg border border-border/70 bg-secondary/60 p-3">
              <div className="flex items-center justify-between text-lg font-semibold"><span>Total</span><span className="text-primary">{money(total)}</span></div>
              <div className="mt-1 flex items-center justify-between text-sm text-muted-foreground"><span>Cambio</span><span>{money(Math.max(Number(paidAmount || 0) - total, 0))}</span></div>
            </div>
            <Button disabled={!cart.length || processing} loading={processing} onClick={confirm}><Badge>Confirmar</Badge> Procesar venta</Button>
          </div>
        </Card>
      </div>
    </>
  );
}

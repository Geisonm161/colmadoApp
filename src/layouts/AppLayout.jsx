import { AlertTriangle, BarChart3, Boxes, CircuitBoard, ClipboardList, Home, LogOut, PackagePlus, Receipt, Shield, ShoppingCart, Sparkles, Users, Zap } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { Badge, Button } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { ThemeToggle } from '../context/ThemeContext.jsx';

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: Home, exact: true },
  { to: '/ventas/nueva', label: 'Punto de venta', icon: ShoppingCart, exact: true },
  { to: '/ventas', label: 'Ventas', icon: Receipt, exact: true },
  { to: '/productos', label: 'Productos', icon: Boxes },
  { to: '/proveedores', label: 'Proveedores', icon: ClipboardList, admin: true },
  { to: '/entradas', label: 'Entradas', icon: PackagePlus, admin: true },
  { to: '/alertas', label: 'Alertas', icon: AlertTriangle },
  { to: '/reportes', label: 'Reportes', icon: BarChart3, admin: true },
  { to: '/usuarios', label: 'Usuarios', icon: Users, admin: true },
  { to: '/cierre-caja', label: 'Cierre caja', icon: Receipt, admin: true }
];

export function AppLayout() {
  const { user, logout, isAdmin } = useAuth();
  const links = nav.filter((item) => !item.admin || isAdmin);

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground lg:flex">
      <div className="pointer-events-none fixed inset-0 opacity-60">
        <div className="absolute left-0 top-24 h-px w-full overflow-hidden bg-white/5">
          <div className="h-full w-1/2 animate-scan bg-gradient-to-r from-transparent via-primary to-transparent" />
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-44 bg-gradient-to-t from-primary/10 to-transparent" />
      </div>

      <aside className="relative z-20 border-r border-border/70 bg-card/70 backdrop-blur-2xl lg:fixed lg:inset-y-0 lg:w-72">
        <div className="flex h-20 items-center justify-between border-b border-border/70 px-4">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-lg border border-primary/35 bg-primary/10 text-primary shadow-glow">
              <CircuitBoard size={23} />
            </div>
            <div>
              <p className="text-lg font-bold text-foreground">ColmadoApp</p>
              <p className="flex items-center gap-1 text-xs text-muted-foreground"><Zap size={12} className="text-primary" /> Control inteligente</p>
            </div>
          </div>
        </div>
        <div className="border-b border-border/70 p-4">
          <div className="rounded-lg border border-border/70 bg-secondary/50 p-3">
            <div className="flex items-center justify-between">
              <Badge variant={isAdmin ? 'violet' : 'default'}>{user?.role === 'ADMIN' ? 'Administrador' : 'Empleado'}</Badge>
              <Shield size={18} className="text-primary" />
            </div>
            <p className="mt-3 truncate text-sm font-medium">{user?.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          </div>
        </div>
        <nav className="grid gap-1 p-3">
          {links.map(({ to, label, icon: Icon, exact }) => (
            <NavLink end={exact} key={to} to={to} className={({ isActive }) => `group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition ${isActive ? 'border border-primary/30 bg-primary/10 text-primary shadow-glow' : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground'}`}>
              {({ isActive }) => (
                <>
                  <span className={`grid h-8 w-8 place-items-center rounded-md border transition ${isActive ? 'border-primary/40 bg-primary/15 text-primary' : 'border-border/70 bg-secondary/50 text-muted-foreground group-hover:text-primary'}`}>
                    <Icon size={17} />
                  </span>
                  <span className="flex-1">{label}</span>
                  {isActive && <Sparkles size={14} className="animate-pulse" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="relative z-10 lg:ml-72 lg:flex-1">
        <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-border/70 bg-background/72 px-4 backdrop-blur-xl lg:px-6">
          <div>
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><span className="h-2 w-2 animate-pulse rounded-full bg-primary shadow-glow" /> Sistema en línea</p>
            <p className="font-medium text-foreground">{user?.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="secondary" onClick={logout}>
              <LogOut size={16} /> Salir
            </Button>
          </div>
        </header>
        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

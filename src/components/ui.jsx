import { cva } from 'class-variance-authority';
import { Activity, ChevronRight, Database, Loader2, Store, Tag } from 'lucide-react';
import { cn } from '../utils/cn.js';

export function PageHeader({ title, action, eyebrow = 'Panel operativo' }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-primary">
          <Tag size={14} />
          {eyebrow}
        </div>
        <h1 className="text-2xl font-semibold text-foreground md:text-3xl">{title}</h1>
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = '' }) {
  return (
    <section className={cn('group relative overflow-hidden rounded-lg border border-border/70 bg-card/90 p-4 text-card-foreground shadow-xl shadow-slate-900/10 backdrop-blur-xl transition duration-300 hover:border-primary/35', className)}>
      <div className="relative">{children}</div>
    </section>
  );
}

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium ring-offset-background transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground shadow-md shadow-primary/15 hover:bg-primary/90',
        secondary: 'border border-border/70 bg-secondary/70 text-foreground hover:border-primary/50 hover:bg-primary/10',
        danger: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        ghost: 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
      },
      size: {
        default: 'h-10',
        sm: 'h-8 px-2.5 text-xs',
        icon: 'h-10 w-10 p-0'
      }
    },
    defaultVariants: { variant: 'primary', size: 'default' }
  }
);

export function Button({ children, variant, size, className = '', loading = false, ...props }) {
  return (
    <button className={cn(buttonVariants({ variant, size }), className)} {...props}>
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

export function LoadingSpinner({ size = 'default', className = '' }) {
  const sizes = {
    sm: 'h-5 w-5 border-2',
    default: 'h-9 w-9 border-[3px]',
    lg: 'h-12 w-12 border-4'
  };

  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-block animate-spin rounded-full border-primary border-t-transparent',
        sizes[size] || sizes.default,
        className
      )}
    />
  );
}

export function LoadingState({ label = 'Cargando datos...', compact = false, className = '' }) {
  return (
    <div className={cn('grid place-items-center text-center text-muted-foreground', compact ? 'py-6' : 'min-h-[240px] py-10', className)} role="status" aria-live="polite">
      <div className="grid justify-items-center gap-3">
        <div className="relative grid h-14 w-14 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary shadow-md shadow-primary/10">
          <LoadingSpinner size="sm" />
          <Store size={17} className="absolute" />
        </div>
        <p className="text-sm font-medium text-foreground">{label}</p>
      </div>
    </div>
  );
}

export function Status({ children, type = 'info' }) {
  const color = type === 'error' ? 'border-red-500/40 bg-red-500/10 text-red-200' : 'border-primary/40 bg-primary/10 text-primary';
  return <div className={cn('flex items-center gap-2 rounded-md border px-3 py-2 text-sm backdrop-blur', color)}><Activity size={16} />{children}</div>;
}

export function Badge({ children, variant = 'default', className = '' }) {
  const styles = variant === 'danger'
    ? 'border-red-500/30 bg-red-500/10 text-red-200'
    : variant === 'violet'
      ? 'border-violet/30 bg-violet/10 text-violet'
      : 'border-primary/30 bg-primary/10 text-primary';
  return <span className={cn('inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium', styles, className)}><Tag size={12} />{children}</span>;
}

export function StatCard({ label, value, icon: Icon = Database, tone = 'primary' }) {
  const toneClass = tone === 'violet' ? 'text-violet shadow-violet' : tone === 'danger' ? 'text-red-300 shadow-red-500/20' : 'text-primary shadow-primary/15';
  return (
    <Card className="animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">{value}</p>
        </div>
        <div className={cn('rounded-md border border-border/70 bg-secondary/60 p-2', toneClass)}>
          <Icon size={20} />
        </div>
      </div>
    </Card>
  );
}

export function Table({ columns, rows, empty = 'Sin registros', loading = false, loadingLabel = 'Cargando datos...' }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border/70 bg-card/55 backdrop-blur">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-border/70 bg-secondary/70 text-xs uppercase text-muted-foreground">
          <tr>{columns.map((column) => <th className="px-4 py-3" key={column.key}>{column.label}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {loading ? (
            <tr><td className="px-4 py-4" colSpan={columns.length}><LoadingState compact label={loadingLabel} /></td></tr>
          ) : rows?.length ? rows.map((row, index) => (
            <tr className="transition hover:bg-primary/5" key={row.id || index}>{columns.map((column) => <td className="px-4 py-3 text-foreground" key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>)}</tr>
          )) : (
            <tr><td className="px-4 py-8 text-center text-muted-foreground" colSpan={columns.length}>{empty}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function CommandLink({ children, icon: Icon = ChevronRight, className = '', ...props }) {
  return (
    <a className={cn('flex items-center justify-between rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground transition hover:border-primary/40 hover:bg-primary/10', className)} {...props}>
      <span>{children}</span>
      <Icon size={16} className="text-primary" />
    </a>
  );
}

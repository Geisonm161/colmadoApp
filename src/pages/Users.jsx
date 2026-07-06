import { useState } from 'react';
import { Shield, UserPlus, UsersRound } from 'lucide-react';
import { Badge, Button, Card, PageHeader, Table } from '../components/ui.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../services/api.js';

const empty = { name: '', email: '', password: '', role: 'EMPLOYEE' };

export function Users() {
  const { data, setData, loading } = useFetch('/users', []);
  const [form, setForm] = useState(empty);

  async function submit(event) {
    event.preventDefault();
    const user = await api('/users', { method: 'POST', body: form });
    setData([user, ...(data || [])]);
    setForm(empty);
  }

  async function toggle(user) {
    const updated = await api(`/users/${user.id}/status`, { method: 'PATCH', body: { isActive: !user.isActive } });
    setData(data.map((item) => item.id === user.id ? updated : item));
  }

  return (
    <>
      <PageHeader title="Usuarios" eyebrow="Control de acceso" />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <form onSubmit={submit} className="grid gap-3">
            <input placeholder="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input placeholder="Correo" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input type="password" placeholder="Contraseña" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="EMPLOYEE">Empleado</option><option value="ADMIN">Administrador</option></select>
            <Button><UserPlus size={16} /> Crear usuario</Button>
          </form>
        </Card>
        <div className="lg:col-span-2">
          <Table loading={loading} rows={data} columns={[
            { key: 'name', label: 'Nombre', render: (row) => <span className="flex items-center gap-2"><UsersRound size={15} className="text-primary" />{row.name}</span> },
            { key: 'email', label: 'Correo' },
            { key: 'role', label: 'Rol', render: (row) => <Badge variant={row.role === 'ADMIN' ? 'violet' : 'default'}><Shield size={12} />{row.role}</Badge> },
            { key: 'isActive', label: 'Estado', render: (row) => row.isActive ? 'Activo' : 'Inactivo' },
            { key: 'actions', label: '', render: (row) => <Button variant="secondary" size="sm" onClick={() => toggle(row)}>{row.isActive ? 'Desactivar' : 'Activar'}</Button> }
          ]} />
        </div>
      </div>
    </>
  );
}

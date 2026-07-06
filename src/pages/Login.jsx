import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LockKeyhole, Mail, ShieldCheck, Store } from 'lucide-react';
import { Button, Card, Status } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function Login() {
  const [email, setEmail] = useState('admin@colmadoapp.com');
  const [password, setPassword] = useState('Admin12345');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-background p-4">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-accent to-primary" />
      <Card className="w-full max-w-md animate-in fade-in zoom-in-95 duration-500">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-lg border border-primary/35 bg-primary/10 text-primary shadow-md shadow-primary/10">
            <Store size={25} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">ColmadoApp</h1>
            <p className="flex items-center gap-1 text-sm text-muted-foreground"><Store size={14} className="text-primary" /> Control para colmados</p>
          </div>
        </div>
        <form onSubmit={submit} className="grid gap-4">
          {error && <Status type="error">{error}</Status>}
          <label className="grid gap-1 text-sm font-medium text-foreground">
            <span className="flex items-center gap-2"><Mail size={15} className="text-primary" />Correo</span>
            <input value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="grid gap-1 text-sm font-medium text-foreground">
            <span className="flex items-center gap-2"><LockKeyhole size={15} className="text-primary" />Contraseña</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <Button><ShieldCheck size={17} /> Iniciar sesión</Button>
        </form>
      </Card>
    </div>
  );
}

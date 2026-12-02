import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { authApi } from '../services/api';
import { isAuthenticated, saveSession } from '../services/auth';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

const Login = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const from = location.state?.from?.pathname || '/';
    if (isAuthenticated()) return <Navigate to={from} replace />;

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setLoading(true);
        try {
            const { data } = await authApi.login(email.trim(), password);
            saveSession(data);
            navigate(from, { replace: true });
        } catch (err) {
            if (err.response) {
                // El back responde con error ante credenciales inválidas
                setError('Email o contraseña incorrectos');
            } else if (err.request) {
                setError('No se puede conectar con el servidor');
            } else {
                // Error propio, p. ej. la cuenta no es ADMIN
                setError(err.message || 'No se ha podido iniciar sesión');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6">
            <Card className="w-full max-w-sm">
                <div className="mb-6 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <Lock size={18} className="text-white" />
                    </div>
                    <div>
                        <h1 className="m-0 text-lg font-bold leading-tight text-white">MotoGear admin</h1>
                        <p className="m-0 mt-0.5 text-xs text-zinc-500">Accede con tu cuenta de administrador</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <label className="flex flex-col gap-1 text-sm text-zinc-400">
                        Email
                        <input
                            type="email"
                            className="input"
                            autoComplete="username"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </label>
                    <label className="flex flex-col gap-1 text-sm text-zinc-400">
                        Contraseña
                        <input
                            type="password"
                            className="input"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </label>

                    {error && <p className="text-sm text-red-400" role="alert">{error}</p>}

                    <Button type="submit" disabled={loading}>
                        {loading ? 'Entrando…' : 'Entrar'}
                    </Button>
                </form>
            </Card>
        </div>
    );
};

export default Login;

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Error al iniciar sesión');
        return;
      }

      // Guardar usuario en localStorage
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Redirigir según rol
      if (data.user.role === 'admin') {
        router.push('/admin');
      } else if (data.user.role === 'receptionist') {
        router.push('/receptionist');
      } else if (data.user.role === 'technician') {
        router.push('/technician');
      } else if (data.user.role === 'doctor') {
        router.push('/doctor');
      } else if (data.user.role === 'patient') {
        router.push('/patient');
      }
    } catch (err) {
      setError('Error al conectar con el servidor');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">⚕️</span>
            </div>
          </div>
          <CardTitle className="text-2xl">Lab Clinical System</CardTitle>
          <p className="text-sm text-gray-600">Sistema de Gestión de Laboratorio</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input
                type="email"
                placeholder="usuario@lab.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Contraseña</label>
              <Input
                type="password"
                placeholder="contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700"
              disabled={isLoading}
            >
              {isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </Button>

            <div className="bg-blue-50 p-4 rounded-lg space-y-2 text-sm">
              <p className="font-semibold text-gray-700">Credenciales de prueba:</p>
              <div className="space-y-1 text-gray-600 text-xs">
                <p>Admin: admin@lab.com / demo123</p>
                <p>Recepcionista: recepcion@lab.com / demo123</p>
                <p>Técnico: tecnico@lab.com / demo123</p>
                <p>Doctor: doctor@lab.com / demo123</p>
                <p>Paciente: paciente@lab.com / demo123</p>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

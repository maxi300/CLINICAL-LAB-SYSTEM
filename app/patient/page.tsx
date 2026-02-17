'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, BarChart3 } from 'lucide-react';

export default function PatientDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    orders: 0,
    results: 0
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/');
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'patient') {
      router.push('/');
      return;
    }

    setUser(parsedUser);
    fetchStats();
  }, [router]);

  const fetchStats = async () => {
    try {
      const [ordersRes, resultsRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/results')
      ]);

      const ordersData = await ordersRes.json();
      const resultsData = await resultsRes.json();

      setStats({
        orders: ordersData.orders?.length || 0,
        results: resultsData.results?.length || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  if (!user) return null;

  return (
    <div className="flex">
      <Sidebar role="patient" />
      <div className="flex-1 ml-64 bg-gray-50 min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Mi Portal de Salud</h1>
            <p className="text-gray-600 mt-2">Bienvenido, {user.fullName}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Mis Órdenes</CardTitle>
                <FileText className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.orders}</div>
                <p className="text-xs text-muted-foreground mt-1">Solicitudes de análisis</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Mis Resultados</CardTitle>
                <BarChart3 className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.results}</div>
                <p className="text-xs text-muted-foreground mt-1">Análisis completados</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Mi Información</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Nombre Completo</p>
                    <p className="font-semibold">{user.fullName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-semibold">{user.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Teléfono</p>
                    <p className="font-semibold">{user.phone || 'No registrado'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Registro</p>
                    <p className="font-semibold">
                      {new Date(user.createdAt).toLocaleDateString('es-ES')}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Acciones</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button
                  onClick={() => router.push('/patient/orders')}
                  className="justify-start h-auto flex-col items-start p-4"
                >
                  <FileText className="w-5 h-5 mb-2" />
                  <span>Ver Mis Órdenes</span>
                  <span className="text-xs text-gray-400">Historial de solicitudes</span>
                </Button>
                <Button
                  onClick={() => router.push('/patient/results')}
                  className="justify-start h-auto flex-col items-start p-4 bg-green-600 hover:bg-green-700"
                >
                  <BarChart3 className="w-5 h-5 mb-2" />
                  <span>Mis Resultados</span>
                  <span className="text-xs text-gray-200">Descargar y consultar</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

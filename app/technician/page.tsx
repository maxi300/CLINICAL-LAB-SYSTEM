'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Beaker, FileText, CheckCircle } from 'lucide-react';

export default function TechnicianDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    pendingSamples: 0,
    completedResults: 0,
    orders: 0
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/');
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'technician') {
      router.push('/');
      return;
    }

    setUser(parsedUser);
    fetchStats();
  }, [router]);

  const fetchStats = async () => {
    try {
      const ordersRes = await fetch('/api/orders');
      const resultsRes = await fetch('/api/results');

      const ordersData = await ordersRes.json();
      const resultsData = await resultsRes.json();

      setStats({
        pendingSamples: ordersData.orders?.filter((o: any) => o.status === 'pending').length || 0,
        completedResults: resultsData.results?.filter((r: any) => r.status === 'completed').length || 0,
        orders: ordersData.orders?.length || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  if (!user) return null;

  return (
    <div className="flex">
      <Sidebar role="technician" />
      <div className="flex-1 ml-64 bg-gray-50 min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Panel del Técnico</h1>
            <p className="text-gray-600 mt-2">Bienvenido, {user.fullName}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Muestras Pendientes</CardTitle>
                <Beaker className="w-4 h-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{stats.pendingSamples}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Resultados Completados</CardTitle>
                <CheckCircle className="w-4 h-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.completedResults}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Órdenes Totales</CardTitle>
                <FileText className="w-4 h-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{stats.orders}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Acciones Rápidas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  onClick={() => router.push('/technician/samples')}
                  className="justify-start h-auto flex-col items-start p-4"
                >
                  <Beaker className="w-5 h-5 mb-2" />
                  <span>Gestionar Muestras</span>
                  <span className="text-xs text-gray-400">Procesar muestras</span>
                </Button>
                <Button
                  onClick={() => router.push('/technician/results')}
                  className="justify-start h-auto flex-col items-start p-4 bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="w-5 h-5 mb-2" />
                  <span>Ingresar Resultados</span>
                  <span className="text-xs text-gray-200">Cargar análisis</span>
                </Button>
                <Button
                  onClick={() => router.push('/technician/orders')}
                  className="justify-start h-auto flex-col items-start p-4"
                >
                  <FileText className="w-5 h-5 mb-2" />
                  <span>Ver Órdenes</span>
                  <span className="text-xs text-gray-400">Pendientes y completadas</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

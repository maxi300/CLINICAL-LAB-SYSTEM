'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Users, BarChart3 } from 'lucide-react';

export default function DoctorDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    myOrders: 0,
    myPatients: 0,
    results: 0
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/');
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'doctor') {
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
        myOrders: ordersData.orders?.length || 0,
        myPatients: new Set(ordersData.orders?.map((o: any) => o.patientId) || []).size,
        results: resultsData.results?.length || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  if (!user) return null;

  return (
    <div className="flex">
      <Sidebar role="doctor" />
      <div className="flex-1 ml-64 bg-gray-50 min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Panel del Doctor</h1>
            <p className="text-gray-600 mt-2">Bienvenido, {user.fullName}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Mis Órdenes</CardTitle>
                <FileText className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.myOrders}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Mis Pacientes</CardTitle>
                <Users className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.myPatients}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Resultados</CardTitle>
                <BarChart3 className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.results}</div>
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
                  onClick={() => router.push('/doctor/orders')}
                  className="justify-start h-auto flex-col items-start p-4"
                >
                  <FileText className="w-5 h-5 mb-2" />
                  <span>Mis Órdenes</span>
                  <span className="text-xs text-gray-400">Ver mis solicitudes</span>
                </Button>
                <Button
                  onClick={() => router.push('/doctor/patients')}
                  className="justify-start h-auto flex-col items-start p-4"
                >
                  <Users className="w-5 h-5 mb-2" />
                  <span>Mis Pacientes</span>
                  <span className="text-xs text-gray-400">Ver historial</span>
                </Button>
                <Button
                  onClick={() => router.push('/doctor/results')}
                  className="justify-start h-auto flex-col items-start p-4 bg-green-600 hover:bg-green-700"
                >
                  <BarChart3 className="w-5 h-5 mb-2" />
                  <span>Ver Resultados</span>
                  <span className="text-xs text-gray-200">Análisis completados</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

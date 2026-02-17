'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, FileText, Plus } from 'lucide-react';

export default function ReceptionistDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    patients: 0,
    orders: 0
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/');
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'receptionist') {
      router.push('/');
      return;
    }

    setUser(parsedUser);
    fetchStats();
  }, [router]);

  const fetchStats = async () => {
    try {
      const [patientsRes, ordersRes] = await Promise.all([
        fetch('/api/patients'),
        fetch('/api/orders')
      ]);

      const patientsData = await patientsRes.json();
      const ordersData = await ordersRes.json();

      setStats({
        patients: patientsData.patients?.length || 0,
        orders: ordersData.orders?.length || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  if (!user) return null;

  return (
    <div className="flex">
      <Sidebar role="receptionist" />
      <div className="flex-1 ml-64 bg-gray-50 min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Panel de Recepción</h1>
            <p className="text-gray-600 mt-2">Bienvenido, {user.fullName}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pacientes Registrados</CardTitle>
                <Users className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.patients}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Órdenes Totales</CardTitle>
                <FileText className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.orders}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Acciones Rápidas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button
                  onClick={() => router.push('/receptionist/patients')}
                  className="justify-start h-auto flex-col items-start p-4"
                >
                  <Users className="w-5 h-5 mb-2" />
                  <span>Gestionar Pacientes</span>
                  <span className="text-xs text-gray-400">Ver y agregar pacientes</span>
                </Button>
                <Button
                  onClick={() => router.push('/receptionist/orders/new')}
                  className="justify-start h-auto flex-col items-start p-4 bg-green-600 hover:bg-green-700"
                >
                  <Plus className="w-5 h-5 mb-2" />
                  <span>Nueva Orden</span>
                  <span className="text-xs text-gray-200">Crear solicitud de pruebas</span>
                </Button>
                <Button
                  onClick={() => router.push('/receptionist/orders')}
                  className="justify-start h-auto flex-col items-start p-4"
                >
                  <FileText className="w-5 h-5 mb-2" />
                  <span>Mis Órdenes</span>
                  <span className="text-xs text-gray-400">Ver órdenes creadas</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

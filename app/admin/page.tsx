'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, Users, FileText, Beaker } from 'lucide-react';

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    patients: 0,
    orders: 0,
    tests: 0
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/');
      return;
    }
    
    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'admin') {
      router.push('/');
      return;
    }
    
    setUser(parsedUser);
    fetchStats();
  }, [router]);

  const fetchStats = async () => {
    try {
      const [patientsRes, ordersRes, testsRes] = await Promise.all([
        fetch('/api/patients'),
        fetch('/api/orders'),
        fetch('/api/tests')
      ]);

      const patientsData = await patientsRes.json();
      const ordersData = await ordersRes.json();
      const testsData = await testsRes.json();

      setStats({
        patients: patientsData.patients?.length || 0,
        orders: ordersData.orders?.length || 0,
        tests: testsData.tests?.length || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  if (!user) return null;

  return (
    <div className="flex">
      <Sidebar role="admin" />
      <div className="flex-1 ml-64 bg-gray-50 min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Panel de Administrador</h1>
            <p className="text-gray-600 mt-2">Bienvenido, {user.fullName}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Pacientes</CardTitle>
                <Users className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.patients}</div>
                <p className="text-xs text-muted-foreground">Pacientes registrados</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Órdenes</CardTitle>
                <FileText className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.orders}</div>
                <p className="text-xs text-muted-foreground">Órdenes procesadas</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tipos Pruebas</CardTitle>
                <Beaker className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.tests}</div>
                <p className="text-xs text-muted-foreground">Pruebas disponibles</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sistema</CardTitle>
                <BarChart3 className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Online</div>
                <p className="text-xs text-muted-foreground">Sistema activo</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Accesos Rápidos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <a href="/admin/patients" className="p-4 border rounded-lg hover:bg-gray-50 transition">
                  <h3 className="font-semibold mb-1">Gestionar Pacientes</h3>
                  <p className="text-sm text-gray-600">Ver, agregar y editar pacientes</p>
                </a>
                <a href="/admin/orders" className="p-4 border rounded-lg hover:bg-gray-50 transition">
                  <h3 className="font-semibold mb-1">Ver Órdenes</h3>
                  <p className="text-sm text-gray-600">Monitorear todas las órdenes del sistema</p>
                </a>
                <a href="/admin/users" className="p-4 border rounded-lg hover:bg-gray-50 transition">
                  <h3 className="font-semibold mb-1">Gestionar Usuarios</h3>
                  <p className="text-sm text-gray-600">Administrar roles y permisos</p>
                </a>
                <a href="/admin/reports" className="p-4 border rounded-lg hover:bg-gray-50 transition">
                  <h3 className="font-semibold mb-1">Reportes</h3>
                  <p className="text-sm text-gray-600">Generar reportes y estadísticas</p>
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

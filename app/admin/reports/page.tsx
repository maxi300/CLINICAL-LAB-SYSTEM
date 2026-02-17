'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, Users, FileText, TrendingUp } from 'lucide-react';

export default function AdminReportsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalOrders: 0,
    totalTests: 0,
    completedOrders: 0,
    pendingOrders: 0,
    results: 0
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
      const [patientsRes, ordersRes, testsRes, resultsRes] = await Promise.all([
        fetch('/api/patients'),
        fetch('/api/orders'),
        fetch('/api/tests'),
        fetch('/api/results')
      ]);

      const patientsData = await patientsRes.json();
      const ordersData = await ordersRes.json();
      const testsData = await testsRes.json();
      const resultsData = await resultsRes.json();

      const orders = ordersData.orders || [];
      
      setStats({
        totalPatients: patientsData.patients?.length || 0,
        totalOrders: orders.length,
        totalTests: testsData.tests?.length || 0,
        completedOrders: orders.filter((o: any) => o.status === 'completed').length,
        pendingOrders: orders.filter((o: any) => o.status === 'pending').length,
        results: resultsData.results?.length || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  if (!user) return null;

  const completionRate = stats.totalOrders > 0 
    ? ((stats.completedOrders / stats.totalOrders) * 100).toFixed(1) 
    : 0;

  return (
    <div className="flex">
      <Sidebar role="admin" />
      <div className="flex-1 ml-64 bg-gray-50 min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Reportes y Análisis</h1>
            <p className="text-gray-600 mt-2">Estadísticas generales del sistema</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Pacientes</CardTitle>
                <Users className="w-4 h-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">{stats.totalPatients}</div>
                <p className="text-xs text-muted-foreground mt-1">Registrados en el sistema</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Órdenes</CardTitle>
                <FileText className="w-4 h-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{stats.totalOrders}</div>
                <p className="text-xs text-muted-foreground mt-1">Solicitudes procesadas</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tasa Completitud</CardTitle>
                <TrendingUp className="w-4 h-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-orange-600">{completionRate}%</div>
                <p className="text-xs text-muted-foreground mt-1">Órdenes completadas</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Órdenes Pendientes</CardTitle>
                <FileText className="w-4 h-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-yellow-600">{stats.pendingOrders}</div>
                <p className="text-xs text-muted-foreground mt-1">Esperando procesamiento</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Órdenes Completadas</CardTitle>
                <FileText className="w-4 h-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{stats.completedOrders}</div>
                <p className="text-xs text-muted-foreground mt-1">Finalizadas</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Resultados</CardTitle>
                <BarChart3 className="w-4 h-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">{stats.results}</div>
                <p className="text-xs text-muted-foreground mt-1">Registrados</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Resumen de Órdenes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Pendientes</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-yellow-500 h-2 rounded-full"
                          style={{
                            width: stats.totalOrders > 0 
                              ? `${(stats.pendingOrders / stats.totalOrders) * 100}%` 
                              : '0%'
                          }}
                        />
                      </div>
                      <span className="text-sm font-semibold">{stats.pendingOrders}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Completadas</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full"
                          style={{
                            width: stats.totalOrders > 0 
                              ? `${(stats.completedOrders / stats.totalOrders) * 100}%` 
                              : '0%'
                          }}
                        />
                      </div>
                      <span className="text-sm font-semibold">{stats.completedOrders}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Información del Sistema</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-600">Tipos de Pruebas</p>
                    <p className="text-lg font-semibold">{stats.totalTests} disponibles</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Promedio Órdenes por Paciente</p>
                    <p className="text-lg font-semibold">
                      {stats.totalPatients > 0 
                        ? (stats.totalOrders / stats.totalPatients).toFixed(2) 
                        : 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Tasa de Resultados</p>
                    <p className="text-lg font-semibold">
                      {stats.totalOrders > 0
                        ? `${((stats.results / stats.totalOrders) * 100).toFixed(1)}%`
                        : '0%'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

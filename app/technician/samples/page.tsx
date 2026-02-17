'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function TechnicianSamplesPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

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
    fetchOrders();
  }, [router]);

  useEffect(() => {
    const filtered = orders.filter(order =>
      order.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.id?.includes(searchTerm) ||
      order.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredOrders(filtered);
  }, [searchTerm, orders]);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      setOrders(data.orders || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-ES');
  };

  if (!user) return null;

  return (
    <div className="flex">
      <Sidebar role="technician" />
      <div className="flex-1 ml-64 bg-gray-50 min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Gestión de Muestras</h1>
            <p className="text-gray-600 mt-2">Procesar muestras de órdenes pendientes</p>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 mb-4">
                <Search className="w-4 h-4" />
                <Input
                  placeholder="Buscar por paciente, email o ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1"
                />
              </div>
            </CardHeader>
            <CardContent>
              {filteredOrders.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-semibold">Paciente</th>
                        <th className="text-left py-3 px-4 font-semibold">Pruebas</th>
                        <th className="text-left py-3 px-4 font-semibold">Estado</th>
                        <th className="text-left py-3 px-4 font-semibold">Fecha</th>
                        <th className="text-left py-3 px-4 font-semibold">Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((order) => (
                        <tr key={order.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium">{order.firstName} {order.lastName}</p>
                              <p className="text-sm text-gray-600">{order.email}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm">{order.test_names || 'N/A'}</td>
                          <td className="py-3 px-4">
                            <Badge className={getStatusColor(order.status)}>
                              {order.status === 'pending' && 'Pendiente'}
                              {order.status === 'in_progress' && 'En Proceso'}
                              {order.status === 'completed' && 'Completada'}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-sm">{formatDate(order.orderDate)}</td>
                          <td className="py-3 px-4">
                            <Button
                              size="sm"
                              onClick={() => router.push(`/technician/samples/${order.id}`)}
                              className="text-xs"
                            >
                              Procesar
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-8 text-center text-gray-500">
                  {orders.length === 0 ? (
                    <p>No hay órdenes para procesar</p>
                  ) : (
                    'No hay órdenes que coincidan con la búsqueda'
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

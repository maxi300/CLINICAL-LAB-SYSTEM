'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function ReceptionistOrdersPage() {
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
    if (parsedUser.role !== 'receptionist') {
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
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pendiente';
      case 'in_progress':
        return 'En Proceso';
      case 'completed':
        return 'Completada';
      case 'cancelled':
        return 'Cancelada';
      default:
        return status;
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!user) return null;

  return (
    <div className="flex">
      <Sidebar role="receptionist" />
      <div className="flex-1 ml-64 bg-gray-50 min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold">Mis Órdenes</h1>
              <p className="text-gray-600 mt-2">Total: {filteredOrders.length} órdenes</p>
            </div>
            <Button onClick={() => router.push('/receptionist/orders/new')} className="gap-2">
              <Plus className="w-4 h-4" />
              Nueva Orden
            </Button>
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
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {filteredOrders.map((order) => (
                    <div
                      key={order.id}
                      className="border rounded-lg p-4 hover:shadow-lg transition cursor-pointer"
                      onClick={() => router.push(`/receptionist/orders/${order.id}`)}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold">
                            {order.firstName} {order.lastName}
                          </h3>
                          <p className="text-sm text-gray-600">{order.email}</p>
                        </div>
                        <Badge className={getStatusColor(order.status)}>
                          {getStatusLabel(order.status)}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="text-sm">
                          <p className="text-gray-600">ID Orden:</p>
                          <p className="font-mono text-xs">{order.id.slice(0, 8)}...</p>
                        </div>
                        <div className="text-sm">
                          <p className="text-gray-600">Pruebas:</p>
                          <p className="text-sm">{order.test_names || 'N/A'}</p>
                        </div>
                        <div className="text-xs text-gray-500">
                          {formatDate(order.orderDate)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-gray-500">
                  {orders.length === 0 ? (
                    <>
                      <p className="mb-4">No hay órdenes creadas aún</p>
                      <Button onClick={() => router.push('/receptionist/orders/new')}>
                        Crear Primera Orden
                      </Button>
                    </>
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

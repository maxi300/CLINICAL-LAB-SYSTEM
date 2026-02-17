'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Plus } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle } from 'lucide-react';

export default function TechnicianResultsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [results, setResults] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [tests, setTests] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const [newResult, setNewResult] = useState({
    orderId: '',
    testId: '',
    result: '',
    resultNumeric: '',
    unit: '',
    referenceRangeMin: '',
    referenceRangeMax: '',
    notes: ''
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
    fetchData();
  }, [router]);

  const fetchData = async () => {
    try {
      const [resultsRes, ordersRes, testsRes] = await Promise.all([
        fetch('/api/results'),
        fetch('/api/orders'),
        fetch('/api/tests')
      ]);

      const resultsData = await resultsRes.json();
      const ordersData = await ordersRes.json();
      const testsData = await testsRes.json();

      setResults(resultsData.results || []);
      setOrders(ordersData.orders || []);
      setTests(testsData.tests || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleAddResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResult.orderId || !newResult.testId) return;

    try {
      // Encontrar order_item_id (simplificado)
      const selectedOrder = orders.find(o => o.id === newResult.orderId);
      if (!selectedOrder) return;

      const res = await fetch('/api/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newResult,
          orderItemId: `${newResult.orderId}-${newResult.testId}`,
          technicianId: user.id
        })
      });

      if (res.ok) {
        setSuccess(true);
        setNewResult({
          orderId: '',
          testId: '',
          result: '',
          resultNumeric: '',
          unit: '',
          referenceRangeMin: '',
          referenceRangeMax: '',
          notes: ''
        });
        setIsOpen(false);
        setTimeout(() => setSuccess(false), 3000);
        fetchData();
      }
    } catch (error) {
      console.error('Error adding result:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'verified':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (!user) return null;

  return (
    <div className="flex">
      <Sidebar role="technician" />
      <div className="flex-1 ml-64 bg-gray-50 min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold">Resultados de Análisis</h1>
              <p className="text-gray-600 mt-2">{results.length} resultados registrados</p>
            </div>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  Nuevo Resultado
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Ingresar Resultado</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddResult} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Orden</label>
                    <select
                      value={newResult.orderId}
                      onChange={(e) => setNewResult({ ...newResult, orderId: e.target.value })}
                      className="w-full px-3 py-2 border rounded-md mt-1"
                      required
                    >
                      <option value="">Seleccionar orden...</option>
                      {orders.map(order => (
                        <option key={order.id} value={order.id}>
                          {order.firstName} {order.lastName} ({order.id.slice(0, 8)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Prueba</label>
                    <select
                      value={newResult.testId}
                      onChange={(e) => setNewResult({ ...newResult, testId: e.target.value })}
                      className="w-full px-3 py-2 border rounded-md mt-1"
                      required
                    >
                      <option value="">Seleccionar prueba...</option>
                      {tests.map(test => (
                        <option key={test.id} value={test.id}>
                          {test.name} ({test.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium">Valor</label>
                      <Input
                        type="text"
                        value={newResult.result}
                        onChange={(e) => setNewResult({ ...newResult, result: e.target.value })}
                        placeholder="Resultado"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Valor Numérico</label>
                      <Input
                        type="number"
                        step="0.01"
                        value={newResult.resultNumeric}
                        onChange={(e) => setNewResult({ ...newResult, resultNumeric: e.target.value })}
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium">Unidad</label>
                      <Input
                        type="text"
                        value={newResult.unit}
                        onChange={(e) => setNewResult({ ...newResult, unit: e.target.value })}
                        placeholder="mg/dL"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Rango Ref. Min</label>
                      <Input
                        type="number"
                        step="0.01"
                        value={newResult.referenceRangeMin}
                        onChange={(e) => setNewResult({ ...newResult, referenceRangeMin: e.target.value })}
                        placeholder="Min"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Rango Ref. Max</label>
                    <Input
                      type="number"
                      step="0.01"
                      value={newResult.referenceRangeMax}
                      onChange={(e) => setNewResult({ ...newResult, referenceRangeMax: e.target.value })}
                      placeholder="Max"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">Notas</label>
                    <textarea
                      value={newResult.notes}
                      onChange={(e) => setNewResult({ ...newResult, notes: e.target.value })}
                      placeholder="Notas adicionales..."
                      className="w-full px-3 py-2 border rounded-md"
                      rows={3}
                    />
                  </div>

                  <Button type="submit" className="w-full">Guardar Resultado</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {success && (
            <Alert className="mb-6 bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Resultado guardado exitosamente
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardContent className="pt-6">
              {results.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-semibold">Prueba</th>
                        <th className="text-left py-3 px-4 font-semibold">Valor</th>
                        <th className="text-left py-3 px-4 font-semibold">Unidad</th>
                        <th className="text-left py-3 px-4 font-semibold">Estado</th>
                        <th className="text-left py-3 px-4 font-semibold">Fecha</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((result) => (
                        <tr key={result.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 font-medium">{result.testName}</td>
                          <td className="py-3 px-4">{result.result}</td>
                          <td className="py-3 px-4">{result.unit || '-'}</td>
                          <td className="py-3 px-4">
                            <Badge className={getStatusColor(result.status)}>
                              {result.status === 'pending' && 'Pendiente'}
                              {result.status === 'completed' && 'Completado'}
                              {result.status === 'verified' && 'Verificado'}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-sm">
                            {new Date(result.createdAt).toLocaleDateString('es-ES')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-8 text-center text-gray-500">
                  No hay resultados registrados
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

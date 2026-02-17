'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, AlertCircle } from 'lucide-react';

export default function NewOrderPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [patients, setPatients] = useState<any[]>([]);
  const [tests, setTests] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [selectedTests, setSelectedTests] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [searchPatient, setSearchPatient] = useState('');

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
    fetchData();
  }, [router]);

  const fetchData = async () => {
    try {
      const [patientsRes, testsRes] = await Promise.all([
        fetch('/api/patients'),
        fetch('/api/tests')
      ]);

      const patientsData = await patientsRes.json();
      const testsData = await testsRes.json();

      setPatients(patientsData.patients || []);
      setTests(testsData.tests || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || selectedTests.length === 0) return;

    setIsLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: selectedPatient,
          testIds: selectedTests,
          notes
        })
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/receptionist/orders');
        }, 2000);
      }
    } catch (error) {
      console.error('Error creating order:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPatients = patients.filter(p =>
    `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchPatient.toLowerCase())
  );

  if (!user) return null;

  return (
    <div className="flex">
      <Sidebar role="receptionist" />
      <div className="flex-1 ml-64 bg-gray-50 min-h-screen p-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Crear Nueva Orden</h1>

          {success && (
            <Alert className="mb-6 bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Orden creada exitosamente. Redirigiendo...
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleCreateOrder} className="space-y-6">
            {/* Seleccionar Paciente */}
            <Card>
              <CardHeader>
                <CardTitle>1. Seleccionar Paciente</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  placeholder="Buscar paciente por nombre..."
                  value={searchPatient}
                  onChange={(e) => setSearchPatient(e.target.value)}
                  className="mb-4"
                />
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {filteredPatients.length > 0 ? (
                    filteredPatients.map((patient) => (
                      <label
                        key={patient.id}
                        className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50"
                      >
                        <input
                          type="radio"
                          name="patient"
                          value={patient.id}
                          checked={selectedPatient === patient.id}
                          onChange={(e) => setSelectedPatient(e.target.value)}
                          className="cursor-pointer"
                        />
                        <div className="flex-1">
                          <p className="font-medium">
                            {patient.firstName} {patient.lastName}
                          </p>
                          <p className="text-sm text-gray-600">{patient.email}</p>
                        </div>
                      </label>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4">
                      No hay pacientes que coincidan
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Seleccionar Pruebas */}
            <Card>
              <CardHeader>
                <CardTitle>2. Seleccionar Pruebas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {tests.length > 0 ? (
                    tests.map((test) => (
                      <label
                        key={test.id}
                        className="flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50"
                      >
                        <Checkbox
                          checked={selectedTests.includes(test.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedTests([...selectedTests, test.id]);
                            } else {
                              setSelectedTests(selectedTests.filter(id => id !== test.id));
                            }
                          }}
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <p className="font-medium">{test.name}</p>
                          <p className="text-sm text-gray-600">{test.description}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            Código: {test.code} | ${test.price?.toFixed(2)}
                          </p>
                        </div>
                      </label>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4">
                      No hay pruebas disponibles
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Notas */}
            <Card>
              <CardHeader>
                <CardTitle>3. Notas Adicionales</CardTitle>
              </CardHeader>
              <CardContent>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Notas especiales para la orden..."
                  className="w-full px-3 py-2 border rounded-md resize-none"
                  rows={4}
                />
              </CardContent>
            </Card>

            {/* Resumen */}
            {selectedPatient && selectedTests.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Resumen</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-600">Paciente</p>
                      <p className="font-semibold">
                        {patients.find(p => p.id === selectedPatient) &&
                          `${patients.find(p => p.id === selectedPatient).firstName} ${patients.find(p => p.id === selectedPatient).lastName}`}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Pruebas Seleccionadas</p>
                      <p className="font-semibold">{selectedTests.length} prueba(s)</p>
                      <div className="text-sm mt-2 space-y-1">
                        {selectedTests.map(testId => {
                          const test = tests.find(t => t.id === testId);
                          return (
                            <div key={testId} className="text-gray-600">
                              • {test?.name} (${test?.price?.toFixed(2)})
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Estimado</p>
                      <p className="font-bold text-lg">
                        ${selectedTests.reduce((sum, testId) => {
                          const test = tests.find(t => t.id === testId);
                          return sum + (test?.price || 0);
                        }, 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Botones */}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={!selectedPatient || selectedTests.length === 0 || isLoading}
                className="flex-1"
              >
                {isLoading ? 'Creando orden...' : 'Crear Orden'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Download } from 'lucide-react';

export default function PatientResultsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [results, setResults] = useState<any[]>([]);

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
    fetchResults();
  }, [router]);

  const fetchResults = async () => {
    try {
      const res = await fetch('/api/results');
      const data = await res.json();
      setResults(data.results || []);
    } catch (error) {
      console.error('Error fetching results:', error);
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

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pendiente';
      case 'completed':
        return 'Completado';
      case 'verified':
        return 'Verificado';
      default:
        return status;
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-ES');
  };

  const isNormal = (value: number, min: number, max: number) => {
    return value >= min && value <= max;
  };

  if (!user) return null;

  return (
    <div className="flex">
      <Sidebar role="patient" />
      <div className="flex-1 ml-64 bg-gray-50 min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Mis Resultados</h1>
            <p className="text-gray-600 mt-2">Resultados de análisis completados</p>
          </div>

          <Card>
            <CardContent className="pt-6">
              {results.length > 0 ? (
                <div className="space-y-4">
                  {results.map((result) => {
                    const resultNum = result.resultNumeric ? parseFloat(result.resultNumeric) : null;
                    const min = result.referenceRangeMin ? parseFloat(result.referenceRangeMin) : null;
                    const max = result.referenceRangeMax ? parseFloat(result.referenceRangeMax) : null;
                    const isResultNormal = resultNum !== null && min !== null && max !== null
                      ? isNormal(resultNum, min, max)
                      : null;

                    return (
                      <div
                        key={result.id}
                        className="border rounded-lg p-4 hover:shadow transition"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-semibold text-lg">{result.testName}</h3>
                            <p className="text-sm text-gray-600">Código: {result.testCode}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getStatusColor(result.status)}>
                              {getStatusLabel(result.status)}
                            </Badge>
                            {result.status === 'completed' && (
                              <button className="p-2 hover:bg-gray-100 rounded">
                                <Download className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                          <div>
                            <p className="text-sm text-gray-600">Valor</p>
                            <p className="font-semibold text-lg">{result.result}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Unidad</p>
                            <p className="font-semibold">{result.unit || '-'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Rango Ref.</p>
                            <p className="font-semibold text-sm">
                              {result.referenceRangeMin} - {result.referenceRangeMax}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Interpretación</p>
                            <p className={`font-semibold ${
                              isResultNormal === null ? 'text-gray-600' :
                              isResultNormal ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {isResultNormal === null ? '-' :
                               isResultNormal ? 'Normal' : 'Fuera de Rango'}
                            </p>
                          </div>
                        </div>

                        {result.notes && (
                          <div className="bg-blue-50 border border-blue-200 rounded p-3">
                            <p className="text-sm text-blue-900">{result.notes}</p>
                          </div>
                        )}

                        <div className="mt-3 text-xs text-gray-500">
                          Registrado el {formatDate(result.createdAt)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <p className="text-gray-500 text-lg mb-4">No hay resultados disponibles</p>
                  <p className="text-gray-400">Los resultados aparecerán aquí cuando se completen tus análisis</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

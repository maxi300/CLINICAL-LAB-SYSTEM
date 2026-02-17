'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function DoctorResultsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [results, setResults] = useState<any[]>([]);
  const [filteredResults, setFilteredResults] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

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
    fetchResults();
  }, [router]);

  useEffect(() => {
    const filtered = results.filter(result =>
      result.testName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      result.orderId?.includes(searchTerm)
    );
    setFilteredResults(filtered);
  }, [searchTerm, results]);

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

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-ES');
  };

  if (!user) return null;

  return (
    <div className="flex">
      <Sidebar role="doctor" />
      <div className="flex-1 ml-64 bg-gray-50 min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Resultados de Análisis</h1>
            <p className="text-gray-600 mt-2">{filteredResults.length} resultados disponibles</p>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 mb-4">
                <Search className="w-4 h-4" />
                <Input
                  placeholder="Buscar por prueba o ID orden..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1"
                />
              </div>
            </CardHeader>
            <CardContent>
              {filteredResults.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-semibold">Prueba</th>
                        <th className="text-left py-3 px-4 font-semibold">Resultado</th>
                        <th className="text-left py-3 px-4 font-semibold">Unidad</th>
                        <th className="text-left py-3 px-4 font-semibold">Rango Ref.</th>
                        <th className="text-left py-3 px-4 font-semibold">Estado</th>
                        <th className="text-left py-3 px-4 font-semibold">Fecha</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredResults.map((result) => (
                        <tr key={result.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 font-medium">{result.testName}</td>
                          <td className="py-3 px-4">{result.result}</td>
                          <td className="py-3 px-4">{result.unit || '-'}</td>
                          <td className="py-3 px-4 text-sm">
                            {result.referenceRangeMin} - {result.referenceRangeMax}
                          </td>
                          <td className="py-3 px-4">
                            <Badge className={getStatusColor(result.status)}>
                              {result.status === 'pending' && 'Pendiente'}
                              {result.status === 'completed' && 'Completado'}
                              {result.status === 'verified' && 'Verificado'}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-sm">{formatDate(result.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-8 text-center text-gray-500">
                  No hay resultados para mostrar
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

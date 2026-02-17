'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function AdminTestsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [tests, setTests] = useState<any[]>([]);
  const [filteredTests, setFilteredTests] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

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
    fetchTests();
  }, [router]);

  useEffect(() => {
    const filtered = tests.filter(test =>
      test.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredTests(filtered);
  }, [searchTerm, tests]);

  const fetchTests = async () => {
    try {
      const res = await fetch('/api/tests');
      const data = await res.json();
      setTests(data.tests || []);
    } catch (error) {
      console.error('Error fetching tests:', error);
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Hematología': 'bg-red-100 text-red-800',
      'Química Clínica': 'bg-blue-100 text-blue-800',
      'Uroanálisis': 'bg-yellow-100 text-yellow-800',
      'Microbiología': 'bg-green-100 text-green-800',
      'Virología': 'bg-purple-100 text-purple-800',
      'Endocrinología': 'bg-pink-100 text-pink-800',
      'Lípidos': 'bg-orange-100 text-orange-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  if (!user) return null;

  return (
    <div className="flex">
      <Sidebar role="admin" />
      <div className="flex-1 ml-64 bg-gray-50 min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Tipos de Pruebas</h1>
            <p className="text-gray-600 mt-2">Total: {filteredTests.length} pruebas disponibles</p>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 mb-4">
                <Search className="w-4 h-4" />
                <Input
                  placeholder="Buscar por nombre, código o categoría..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1"
                />
              </div>
            </CardHeader>
            <CardContent>
              {filteredTests.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredTests.map((test) => (
                    <div
                      key={test.id}
                      className="border rounded-lg p-4 hover:shadow-lg transition"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold text-sm">{test.name}</h3>
                          <p className="text-xs text-gray-600 font-mono">{test.code}</p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 mb-3">{test.description}</p>
                      <div className="space-y-2 mb-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Turnaround:</span>
                          <span className="font-semibold">{test.turnaroundHours}h</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Costo:</span>
                          <span className="font-semibold">${test.price?.toFixed(2)}</span>
                        </div>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <Badge className={getCategoryColor(test.category)}>
                          {test.category}
                        </Badge>
                        {test.requiresPreparation && (
                          <Badge className="bg-blue-100 text-blue-800">
                            Preparación
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-gray-500">
                  No hay pruebas para mostrar
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

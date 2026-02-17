'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function DoctorPatientsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [patients, setPatients] = useState<any[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<any[]>([]);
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
    fetchPatients();
  }, [router]);

  useEffect(() => {
    const filtered = patients.filter(patient =>
      `${patient.firstName} ${patient.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredPatients(filtered);
  }, [searchTerm, patients]);

  const fetchPatients = async () => {
    try {
      const res = await fetch('/api/patients');
      const data = await res.json();
      setPatients(data.patients || []);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  if (!user) return null;

  return (
    <div className="flex">
      <Sidebar role="doctor" />
      <div className="flex-1 ml-64 bg-gray-50 min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Mis Pacientes</h1>
            <p className="text-gray-600 mt-2">Total: {filteredPatients.length} pacientes</p>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 mb-4">
                <Search className="w-4 h-4" />
                <Input
                  placeholder="Buscar por nombre o email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1"
                />
              </div>
            </CardHeader>
            <CardContent>
              {filteredPatients.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredPatients.map((patient) => (
                    <div
                      key={patient.id}
                      className="border rounded-lg p-4 hover:shadow-lg transition cursor-pointer"
                      onClick={() => router.push(`/doctor/patients/${patient.id}`)}
                    >
                      <h3 className="font-semibold text-lg mb-2">
                        {patient.firstName} {patient.lastName}
                      </h3>
                      <div className="space-y-1 text-sm">
                        <p className="text-gray-600">Email: {patient.email || 'N/A'}</p>
                        <p className="text-gray-600">Teléfono: {patient.phone || 'N/A'}</p>
                        <p className="text-gray-600">
                          Nac: {new Date(patient.dateOfBirth).toLocaleDateString('es-ES')}
                        </p>
                        <p className="text-gray-600">Género: {patient.gender}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-gray-500">
                  No hay pacientes para mostrar
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

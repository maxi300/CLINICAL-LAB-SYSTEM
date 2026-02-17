'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Plus, Search, Shield, Trash2 } from 'lucide-react';

const roles = [
  { value: 'admin', label: 'Administrador', color: 'bg-red-100 text-red-800' },
  { value: 'receptionist', label: 'Recepcionista', color: 'bg-blue-100 text-blue-800' },
  { value: 'technician', label: 'Técnico', color: 'bg-green-100 text-green-800' },
  { value: 'doctor', label: 'Doctor', color: 'bg-purple-100 text-purple-800' },
  { value: 'patient', label: 'Paciente', color: 'bg-yellow-100 text-yellow-800' }
];

export default function AdminUsersPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);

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
    // Aquí iría un fetch a la API de usuarios si existiera
    // Por ahora usamos datos de demostración
    const mockUsers = [
      {
        id: '1',
        email: 'admin@lab.com',
        fullName: 'Administrador',
        role: 'admin',
        phone: '+34 600 111 111',
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        email: 'recepcion@lab.com',
        fullName: 'María García',
        role: 'receptionist',
        phone: '+34 600 222 222',
        createdAt: new Date().toISOString()
      },
      {
        id: '3',
        email: 'tecnico@lab.com',
        fullName: 'Juan López',
        role: 'technician',
        phone: '+34 600 333 333',
        createdAt: new Date().toISOString()
      },
      {
        id: '4',
        email: 'doctor@lab.com',
        fullName: 'Dra. Patricia Ruiz',
        role: 'doctor',
        phone: '+34 600 444 444',
        createdAt: new Date().toISOString()
      }
    ];
    setUsers(mockUsers);
    setFilteredUsers(mockUsers);
  }, [router]);

  useEffect(() => {
    const filtered = users.filter(user =>
      user.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role?.includes(searchTerm.toLowerCase())
    );
    setFilteredUsers(filtered);
  }, [searchTerm, users]);

  const getRoleBadgeColor = (role: string) => {
    const roleObj = roles.find(r => r.value === role);
    return roleObj?.color || 'bg-gray-100 text-gray-800';
  };

  const getRoleLabel = (role: string) => {
    const roleObj = roles.find(r => r.value === role);
    return roleObj?.label || role;
  };

  if (!user) return null;

  return (
    <div className="flex">
      <Sidebar role="admin" />
      <div className="flex-1 ml-64 bg-gray-50 min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold">Gestión de Usuarios</h1>
              <p className="text-gray-600 mt-2">Total: {filteredUsers.length} usuarios</p>
            </div>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  Nuevo Usuario
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Crear Nuevo Usuario</DialogTitle>
                </DialogHeader>
                <form className="space-y-4">
                  <Input placeholder="Nombre Completo" />
                  <Input type="email" placeholder="Email" />
                  <Input type="password" placeholder="Contraseña" />
                  <Input type="tel" placeholder="Teléfono" />
                  <select className="w-full px-3 py-2 border rounded-md">
                    <option value="">Seleccionar rol...</option>
                    {roles.map(role => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                  <Button className="w-full">Crear Usuario</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 mb-4">
                <Search className="w-4 h-4" />
                <Input
                  placeholder="Buscar por nombre, email o rol..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1"
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold">Nombre</th>
                      <th className="text-left py-3 px-4 font-semibold">Email</th>
                      <th className="text-left py-3 px-4 font-semibold">Rol</th>
                      <th className="text-left py-3 px-4 font-semibold">Teléfono</th>
                      <th className="text-left py-3 px-4 font-semibold">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map((userItem) => (
                        <tr key={userItem.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 font-medium">{userItem.fullName}</td>
                          <td className="py-3 px-4">{userItem.email}</td>
                          <td className="py-3 px-4">
                            <Badge className={getRoleBadgeColor(userItem.role)}>
                              <Shield className="w-3 h-3 mr-1" />
                              {getRoleLabel(userItem.role)}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">{userItem.phone}</td>
                          <td className="py-3 px-4">
                            {userItem.id !== '1' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-gray-500">
                          No hay usuarios para mostrar
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

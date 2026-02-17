'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Beaker, 
  BarChart3, 
  Settings,
  LogOut,
  Home
} from 'lucide-react';

interface SidebarProps {
  role: string;
}

export function Sidebar({ role }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/');
  };

  const getNavItems = () => {
    const baseItems = [
      { icon: LayoutDashboard, label: 'Dashboard', href: `/${role}` }
    ];

    const roleItems = {
      admin: [
        { icon: Users, label: 'Usuarios', href: '/admin/users' },
        { icon: Users, label: 'Pacientes', href: '/admin/patients' },
        { icon: FileText, label: 'Órdenes', href: '/admin/orders' },
        { icon: Beaker, label: 'Pruebas', href: '/admin/tests' },
        { icon: BarChart3, label: 'Reportes', href: '/admin/reports' }
      ],
      receptionist: [
        { icon: Users, label: 'Pacientes', href: '/receptionist/patients' },
        { icon: FileText, label: 'Crear Orden', href: '/receptionist/orders/new' },
        { icon: FileText, label: 'Mis Órdenes', href: '/receptionist/orders' }
      ],
      technician: [
        { icon: Beaker, label: 'Muestras', href: '/technician/samples' },
        { icon: BarChart3, label: 'Resultados', href: '/technician/results' },
        { icon: FileText, label: 'Órdenes', href: '/technician/orders' }
      ],
      doctor: [
        { icon: FileText, label: 'Mis Órdenes', href: '/doctor/orders' },
        { icon: Users, label: 'Mis Pacientes', href: '/doctor/patients' },
        { icon: BarChart3, label: 'Resultados', href: '/doctor/results' }
      ],
      patient: [
        { icon: FileText, label: 'Mis Órdenes', href: '/patient/orders' },
        { icon: BarChart3, label: 'Mis Resultados', href: '/patient/results' }
      ]
    };

    return [...baseItems, ...(roleItems[role as keyof typeof roleItems] || [])];
  };

  const navItems = getNavItems();

  return (
    <div className="h-screen bg-white border-r border-gray-200 flex flex-col w-64 fixed left-0 top-0">
      <div className="p-6 border-b border-gray-200">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">⚕️</span>
          </div>
          <div>
            <h1 className="font-bold text-lg">Lab System</h1>
            <p className="text-xs text-gray-500 capitalize">{role}</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200 space-y-2">
        <Button
          onClick={handleLogout}
          variant="outline"
          className="w-full justify-start gap-2"
        >
          <LogOut className="w-4 h-4" />
          Cerrar Sesión
        </Button>
      </div>
    </div>
  );
}

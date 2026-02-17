'use client';

import { useEffect, ReactNode, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: string | string[];
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const user = localStorage.getItem('user');
      
      if (!user) {
        console.log('[v0] No user found, redirecting to login');
        router.push('/');
        return;
      }

      const userData = JSON.parse(user);

      if (requiredRole) {
        const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
        if (!roles.includes(userData.role)) {
          console.log('[v0] User role', userData.role, 'not in allowed roles:', roles);
          router.push('/');
          return;
        }
      }

      setIsAuthorized(true);
    } catch (error) {
      console.error('[v0] Error in protected route:', error);
      router.push('/');
    } finally {
      setIsLoading(false);
    }
  }, [router, requiredRole]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return isAuthorized ? <>{children}</> : null;
}

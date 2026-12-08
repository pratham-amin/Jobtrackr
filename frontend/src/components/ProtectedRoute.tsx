
import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import API_URL from '../config/api';

interface SessionResponse {
  authenticated: boolean;
  user: {
    id: number;
    name: string;
    email: string;
  } | null;
}

function ProtectedRoute() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(
    null
  );

  useEffect(() => {
    let isMounted = true;

    async function checkAuth() {
      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          method: 'GET',
          credentials: 'include',
        });

        if (!response.ok) {
          if (isMounted) {
            setIsAuthenticated(false);
          }
          return;
        }

        const data: SessionResponse = await response.json();

        if (isMounted) {
          setIsAuthenticated(data.authenticated === true);
        }
      } catch (error) {
        console.error('Authentication check failed:', error);

        if (isMounted) {
          setIsAuthenticated(false);
        }
      }
    }

    void checkAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  if (isAuthenticated === null) {
    return (
      <div className="mt-20 text-center">
        Checking authentication...
      </div>
    );
  }

  return isAuthenticated ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace />
  );
}

export default ProtectedRoute;

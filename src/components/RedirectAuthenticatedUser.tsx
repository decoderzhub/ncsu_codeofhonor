// components/RedirectAuthenticatedUser.tsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const RedirectAuthenticatedUser: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, initialized } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (initialized && isAuthenticated) {
      navigate('/dashboard');
    }
  }, [initialized, isAuthenticated]);

  return <>{children}</>;
};

export default RedirectAuthenticatedUser;

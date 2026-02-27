import React from 'react';
import { Navigate } from '@tanstack/react-router';
import { useSimpleAuth } from '../hooks/useSimpleAuth';

interface SimpleAuthGuardProps {
  children: React.ReactNode;
}

export default function SimpleAuthGuard({ children }: SimpleAuthGuardProps) {
  const { isAuthenticated } = useSimpleAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return <>{children}</>;
}

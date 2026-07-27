import { useState } from 'react';
import { User } from '../types/auth.types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  return { user, isAuthenticated, setUser, setIsAuthenticated };
}

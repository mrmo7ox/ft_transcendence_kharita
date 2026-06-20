"use client"

import { createContext, useContext, useState, ReactNode } from "react";


interface AuthContextType {
  isAuthenticated: boolean;
  setIsAuthenticated: (value: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ 
  children, 
  initialAuth 
}: { 
  children: ReactNode; 
  initialAuth: boolean;
}) {
  const [isAuthenticated, setIsAuthenticated] = useState(initialAuth);

  return (
    <AuthContext.Provider value={{ isAuthenticated, setIsAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth()
{
  const context = useContext(AuthContext);
  if (context == undefined)
  {
    throw new Error("useAuth Error");
  }
  return context;
}
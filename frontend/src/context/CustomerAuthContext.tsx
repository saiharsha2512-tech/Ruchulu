'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  customerLogin,
  customerLogout,
  customerRegister,
  fetchCustomerMe,
} from '@/lib/api';
import type { CustomerProfile } from '@/lib/types';

interface CustomerAuthValue {
  customer: CustomerProfile | null;
  loading: boolean;
  refresh: () => Promise<void>;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<CustomerProfile>;
  register: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
    termsAccepted: boolean;
  }) => Promise<CustomerProfile>;
  logout: () => Promise<void>;
  setCustomer: React.Dispatch<React.SetStateAction<CustomerProfile | null>>;
}

const CustomerAuthContext = createContext<CustomerAuthValue | null>(null);

export function CustomerAuthProvider({ children }: { children: React.ReactNode }) {
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const me = await fetchCustomerMe();
      setCustomer(me);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(async (email: string, password: string, rememberMe = false) => {
    const data = await customerLogin({ email, password, rememberMe });
    setCustomer(data.customer);
    return data.customer;
  }, []);

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      phone: string;
      password: string;
      confirmPassword: string;
      termsAccepted: boolean;
    }) => {
      const data = await customerRegister(payload);
      setCustomer(data.customer);
      return data.customer;
    },
    []
  );

  const logout = useCallback(async () => {
    await customerLogout();
    setCustomer(null);
  }, []);

  return (
    <CustomerAuthContext.Provider
      value={{ customer, loading, refresh, login, register, logout, setCustomer }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) throw new Error('useCustomerAuth must be used within CustomerAuthProvider');
  return ctx;
}

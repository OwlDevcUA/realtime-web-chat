'use client';

import React, { useState } from 'react';
import './Auth.scss'
import { useAppDispatch } from '@/hooks/hooks';
import { setUser } from '@/features/user/user';
import { login } from '@/services/authApi';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from 'axios';


export const LoginForm: React.FC = () => {
  const dispatch = useAppDispatch();
  const [values, setValues] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const user = await login(values.email.trim(), values.password);
      dispatch(setUser(user));
      router.push('/')
    } catch (err) {
      if (axios.isAxiosError(err)) {

      const serverMessage = err.response?.data?.message;
      
      setError(serverMessage || 'Login failed');
      
    } else if (err instanceof Error) {
      setError(err.message);
    } else {
      setError('Login failed');
    }
      setIsLoading(false);
    }
  };

  return (
    <form className="authForm" onSubmit={handleSubmit}>
      <p className="authForm__label">Email:</p>
      <input
        className="authForm__input"
        name="email"
        type="email"
        value={values.email}
        onChange={handleChange}
        required
      />
      <p className="authForm__label">Password:</p>
      <input
        className="authForm__input"
        name="password"
        type="password"
        autoComplete="current-password"
        value={values.password}
        onChange={handleChange}
        required
      />
      {error && <p className="authForm__error">{error}</p>}
      <button type="submit" className="authForm__btn" disabled={isLoading}>
        {isLoading ? 'Loading...' : 'Sign in'}
      </button>
      <Link href={'/register'} type="button" className="authForm__link">
        No account yet? Sign up
      </Link>
    </form>
  );
};
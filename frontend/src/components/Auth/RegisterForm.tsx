'use client';

import React, { useState } from 'react';
import './Auth.scss'
import { register } from '@/services/authApi';
import Link from 'next/link';
import axios from 'axios';

export const RegisterForm: React.FC = () => {
  const [values, setValues] = useState({ username: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      await register(values.username.trim(), values.email.trim(), values.password);
      setDone(true);
    } catch (err) {
      if (axios.isAxiosError(err)) {

      const serverMessage = err.response?.data?.message;
      
      setError(serverMessage || 'Cannot create a user');
      
      } else if (err instanceof Error) {
        setError(err.message);
    } else {
      setError('Cannot create a user');
    }
    } finally {
      setIsLoading(false);
    }
  };

  if (done) {
    return (
      <div className="authForm">
        <p className="authForm__label">Check your email to activate your account.</p>
        <Link href={'/login'} type="button" className="authForm__btn">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <form className="authForm" onSubmit={handleSubmit}>
      <p className="authForm__label">Username:</p>
      <input
        className="authForm__input"
        name="username"
        type="text"
        value={values.username}
        onChange={handleChange}
        required
      />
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
        autoComplete="new-password"
        value={values.password}
        onChange={handleChange}
        required
      />
      {error && <p className="authForm__error">{error}</p>}
      <button type="submit" className="authForm__btn" disabled={isLoading}>
        {isLoading ? 'Loading...' : 'Sign up'}
      </button>
      <Link href={'/login'} type="button" className="authForm__link">
        Already have an account? Sign in
      </Link>
    </form>
  );
};
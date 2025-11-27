import React, { useState } from 'react';
import { LogIn, UserPlus } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

type LoginProps = {
  onLogin: (accessToken: string) => void;
};

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY || '';

export default function Login({ onLogin }: LoginProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message);
      } else if (data.session?.access_token) {
        onLogin(data.session.access_token);
      }
    } catch (err) {
      setError('Erro ao fazer login');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    console.log()

    try {
      const resp = await supabase.auth.signUp({ email, password });
      console.log('signUp response:', resp);
      const { data, error } = resp;

      if (error) {
        console.error('Supabase signUp error detail:', error);
        setError(error.message || JSON.stringify(error));
        return;
      }

    } catch (err) {
      setError('Erro ao criar conta');
      console.error('Signup error:', err);
    } finally {
      setLoading(false);
      // Try to sign in immediately after successful signup and surface any errors
      try {
        const signinResp = await supabase.auth.signInWithPassword({ email, password });
        console.log('Auto signIn after signup response:', signinResp);
        const { data: signInData, error: signInError } = signinResp;
        if (signInError) {
          console.error('Auto signIn error:', signInError);
          setError(signInError.message || JSON.stringify(signInError));
        } else if (signInData?.session?.access_token) {
          onLogin(signInData.session.access_token);
        }
      } catch (err) {
        console.error('Auto signIn exception:', err);
      }
    }
  };

return (
  <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center p-4">
    <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
      <div className="flex items-center justify-center mb-8">
        <div className="bg-slate-900 p-3 rounded-full">
          {isSignUp ? <UserPlus className="w-8 h-8 text-white" /> : <LogIn className="w-8 h-8 text-white" />}
        </div>
      </div>

      <h1 className="text-center text-slate-900 mb-2">Sistema de Gerenciamento</h1>
      <p className="text-center text-slate-600 mb-8">
        {isSignUp ? 'Crie sua conta para começar' : 'Faça login para continuar'}
      </p>

      <form onSubmit={isSignUp ? handleSignUp : handleSignIn} className="space-y-6">
        {isSignUp && (
          <div>
            <label htmlFor="name" className="block text-slate-700 mb-2">
              Nome
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              placeholder="Seu nome"
            />
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-slate-700 mb-2">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
            placeholder="seu@email.com"
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-slate-700 mb-2">
            Senha
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
            placeholder="••••••••"
            required
            minLength={6}
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-slate-900 text-white py-3 rounded-lg hover:bg-slate-800 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed"
        >
          {loading ? 'Processando...' : (isSignUp ? 'Criar Conta' : 'Entrar')}
        </button>
      </form>

      <button
        onClick={() => {
          setIsSignUp(!isSignUp);
          setError('');
        }}
        className="w-full mt-4 text-slate-600 hover:text-slate-900 transition-colors"
      >
        {isSignUp ? 'Já tem uma conta? Faça login' : 'Não tem conta? Cadastre-se'}
      </button>
    </div>
  </div>
);
}

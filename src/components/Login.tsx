import React, { useState } from 'react';
import { LogIn } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import { useNavigate, useLocation, Link } from 'react-router-dom';

type LoginProps = {
  onLogin: (accessToken: string) => void;
};

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY || '';

export default function Login({ onLogin }: LoginProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from || '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
        navigate(from);
      }
    } catch (err) {
      setError('Erro ao fazer login');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };


return (
  <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center p-4">
    <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
      <div className="flex items-center justify-center mb-8">
        <div className="bg-slate-900 p-3 rounded-full">
          <LogIn className="w-8 h-8 text-white" />
        </div>
      </div>

      <h1 className="text-center text-slate-900 mb-2">Sistema de Gerenciamento</h1>
      <p className="text-center text-slate-600 mb-8">Faça login para continuar</p>

      <form onSubmit={handleSignIn} className="space-y-6">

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
          {loading ? 'Processando...' :  'Entrar'}
        </button>
      </form>

      <div className="w-full mt-4 text-center">
        <Link to="/signup" className="text-slate-600 hover:text-slate-900">Não tem conta? Cadastre-se</Link>
      </div>
    </div>
  </div>
);
}

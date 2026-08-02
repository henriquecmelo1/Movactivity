import React, { useState } from 'react';
import { LogIn } from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import supabase from '../supabase/supabase';

type LoginProps = {
  onLogin: (accessToken: string) => void;
};


export default function Login({ onLogin }: LoginProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from || '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // using shared supabase client from src/supabase/supabase.ts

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
  <div className="min-h-screen bg-gradient-to-br from-brBgMain to-brGreen100 flex items-center justify-center p-4">
    <div className="bg-brBgCard rounded-2xl shadow-xl p-8 w-full max-w-md border border-brBorder">
      {/* Logo area with Brazil colors */}
      <div className="flex items-center justify-center mb-6">
        <div className="bg-brBlue p-4 rounded-full shadow-lg">
          <LogIn className="w-8 h-8 text-white" />
        </div>
      </div>

      {/* Accent stripe */}
      <div className="flex gap-1 justify-center mb-6">
        <div className="w-8 h-1 bg-brGreen rounded-full" />
        <div className="w-8 h-1 bg-brYellow rounded-full" />
        <div className="w-8 h-1 bg-brBlue rounded-full" />
      </div>

      <h1 className="text-center text-brTextMain text-xl font-bold mb-2">Mov Activity</h1>
      <p className="text-center text-brTextMuted mb-8">Faça login para continuar</p>

      <form onSubmit={handleSignIn} className="space-y-6">

        <div>
          <label htmlFor="email" className="block text-brTextMain font-medium mb-2">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 border border-brBorder rounded-lg focus:outline-none focus:ring-2 focus:ring-brGreen bg-white text-brTextMain"
            placeholder="seu@email.com"
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-brTextMain font-medium mb-2">
            Senha
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 border border-brBorder rounded-lg focus:outline-none focus:ring-2 focus:ring-brGreen bg-white text-brTextMain"
            placeholder="••••••••"
            required
            minLength={6}
          />
        </div>

        {error && (
          <div className="bg-brDangerBg border border-brDangerBorder text-brDangerText px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-brGreen text-white py-3 rounded-lg hover:bg-brGreenDark transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-md"
        >
          {loading ? 'Processando...' :  'Entrar'}
        </button>
      </form>

      <div className="w-full mt-4 text-center">
        <Link to="/signup" className="text-brTextMuted hover:text-brGreen transition-colors">Não tem conta? Cadastre-se</Link>
      </div>
    </div>
  </div>
);
}

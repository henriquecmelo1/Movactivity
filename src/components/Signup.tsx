import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import supabase from '../supabase/supabase';

type SignupProps = {
  onLogin: (accessToken: string) => void;
};

export default function Signup({ onLogin }: SignupProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from || '/';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // using shared supabase client from src/supabase/supabase.ts

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const resp = await supabase.auth.signUp({ email, password });
      const { error: signUpError } = resp;
      if (signUpError) {
        setError(signUpError.message || JSON.stringify(signUpError));
        return;
      }

      // Attempt to sign in immediately after signup
      const signinResp = await supabase.auth.signInWithPassword({ email, password });
      const { data: signInData, error: signInError } = signinResp;
      if (signInError) {
        setError(signInError.message || JSON.stringify(signInError));
        return;
      }

      if (signInData?.session?.access_token) {
        onLogin(signInData.session.access_token);
        navigate(from);
      }
    } catch (err) {
      console.error('Signup error:', err);
      setError('Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brBgMain to-brGreen100 flex items-center justify-center p-4">
      <div className="bg-brBgCard rounded-2xl shadow-xl p-8 w-full max-w-md border border-brBorder">
        <div className="flex items-center justify-center mb-6">
          <div className="bg-brGreen p-4 rounded-full shadow-lg">
            <UserPlus className="w-8 h-8 text-white" />
          </div>
        </div>

        {/* Accent stripe */}
        <div className="flex gap-1 justify-center mb-6">
          <div className="w-8 h-1 bg-brGreen rounded-full" />
          <div className="w-8 h-1 bg-brYellow rounded-full" />
          <div className="w-8 h-1 bg-brBlue rounded-full" />
        </div>

        <h1 className="text-center text-brTextMain text-xl font-bold mb-2">Crie sua conta</h1>
        <p className="text-center text-brTextMuted mb-8">Preencha os dados para criar sua conta</p>

        <form onSubmit={handleSignUp} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-brTextMain font-medium mb-2">Nome</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 border border-brBorder rounded-lg focus:outline-none focus:ring-2 focus:ring-brGreen bg-white text-brTextMain"
              placeholder="Seu nome"
              required
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-brTextMain font-medium mb-2">Email</label>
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
            <label htmlFor="password" className="block text-brTextMain font-medium mb-2">Senha</label>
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
            className="w-full bg-brBlue text-white py-3 rounded-lg hover:bg-brBlueDark transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-md"
          >
            {loading ? 'Processando...' : 'Criar Conta'}
          </button>
        </form>

        <div className="w-full mt-4 text-center">
          <Link to="/login" className="text-brTextMuted hover:text-brGreen transition-colors">Já tem uma conta? Faça login</Link>
        </div>
      </div>
    </div>
  );
}

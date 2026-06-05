import React from 'react';
import { Users, ListChecks, Activity, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPeopleService } from '../services/peopleService';
import { createActivitiesService } from '../services/activitiesService';
import { createRecordsService } from '../services/recordsService';
import { useState, useEffect } from 'react';

export default function Dashboard() {
  const peopleService = createPeopleService();
  const activitiesService = createActivitiesService();
  const recordsService = createRecordsService();

  const [peopleCount, setPeopleCount] = useState(0);
  const [activitiesCount, setActivitiesCount] = useState(0);
  const [recordsCount, setRecordsCount] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const [p, a, r] = await Promise.all([
          peopleService.list(),
          activitiesService.list(),
          recordsService.list(),
        ]);
        setPeopleCount(p.length);
        setActivitiesCount(a.length);
        setRecordsCount(r.length);
      } catch (err) {
        console.error('Erro ao carregar dashboard:', err);
      }
    };
    load();
  }, []);

  const stats = [
    {
      label: 'Pessoas Cadastradas',
      value: peopleCount,
      icon: Users,
      color: 'bg-brBlue',
    },
    {
      label: 'Atividades Cadastradas',
      value: activitiesCount,
      icon: ListChecks,
      color: 'bg-brGreen',
    },
    {
      label: 'Registros Realizados',
      value: recordsCount,
      icon: Activity,
      color: 'bg-brYellow',
      textColor: 'text-brBlue',
    },
  ];

  const quickActions = [
    { label: 'Cadastrar Pessoa', page: 'people', icon: Users, color: 'bg-brBlue hover:bg-brBlueDark' },
    { label: 'Cadastrar Atividade', page: 'activities', icon: ListChecks, color: 'bg-brGreen hover:bg-brGreenDark' },
    { label: 'Registrar Atividade', page: 'register', icon: PlusCircle, color: 'bg-brBlue hover:bg-brBlueDark' },
  ];

  const pageToPath = (pg: string) => {
    switch (pg) {
      case 'people': return '/people';
      case 'activities': return '/activities';
      case 'register': return '/register';
      case 'records': return '/records';
      case 'ranking': return '/ranking';
      default: return '/';
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-brTextMain text-2xl font-bold mb-2">Dashboard</h1>
        <p className="text-brTextMuted">Visão geral do sistema</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-brBgCard rounded-xl shadow-sm border border-brBorder p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-4">
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className={`w-6 h-6 ${(stat as any).textColor || 'text-white'}`} />
                </div>
                <div>
                  <p className="text-brTextMuted text-sm">{stat.label}</p>
                  <p className="text-brTextMain text-2xl font-bold mt-1">{stat.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-brBgCard rounded-xl shadow-sm border border-brBorder p-6">
        <h2 className="text-brTextMain text-lg font-bold mb-6">Ações Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            const path = pageToPath(action.page);
            return (
              <Link
                key={action.page}
                to={path}
                className={`${action.color} text-white p-6 rounded-xl transition-colors flex items-center gap-3 justify-center font-semibold shadow-sm hover:shadow-md`}
              >
                <Icon className="w-5 h-5" />
                <span>{action.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

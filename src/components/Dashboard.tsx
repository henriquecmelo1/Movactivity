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
      color: 'bg-blue-500',
    },
    {
      label: 'Atividades Cadastradas',
      value: activitiesCount,
      icon: ListChecks,
      color: 'bg-green-500',
    },
    {
      label: 'Registros Realizados',
      value: recordsCount,
      icon: Activity,
      color: 'bg-purple-500',
    },
  ];

  const quickActions = [
    { label: 'Cadastrar Pessoa', page: 'people', icon: Users, color: 'bg-blue-600 hover:bg-blue-700' },
    { label: 'Cadastrar Atividade', page: 'activities', icon: ListChecks, color: 'bg-green-600 hover:bg-green-700' },
    { label: 'Registrar Atividade', page: 'register', icon: PlusCircle, color: 'bg-purple-600 hover:bg-purple-700' },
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
        <h1 className="text-slate-900 mb-2">Dashboard</h1>
        <p className="text-slate-600">Visão geral do sistema</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <div className="flex items-center gap-4">
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-slate-600">{stat.label}</p>
                  <p className="text-slate-900 mt-1">{stat.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <h2 className="text-slate-900 mb-6">Ações Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            const path = pageToPath(action.page);
            return (
              <Link
                key={action.page}
                to={path}
                className={`${action.color} text-white p-6 rounded-lg transition-colors flex items-center gap-3 justify-center`}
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

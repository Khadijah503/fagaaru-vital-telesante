'use client';

import Link from 'next/link';
import { Activity, BarChart3, Shield } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getOverviewStats } from '@/lib/api';

export default function HomePage() {
  const [stats, setStats] = useState({
    regionsCount: 14,
    metricsCount: 0,
    activeAlertsCount: 0,
    preventionContentsCount: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await getOverviewStats();
        setStats(data);
      } catch (error) {
        console.error('Erreur chargement stats:', error);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const modules = [
    {
      title: 'Surveillance Épidémiologique',
      description: 'Carte interactive, alertes actives et tendances épidémiques',
      href: '/surveillance',
      icon: Activity,
      color: 'bg-red-50 text-red-600',
      bgColor: 'hover:bg-red-100',
    },
    {
      title: 'Analytics Population',
      description: 'KPIs, statistiques régionales et graphiques signes vitaux',
      href: '/analytics',
      icon: BarChart3,
      color: 'bg-blue-50 text-blue-600',
      bgColor: 'hover:bg-blue-100',
    },
    {
      title: 'Gestion Contenu Préventif',
      description: 'CRUD fiches de prévention, ciblage et publication',
      href: '/prevention',
      icon: Shield,
      color: 'bg-green-50 text-green-600',
      bgColor: 'hover:bg-green-100',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">
          Dashboard de Surveillance Sanitaire
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Système de monitoring en temps réel pour la surveillance épidémiologique,
          l'analyse de santé publique et la gestion du contenu préventif au Sénégal.
        </p>
      </div>

      {/* Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
        {modules.map((module) => {
          const Icon = module.icon;
          return (
            <Link
              key={module.href}
              href={module.href}
              className={`block p-6 bg-white rounded-lg border border-gray-200 transition-all ${module.bgColor}`}
            >
              <div className={`w-12 h-12 rounded-lg ${module.color} flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {module.title}
              </h3>
              <p className="text-sm text-gray-600">
                {module.description}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Stats Overview */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Vue d'ensemble
        </h2>
        {loading ? (
          <div className="text-center p-8">
            <div className="animate-pulse text-gray-400">Chargement des statistiques...</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4">
              <div className="text-3xl font-bold text-primary">{stats.regionsCount}</div>
              <div className="text-sm text-gray-600 mt-1">Régions</div>
            </div>
            <div className="text-center p-4">
              <div className="text-3xl font-bold text-blue-600">{stats.metricsCount}</div>
              <div className="text-sm text-gray-600 mt-1">Métriques (30j)</div>
            </div>
            <div className="text-center p-4">
              <div className="text-3xl font-bold text-red-600">{stats.activeAlertsCount}</div>
              <div className="text-sm text-gray-600 mt-1">Alertes actives</div>
            </div>
            <div className="text-center p-4">
              <div className="text-3xl font-bold text-green-600">{stats.preventionContentsCount}</div>
              <div className="text-sm text-gray-600 mt-1">Fiches prévention</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

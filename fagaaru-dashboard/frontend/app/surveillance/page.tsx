'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getAlerts, getTrends, resolveAlert } from '@/lib/api';

// Import Leaflet map dynamically (client-side only)
const MapComponent = dynamic(() => import('@/components/Map'), {
  ssr: false,
  loading: () => <div className="h-[400px] bg-gray-100 rounded-lg animate-pulse" />,
});

export default function SurveillancePage() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [trends, setTrends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAlerts(), getTrends()])
      .then(([alertsData, trendsData]) => {
        setAlerts(alertsData);
        setTrends(trendsData);
      })
      .catch((error) => console.error('Error fetching data:', error))
      .finally(() => setLoading(false));
  }, []);

  const handleResolve = async (id: string) => {
    try {
      await resolveAlert(id);
      setAlerts(alerts.map(a => a.id === id ? { ...a, status: 'resolved' } : a));
    } catch (error) {
      console.error('Error resolving alert:', error);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const activeAlerts = alerts.filter(a => a.status === 'active');

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des données...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Surveillance Épidémiologique</h1>
        <p className="text-gray-600 mt-1">Carte interactive, alertes actives et tendances</p>
      </div>

      {/* Carte interactive */}
      <Card>
        <CardHeader>
          <CardTitle>Carte des Épidémies - Sénégal</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[400px]">
            <MapComponent alerts={activeAlerts} />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Panel Alertes */}
        <Card>
          <CardHeader>
            <CardTitle>Alertes Actives ({activeAlerts.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {activeAlerts.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Aucune alerte active</p>
              ) : (
                activeAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-4 border rounded-lg space-y-2"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge className={getSeverityColor(alert.severity)}>
                            {alert.severity.toUpperCase()}
                          </Badge>
                          <span className="font-medium">{alert.disease}</span>
                        </div>
                        <p className="text-sm text-gray-600">
                          {alert.region} - {alert.caseCount} cas
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleResolve(alert.id)}
                      >
                        Résoudre
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Graphique tendances */}
        <Card>
          <CardHeader>
            <CardTitle>Tendances (30 derniers jours)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => {
                    const date = new Date(value);
                    return `${date.getDate()}/${date.getMonth() + 1}`;
                  }}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  labelFormatter={(value) => {
                    const date = new Date(value);
                    return date.toLocaleDateString('fr-FR');
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="malaria" stroke="#FF6B6B" name="Paludisme" />
                <Line type="monotone" dataKey="dengue" stroke="#FFA500" name="Dengue" />
                <Line type="monotone" dataKey="cholera" stroke="#4ECDC4" name="Choléra" />
                <Line type="monotone" dataKey="covid19" stroke="#51CF66" name="COVID-19" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

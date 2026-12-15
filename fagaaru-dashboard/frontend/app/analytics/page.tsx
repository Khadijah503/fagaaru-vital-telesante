'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Activity, Users, Thermometer, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';
import { getKPIs, getRegionStats, getVitals } from '@/lib/api';

export default function AnalyticsPage() {
  const [kpis, setKpis] = useState<any>(null);
  const [regionStats, setRegionStats] = useState<any[]>([]);
  const [vitals, setVitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getKPIs(), getRegionStats(), getVitals()])
      .then(([kpisData, regionData, vitalsData]) => {
        setKpis(kpisData);
        setRegionStats(regionData);
        setVitals(vitalsData);
      })
      .catch((error) => console.error('Error fetching data:', error))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Analytics Population</h1>
        <p className="text-gray-600 mt-1">KPIs, statistiques régionales et signes vitaux</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Température Moyenne</p>
                <p className="text-2xl font-bold text-gray-900">{kpis?.avgTemperature}°C</p>
                <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3" />
                  {kpis?.tempChange}
                </p>
              </div>
              <Thermometer className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Consultations</p>
                <p className="text-2xl font-bold text-gray-900">{kpis?.consultations}</p>
                <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3" />
                  {kpis?.consultationChange}
                </p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Appareils Actifs</p>
                <p className="text-2xl font-bold text-gray-900">
                  {kpis?.activeDevices}/{kpis?.totalDevices}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {Math.round((kpis?.activeDevices / kpis?.totalDevices) * 100)}% actifs
                </p>
              </div>
              <Activity className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Alertes Actives</p>
                <p className="text-2xl font-bold text-gray-900">{kpis?.activeAlerts}</p>
                <p className="text-xs text-red-600 mt-1">Surveillance requise</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tableau régional */}
        <Card>
          <CardHeader>
            <CardTitle>Statistiques par Région</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-[400px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Région</TableHead>
                    <TableHead className="text-right">Temp.</TableHead>
                    <TableHead className="text-right">BPM</TableHead>
                    <TableHead className="text-right">SpO₂</TableHead>
                    <TableHead className="text-right">Consult.</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {regionStats.map((region) => (
                    <TableRow key={region.region}>
                      <TableCell className="font-medium">{region.region}</TableCell>
                      <TableCell className="text-right">{region.avgTemperature}°C</TableCell>
                      <TableCell className="text-right">{region.avgHeartRate}</TableCell>
                      <TableCell className="text-right">{region.avgSpo2}%</TableCell>
                      <TableCell className="text-right">{region.consultations}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Graphique signes vitaux */}
        <Card>
          <CardHeader>
            <CardTitle>Signes Vitaux (30 jours)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={vitals}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => {
                    const date = new Date(value);
                    return `${date.getDate()}/${date.getMonth() + 1}`;
                  }}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 12 }}
                  domain={[35, 40]}
                  label={{ value: 'Temp (°C)', angle: -90, position: 'insideLeft' }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 12 }}
                  domain={[60, 100]}
                  label={{ value: 'BPM / SpO₂', angle: 90, position: 'insideRight' }}
                />
                <Tooltip
                  labelFormatter={(value) => {
                    const date = new Date(value);
                    return date.toLocaleDateString('fr-FR');
                  }}
                />
                <Legend />

                {/* Seuils d'alerte */}
                <ReferenceLine yAxisId="left" y={38} stroke="#EF4444" strokeDasharray="3 3" label="Fièvre" />
                <ReferenceLine yAxisId="right" y={100} stroke="#F97316" strokeDasharray="3 3" label="Tachy" />
                <ReferenceLine yAxisId="right" y={93} stroke="#EAB308" strokeDasharray="3 3" label="Hypoxie" />

                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="temperature"
                  stroke="#EF4444"
                  name="Température (°C)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="heartRate"
                  stroke="#3B82F6"
                  name="Fréquence Cardiaque (BPM)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="spo2"
                  stroke="#10B981"
                  name="SpO₂ (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

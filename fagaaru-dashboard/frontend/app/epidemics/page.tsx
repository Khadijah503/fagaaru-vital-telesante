'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getEpidemicStats } from '@/lib/api';
import { ArrowDown, ArrowRight, ArrowUp, Plus } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const DISEASE_LABELS: Record<string, string> = {
    'rift-valley-fever': 'Fièvre de la Vallée du Rift',
    'covid-19': 'COVID-19',
    'malaria': 'Paludisme',
    'cholera': 'Choléra',
    'ebola': 'Ebola',
    'influenza': 'Grippe Saisonnière'
};

export default function EpidemicsPage() {
    const [stats, setStats] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const data = await getEpidemicStats();
            setStats(data);
        } catch (error) {
            console.error('Error fetching epidemic stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'low':
                return 'bg-green-100 text-green-800';
            case 'moderate':
                return 'bg-orange-100 text-orange-800';
            case 'high':
                return 'bg-red-100 text-red-800';
            case 'critical':
                return 'bg-red-900 text-white';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getSeverityLabel = (severity: string) => {
        const labels: Record<string, string> = {
            low: 'Faible',
            moderate: 'Modéré',
            high: 'Élevé',
            critical: 'Critique'
        };
        return labels[severity] || severity;
    };

    const getTrendIcon = (trend: string) => {
        switch (trend) {
            case 'increasing':
                return <ArrowUp className="w-4 h-4 text-red-600" />;
            case 'decreasing':
                return <ArrowDown className="w-4 h-4 text-green-600" />;
            case 'stable':
                return <ArrowRight className="w-4 h-4 text-gray-600" />;
            default:
                return null;
        }
    };

    const getTrendLabel = (trend: string) => {
        const labels: Record<string, string> = {
            increasing: 'En hausse',
            decreasing: 'En baisse',
            stable: 'Stable'
        };
        return labels[trend] || trend;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Chargement des statistiques...</p>
                </div>
            </div>
        );
    }

    // Calculer les totaux
    const totalCases = stats.reduce((sum, s) => sum + s.totalCases, 0);
    const totalActive = stats.reduce((sum, s) => sum + s.activeCases, 0);
    const totalRecovered = stats.reduce((sum, s) => sum + s.recovered, 0);
    const totalDeaths = stats.reduce((sum, s) => sum + s.deaths, 0);

    return (
        <div className="space-y-6">
            <div>
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Statistiques Épidémiologiques</h1>
                        <p className="text-gray-600 mt-1">Vue d'ensemble des épidémies au Sénégal</p>
                    </div>
                    <Link href="/epidemics/new">
                        <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Ajouter une maladie
                        </Button>
                    </Link>
                </div>

                {/* Cartes de statistiques globales */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">Cas Totaux</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{totalCases.toLocaleString()}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">Cas Actifs</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-orange-600">{totalActive.toLocaleString()}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">Guéris</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{totalRecovered.toLocaleString()}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">Décès</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">{totalDeaths.toLocaleString()}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Tableau des maladies */}
                <Card>
                    <CardHeader>
                        <CardTitle>Détail par Maladie</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Maladie</TableHead>
                                    <TableHead className="text-right">Cas Totaux</TableHead>
                                    <TableHead className="text-right">Cas Actifs</TableHead>
                                    <TableHead className="text-right">Guéris</TableHead>
                                    <TableHead className="text-right">Décès</TableHead>
                                    <TableHead>Gravité</TableHead>
                                    <TableHead>Tendance</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {stats.map((stat) => (
                                    <TableRow key={stat.disease} className="cursor-pointer hover:bg-gray-50">
                                        <TableCell className="font-medium">
                                            <Link href={`/epidemics/${stat.disease}`} className="hover:underline">
                                                {DISEASE_LABELS[stat.disease] || stat.disease}
                                            </Link>
                                        </TableCell>
                                        <TableCell className="text-right">{stat.totalCases.toLocaleString()}</TableCell>
                                        <TableCell className="text-right">{stat.activeCases.toLocaleString()}</TableCell>
                                        <TableCell className="text-right text-green-600">{stat.recovered.toLocaleString()}</TableCell>
                                        <TableCell className="text-right text-red-600">{stat.deaths.toLocaleString()}</TableCell>
                                        <TableCell>
                                            <Badge className={getSeverityColor(stat.severity)}>
                                                {getSeverityLabel(stat.severity)}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                {getTrendIcon(stat.trend)}
                                                <span className="text-sm">{getTrendLabel(stat.trend)}</span>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

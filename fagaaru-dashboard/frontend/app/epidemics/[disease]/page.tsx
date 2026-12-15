'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getEpidemicStatsByDisease } from '@/lib/api';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pencil } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const DISEASE_LABELS: Record<string, string> = {
    'rift-valley-fever': 'Fièvre de la Vallée du Rift',
    'covid-19': 'COVID-19',
    'malaria': 'Paludisme',
    'cholera': 'Choléra',
    'ebola': 'Ebola',
    'influenza': 'Grippe Saisonnière'
};

export default function DiseaseDetailPage() {
    const router = useRouter();
    const params = useParams();
    const disease = params.disease as string;

    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, [disease]);

    const loadStats = async () => {
        try {
            const data = await getEpidemicStatsByDisease(disease);
            setStats(data);
        } catch (error) {
            console.error('Error fetching disease stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'low':
                return 'bg-green-500';
            case 'moderate':
                return 'bg-orange-500';
            case 'high':
                return 'bg-red-500';
            case 'critical':
                return 'bg-red-900';
            default:
                return 'bg-gray-500';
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
                return <ArrowUp className="w-5 h-5" />;
            case 'decreasing':
                return <ArrowDown className="w-5 h-5" />;
            case 'stable':
                return <ArrowRight className="w-5 h-5" />;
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
                    <p className="text-gray-600">Chargement...</p>
                </div>
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-600 mb-4">Statistiques non trouvées</p>
                <Link href="/epidemics">
                    <Button variant="outline">Retour</Button>
                </Link>
            </div>
        );
    }

    const maxCases = Math.max(...stats.regionalDistribution.map((r: any) => r.cases));

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/epidemics">
                        <Button variant="outline" size="icon">
                            <ArrowLeft className="w-4 h-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            {DISEASE_LABELS[disease] || disease}
                        </h1>
                        <p className="text-gray-600 mt-1">
                            Dernière mise à jour : {new Date(stats.lastUpdated).toLocaleDateString('fr-FR', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </p>
                    </div>
                </div>
                <Link href={`/epidemics/${disease}/edit`}>
                    <Button>
                        <Pencil className="w-4 h-4 mr-2" />
                        Modifier
                    </Button>
                </Link>
            </div>

            {/* Cartes de statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="bg-blue-50">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Cas Totaux</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{stats.totalCases.toLocaleString()}</div>
                    </CardContent>
                </Card>

                <Card className="bg-orange-50">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Cas Actifs</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-orange-600">{stats.activeCases.toLocaleString()}</div>
                    </CardContent>
                </Card>

                <Card className="bg-green-50">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Guéris</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-green-600">{stats.recovered.toLocaleString()}</div>
                    </CardContent>
                </Card>

                <Card className="bg-red-50">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Décès</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-red-600">{stats.deaths.toLocaleString()}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Gravité et Tendance */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Niveau de Gravité</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-3">
                            <div className={`w-4 h-4 rounded-full ${getSeverityColor(stats.severity)}`}></div>
                            <span className="text-2xl font-semibold">{getSeverityLabel(stats.severity)}</span>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Tendance</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-3">
                            {getTrendIcon(stats.trend)}
                            <span className="text-2xl font-semibold">{getTrendLabel(stats.trend)}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Répartition régionale */}
            <Card>
                <CardHeader>
                    <CardTitle>Répartition par Région</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {stats.regionalDistribution.map((region: any, index: number) => {
                        const percentage = (region.cases / maxCases) * 100;

                        return (
                            <div key={index} className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <span className="font-medium">{region.region}</span>
                                    <span className="text-sm text-gray-600">{region.cases.toLocaleString()} cas</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                                    <div
                                        className="bg-primary h-full rounded-full transition-all duration-300"
                                        style={{ width: `${percentage}%` }}
                                    ></div>
                                </div>
                            </div>
                        );
                    })}
                </CardContent>
            </Card>
        </div>
    );
}

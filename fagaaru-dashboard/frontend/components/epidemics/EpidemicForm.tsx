'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface RegionalData {
    region: string;
    cases: number;
}

interface EpidemicFormProps {
    initialData?: any;
    isNew?: boolean;
    onSubmit: (data: any) => Promise<void>;
}

const SENEGAL_REGIONS = [
    'Dakar', 'Thiès', 'Saint-Louis', 'Kaolack', 'Ziguinchor',
    'Diourbel', 'Louga', 'Tambacounda', 'Fatick', 'Kolda',
    'Matam', 'Kaffrine', 'Kédougou', 'Sédhiou', 'Autres'
];

export default function EpidemicForm({ initialData, isNew = false, onSubmit }: EpidemicFormProps) {
    const router = useRouter();
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        disease: initialData?.disease || '',
        totalCases: initialData?.totalCases || 0,
        activeCases: initialData?.activeCases || 0,
        recovered: initialData?.recovered || 0,
        deaths: initialData?.deaths || 0,
        severity: initialData?.severity || 'low',
        trend: initialData?.trend || 'stable',
        lastUpdated: initialData?.lastUpdated ? new Date(initialData.lastUpdated).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        regionalDistribution: initialData?.regionalDistribution || [] as RegionalData[]
    });

    const [newRegion, setNewRegion] = useState({ region: 'Dakar', cases: 0 });

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleAddRegion = () => {
        // Check if region already exists
        if (formData.regionalDistribution.some((r: RegionalData) => r.region === newRegion.region)) {
            alert('Cette région est déjà dans la liste');
            return;
        }

        setFormData(prev => ({
            ...prev,
            regionalDistribution: [...prev.regionalDistribution, { ...newRegion }]
        }));
        setNewRegion({ region: 'Dakar', cases: 0 });
    };

    const handleRemoveRegion = (index: number) => {
        setFormData(prev => ({
            ...prev,
            regionalDistribution: prev.regionalDistribution.filter((_: any, i: number) => i !== index)
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await onSubmit(formData);
        } catch (error) {
            console.error('Error submitting form:', error);
            alert('Erreur lors de l\'enregistrement');
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href={isNew ? "/epidemics" : `/epidemics/${initialData.disease}`}>
                        <Button variant="outline" size="icon" type="button">
                            <ArrowLeft className="w-4 h-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            {isNew ? 'Ajouter une Maladie' : `Modifier ${initialData.disease}`}
                        </h1>
                        <p className="text-gray-600 mt-1">Gérer les statistiques épidémiologiques</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Link href="/epidemics">
                        <Button variant="outline" type="button">Annuler</Button>
                    </Link>
                    <Button type="submit" disabled={saving}>
                        {saving ? 'Enregistrement...' : (
                            <>
                                <Save className="w-4 h-4 mr-2" />
                                Enregistrer
                            </>
                        )}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Informations Générales */}
                <Card>
                    <CardHeader>
                        <CardTitle>Informations Générales</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="disease">Identifiant Maladie (slug)</Label>
                            <Input
                                id="disease"
                                value={formData.disease}
                                onChange={(e) => handleChange('disease', e.target.value)}
                                disabled={!isNew}
                                placeholder="ex: covid-19"
                                required
                            />
                            {!isNew && <p className="text-xs text-gray-500">L'identifiant ne peut pas être modifié</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="severity">Gravité</Label>
                                <select
                                    id="severity"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    value={formData.severity}
                                    onChange={(e) => handleChange('severity', e.target.value)}
                                >
                                    <option value="low">Faible</option>
                                    <option value="moderate">Modéré</option>
                                    <option value="high">Élevé</option>
                                    <option value="critical">Critique</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="trend">Tendance</Label>
                                <select
                                    id="trend"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    value={formData.trend}
                                    onChange={(e) => handleChange('trend', e.target.value)}
                                >
                                    <option value="increasing">En hausse</option>
                                    <option value="stable">Stable</option>
                                    <option value="decreasing">En baisse</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="lastUpdated">Dernière mise à jour</Label>
                            <Input
                                id="lastUpdated"
                                type="date"
                                value={formData.lastUpdated}
                                onChange={(e) => handleChange('lastUpdated', e.target.value)}
                                required
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Statistiques */}
                <Card>
                    <CardHeader>
                        <CardTitle>Statistiques</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="totalCases">Cas Totaux</Label>
                                <Input
                                    id="totalCases"
                                    type="number"
                                    value={formData.totalCases}
                                    onChange={(e) => handleChange('totalCases', parseInt(e.target.value) || 0)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="activeCases">Cas Actifs</Label>
                                <Input
                                    id="activeCases"
                                    type="number"
                                    value={formData.activeCases}
                                    onChange={(e) => handleChange('activeCases', parseInt(e.target.value) || 0)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="recovered">Guéris</Label>
                                <Input
                                    id="recovered"
                                    type="number"
                                    value={formData.recovered}
                                    onChange={(e) => handleChange('recovered', parseInt(e.target.value) || 0)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="deaths">Décès</Label>
                                <Input
                                    id="deaths"
                                    type="number"
                                    value={formData.deaths}
                                    onChange={(e) => handleChange('deaths', parseInt(e.target.value) || 0)}
                                    required
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Répartition Régionale */}
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Répartition Régionale</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex gap-4 items-end bg-gray-50 p-4 rounded-lg">
                            <div className="flex-1 space-y-2">
                                <Label>Région</Label>
                                <select
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    value={newRegion.region}
                                    onChange={(e) => setNewRegion({ ...newRegion, region: e.target.value })}
                                >
                                    {SENEGAL_REGIONS.map(region => (
                                        <option key={region} value={region}>{region}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex-1 space-y-2">
                                <Label>Nombre de cas</Label>
                                <Input
                                    type="number"
                                    value={newRegion.cases}
                                    onChange={(e) => setNewRegion({ ...newRegion, cases: parseInt(e.target.value) || 0 })}
                                />
                            </div>
                            <Button type="button" onClick={handleAddRegion}>
                                <Plus className="w-4 h-4 mr-2" />
                                Ajouter
                            </Button>
                        </div>

                        <div className="border rounded-md">
                            <div className="grid grid-cols-3 gap-4 p-4 bg-gray-100 font-medium text-sm">
                                <div>Région</div>
                                <div>Cas</div>
                                <div className="text-right">Actions</div>
                            </div>
                            {formData.regionalDistribution.length === 0 ? (
                                <div className="p-8 text-center text-gray-500">
                                    Aucune donnée régionale ajoutée
                                </div>
                            ) : (
                                formData.regionalDistribution.map((item: RegionalData, index: number) => (
                                    <div key={index} className="grid grid-cols-3 gap-4 p-4 border-t items-center">
                                        <div>{item.region}</div>
                                        <div>{item.cases}</div>
                                        <div className="text-right">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleRemoveRegion(index)}
                                                className="text-red-600 hover:text-red-800 hover:bg-red-50"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </form>
    );
}

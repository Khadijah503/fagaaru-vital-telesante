'use client';

import EpidemicForm from '@/components/epidemics/EpidemicForm';
import { getEpidemicStatsByDisease, updateEpidemicStats } from '@/lib/api';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function EditEpidemicPage() {
    const router = useRouter();
    const params = useParams();
    const disease = params.disease as string;
    const [initialData, setInitialData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, [disease]);

    const loadData = async () => {
        try {
            const data = await getEpidemicStatsByDisease(disease);
            setInitialData(data);
        } catch (error) {
            console.error('Error loading epidemic stats:', error);
            alert('Erreur lors du chargement des données');
            router.push('/epidemics');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (data: any) => {
        await updateEpidemicStats(disease, data);
        router.push(`/epidemics/${disease}`);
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

    if (!initialData) return null;

    return (
        <div className="max-w-4xl mx-auto">
            <EpidemicForm
                initialData={initialData}
                isNew={false}
                onSubmit={handleSubmit}
            />
        </div>
    );
}

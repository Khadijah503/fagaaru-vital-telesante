'use client';

import EpidemicForm from '@/components/epidemics/EpidemicForm';
import { createEpidemicStats } from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function NewEpidemicPage() {
    const router = useRouter();

    const handleSubmit = async (data: any) => {
        await createEpidemicStats(data);
        router.push('/epidemics');
    };

    return (
        <div className="max-w-4xl mx-auto">
            <EpidemicForm isNew={true} onSubmit={handleSubmit} />
        </div>
    );
}

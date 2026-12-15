import { API_URL } from '@/constants/Config';

export interface EpidemicStats {
    disease: string;
    totalCases: number;
    activeCases: number;
    recovered: number;
    deaths: number;
    severity: 'low' | 'moderate' | 'high' | 'critical';
    trend: 'increasing' | 'stable' | 'decreasing';
    lastUpdated: string;
    regionalDistribution: Array<{ region: string; cases: number }>;
}

export const getEpidemicStats = async (): Promise<EpidemicStats[]> => {
    try {
        const response = await fetch(`${API_URL}/epidemic-stats`);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return await response.json();
    } catch (error) {
        console.error('Error fetching epidemic stats:', error);
        return [];
    }
};

export const getEpidemicStatsByDisease = async (diseaseId: string): Promise<EpidemicStats | null> => {
    try {
        const response = await fetch(`${API_URL}/epidemic-stats/${diseaseId}`);
        if (!response.ok) {
            if (response.status === 404) return null;
            throw new Error('Network response was not ok');
        }
        return await response.json();
    } catch (error) {
        console.error(`Error fetching stats for ${diseaseId}:`, error);
        return null;
    }
};

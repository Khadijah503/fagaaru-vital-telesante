import { useMemo } from 'react';

export type Insight = {
    id: string;
    type: 'alert' | 'warning' | 'info' | 'medibot';
    title: string;
    message: string;
    action?: {
        label: string;
        route: string;
    };
    icon: string;
};

export function useSmartInsights(user: any, vitals: any) {
    const insights = useMemo(() => {
        const newInsights: Insight[] = [];
        const currentVitals = vitals || { temp: 37, spo2: 98 }; // Default safe values
        const currentUser = user || { region: 'Dakar' }; // Default region

        // 1. Analyse de l'historique des signes vitaux (Simulé)
        if (currentVitals.temp > 38.0) {
            newInsights.push({
                id: 'fever-history',
                type: 'alert',
                title: 'Fièvre détectée',
                message: 'Depuis quelques jours, votre température est élevée (38°C+). Avez-vous d\'autres symptômes ?',
                icon: 'thermometer-alert',
                action: { label: 'Parler à MediBot', route: '/(tabs)/diagnosis' }
            });
        } else if (currentVitals.spo2 < 95) {
            newInsights.push({
                id: 'spo2-drop',
                type: 'warning',
                title: 'Baisse d\'oxygène',
                message: 'Nous avons relevé une légère baisse d\'oxygène. Êtes-vous essoufflé ?',
                icon: 'lungs',
                action: { label: 'Vérifier', route: '/(tabs)/vitals' }
            });
        }

        // 2. Adaptation aux variations régionales
        const hotRegions = ['Tambacounda', 'Matam', 'Kaolack', 'Kédougou'];
        const epidemicZones = ['Dakar', 'Thiès']; // Exemple : Grippe/Dengue

        if (currentUser.region && hotRegions.includes(currentUser.region)) {
            newInsights.push({
                id: 'region-heat',
                type: 'info',
                title: 'Climat : ' + currentUser.region,
                message: 'Votre température peut varier dû à la chaleur locale. Pas d\'inquiétude, hydratez-vous bien.',
                icon: 'weather-sunny',
            });
        }

        if (currentUser.region && epidemicZones.includes(currentUser.region)) {
            newInsights.push({
                id: 'region-epidemic',
                type: 'warning',
                title: 'Alerte Région : ' + currentUser.region,
                message: 'Une épidémie de grippe est signalée dans votre zone. Portez un masque si vous toussez.',
                icon: 'virus',
                action: { label: 'Voir Préventions', route: '/(tabs)/epidemic-prevention' }
            });
        }

        // 3. Interaction MediBot Contextuelle (Toujours présent)
        let medibotMessage = "Je suis là pour vous. Avez-vous des douleurs ou du stress aujourd'hui ?";
        if (newInsights.length > 0) {
            medibotMessage = "Je surveille vos alertes. Voulez-vous qu'on analyse vos symptômes ensemble ?";
        }

        newInsights.push({
            id: 'medibot-prompt',
            type: 'medibot',
            title: 'Assistant MediBot',
            message: medibotMessage,
            icon: 'robot',
            action: { label: 'Discuter', route: '/(tabs)/diagnosis' }
        });

        return newInsights;
    }, [user?.region, vitals?.temp, vitals?.spo2]);

    return insights;
}

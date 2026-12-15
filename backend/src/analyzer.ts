import { VitalSigns } from './simulator';

export type Status = 'Normal' | 'Warning' | 'Critical';

export interface AnalysisResult {
    status: Status;
    message: string;
    details: string[];
}

export const analyzeVitals = (vitals: VitalSigns): AnalysisResult => {
    const details: string[] = [];
    let status: Status = 'Normal';

    // Heart Rate Analysis
    if (vitals.heartRate < 60 || vitals.heartRate > 100) {
        if (vitals.heartRate < 50 || vitals.heartRate > 120) {
            status = 'Critical';
            details.push(`Rythme cardiaque critique: ${vitals.heartRate} bpm`);
        } else {
            status = 'Warning';
            details.push(`Rythme cardiaque anormal: ${vitals.heartRate} bpm`);
        }
    }

    // Blood Pressure Analysis
    if (vitals.bloodPressureSystolic > 140 || vitals.bloodPressureDiastolic > 90) {
        if (vitals.bloodPressureSystolic > 160 || vitals.bloodPressureDiastolic > 100) {
            status = 'Critical';
            details.push(`Tension artérielle critique: ${vitals.bloodPressureSystolic}/${vitals.bloodPressureDiastolic}`);
        } else {
            if (status !== 'Critical') status = 'Warning';
            details.push(`Tension artérielle élevée: ${vitals.bloodPressureSystolic}/${vitals.bloodPressureDiastolic}`);
        }
    }

    // SpO2 Analysis
    if (vitals.spO2 < 95) {
        if (vitals.spO2 < 90) {
            status = 'Critical';
            details.push(`Saturation en oxygène critique: ${vitals.spO2}%`);
        } else {
            if (status !== 'Critical') status = 'Warning';
            details.push(`Saturation en oxygène basse: ${vitals.spO2}%`);
        }
    }

    // Temperature Analysis
    if (vitals.temperature > 37.5 || vitals.temperature < 36.0) {
        if (vitals.temperature > 39.0 || vitals.temperature < 35.0) {
            status = 'Critical';
            details.push(`Température critique: ${vitals.temperature}°C`);
        } else {
            if (status !== 'Critical') status = 'Warning';
            details.push(`Température anormale: ${vitals.temperature}°C`);
        }
    }

    let message = "Tous les signes vitaux sont normaux.";
    if (status === 'Warning') {
        message = "Attention requise : certaines valeurs sont hors normes.";
    } else if (status === 'Critical') {
        message = "ALERTE : Signes vitaux critiques détectés !";
    }

    return {
        status,
        message,
        details,
    };
};

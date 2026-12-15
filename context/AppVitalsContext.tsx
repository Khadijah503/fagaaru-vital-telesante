import { API_URL } from '@/constants/Config';
import React, { createContext, useContext, useEffect, useState } from 'react';

export interface VitalsData {
    temperature: number;
    heartRate: number;
    spO2: number;
    bloodPressureSystolic: number;
    bloodPressureDiastolic: number;
}

export interface AnalysisData {
    status: string;
    details: string[];
}

export interface VitalsRecord extends VitalsData {
    analysis: AnalysisData;
    timestamp?: string;
}

interface VitalsContextType {
    connected: boolean;
    temp: number;
    bpm: number;
    spo2: number;
    systolic: number;
    diastolic: number;
    analysis: AnalysisData | null;
    history: any[];
    user: { name: string; phone: string; age: number; region: string } | null;
    envTemp: number | null;
}

const VitalsContext = createContext<VitalsContextType | undefined>(undefined);

export function VitalsProvider({ children }: { children: React.ReactNode }) {
    const [connected, setConnected] = useState(false);

    // Default values
    const [temp, setTemp] = useState(36.7);
    const [bpm, setBpm] = useState(78);
    const [spo2, setSpo2] = useState(97);
    const [systolic, setSystolic] = useState(120);
    const [diastolic, setDiastolic] = useState(80);

    const [user, setUser] = useState<{ name: string; phone: string; age: number; region: string } | null>(null);
    const [envTemp, setEnvTemp] = useState<number | null>(null);
    const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
    const [history, setHistory] = useState<any[]>([]);

    useEffect(() => {
        const fetchVitals = async () => {
            try {
                // console.log('Fetching vitals from:', API_URL);
                const response = await fetch(`${API_URL}/vitals`);
                const data = await response.json();

                if (data && data.vitals) {
                    setTemp(data.vitals.temperature);
                    setBpm(data.vitals.heartRate);
                    setSpo2(data.vitals.spO2);
                    setSystolic(data.vitals.bloodPressureSystolic);
                    setDiastolic(data.vitals.bloodPressureDiastolic);
                    setAnalysis(data.analysis);
                    if (data.user) {
                        setUser(data.user);
                    }
                    if (data.envTemp) {
                        setEnvTemp(data.envTemp);
                    }
                    setConnected(true);

                    setHistory(prev => {
                        const newRecord = { ...data.vitals, analysis: data.analysis, timestamp: new Date().toISOString() };
                        return [newRecord, ...prev].slice(0, 20); // Keep last 20 records
                    });
                }
            } catch (error) {
                console.error('Error fetching vitals:', error);
                setConnected(false);
            }
        };

        // Initial fetch
        fetchVitals();

        const interval = setInterval(fetchVitals, 7000);
        return () => clearInterval(interval);
    }, []);

    const value = {
        connected,
        temp,
        bpm,
        spo2,
        systolic,
        diastolic,
        analysis,
        history,
        user,
        envTemp
    };

    return (
        <VitalsContext.Provider value={value}>
            {children}
        </VitalsContext.Provider>
    );
}

export function useVitalsContext() {
    const context = useContext(VitalsContext);
    if (context === undefined) {
        throw new Error('useVitalsContext must be used within a VitalsProvider');
    }
    return context;
}

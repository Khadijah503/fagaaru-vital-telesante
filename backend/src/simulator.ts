export interface VitalSigns {
    heartRate: number; // bpm
    bloodPressureSystolic: number; // mmHg
    bloodPressureDiastolic: number; // mmHg
    spO2: number; // %
    temperature: number; // Celsius
    timestamp: string;
}

export interface UserInfo {
    name: string;
    phone: string;
    age: number;
    region: string;
}

export const generateUserInfo = (): UserInfo => {
    const firstNames = ['Fatou', 'Aminata', 'Moussa', 'Cheikh', 'Awa', 'Mariama', 'Ousmane', 'Abdoulaye'];
    const lastNames = ['Ndiaye', 'Diop', 'Sow', 'Fall', 'Gueye', 'Ba', 'Seck', 'Wade'];
    const regions = ['Dakar', 'Thiès', 'Saint-Louis', 'Diourbel', 'Ziguinchor', 'Kaolack', 'Tambacounda'];

    const random = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
    const name = `${random(firstNames)} ${random(lastNames)}`;

    const prefixes = ['77', '78', '70', '76'];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const number = Math.floor(Math.random() * 10000000).toString().padStart(7, '0');
    // Format: XX XXX XX XX
    const phone = `${prefix} ${number.slice(0, 3)} ${number.slice(3, 5)} ${number.slice(5, 7)}`;

    const age = Math.floor(Math.random() * (80 - 18 + 1)) + 18; // 18 to 80
    const region = random(regions);

    return { name, phone, age, region };
};

export const generateVitalSigns = (age: number = 30, envTemp: number = 25): VitalSigns => {
    // Helper to generate random number in range
    const random = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
    const randomFloat = (min: number, max: number) => parseFloat((Math.random() * (max - min) + min).toFixed(1));

    // Simulate occasional abnormal values (40% chance)
    const isAbnormal = Math.random() < 0.4;

    let heartRate = random(60, 100);
    let systolic = random(110, 130);
    let diastolic = random(70, 85);
    let spO2 = random(95, 100);
    let temperature = randomFloat(36.5, 37.2);

    // Influence of Age
    if (age > 60) {
        systolic += random(5, 15); // Higher BP for older age
        diastolic += random(0, 5);
    }

    // Influence of Environmental Temperature
    if (envTemp > 35) {
        temperature += randomFloat(0.3, 0.8); // Higher body temp in hot weather
        heartRate += random(5, 10); // Higher HR in heat
    }

    if (isAbnormal) {
        // Randomly pick one parameter to be abnormal
        const param = random(1, 4);
        switch (param) {
            case 1: // Heart Rate
                heartRate = Math.random() < 0.5 ? random(40, 59) : random(101, 140);
                break;
            case 2: // Blood Pressure
                systolic = random(140, 180);
                diastolic = random(90, 110);
                break;
            case 3: // SpO2
                spO2 = random(85, 94);
                break;
            case 4: // Temperature
                temperature = randomFloat(37.5, 39.5);
                break;
        }
    }

    return {
        heartRate,
        bloodPressureSystolic: systolic,
        bloodPressureDiastolic: diastolic,
        spO2,
        temperature: parseFloat(temperature.toFixed(1)),
        timestamp: new Date().toISOString(),
    };
};

export const getTempStatus = (value: number) => {
    const isHigh = value > 38;
    return {
        color: isHigh ? '#e74c3c' : '#2ED8B6',
        indication: isHigh ? 'Fièvre suspectée' : 'Température corporelle stable'
    };
};

export const getBpmStatus = (value: number) => {
    const isHigh = value > 100;
    return {
        color: isHigh ? '#e74c3c' : '#2ED8B6',
        indication: isHigh ? 'Tachycardie' : 'Fréquence normale'
    };
};

export const getSpo2Status = (value: number) => {
    const isLow = value < 93;
    return {
        color: isLow ? '#e74c3c' : '#2ED8B6',
        indication: isLow ? 'Hypoxie possible' : 'Saturation en oxygène optimale'
    };
};

export const getBpStatus = (systolic: number, diastolic: number) => {
    const isHigh = systolic > 140 || diastolic > 90;
    return {
        color: isHigh ? '#e74c3c' : '#2ED8B6',
        indication: isHigh ? 'Tension élevée' : 'Tension normale'
    };
};

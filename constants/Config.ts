import { Platform } from 'react-native';

/**
 * App Configuration
 * 
 * NOTE: If running on a physical device, you must replace 'localhost' with your computer's local IP address.
 * Example: http://192.168.1.5:4000/api
 */
export const API_URL = Platform.select({
    ios: 'http://localhost:5000/api',
    android: 'http://10.0.2.2:5000/api',
    default: 'http://localhost:5000/api',
});

export const Config = {
    API_URL,
    GEMINI_API_KEY: process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '',
};

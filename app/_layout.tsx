import VerticalNavBar from '@/components/VerticalNavBar';
import { Stack, usePathname } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { VitalsProvider } from '../context/AppVitalsContext';

export default function RootLayout() {
  const pathname = usePathname();
  const isLoginPage = pathname === '/' || pathname === '/index';
  return (
    <VitalsProvider>
      <View style={{ flex: 1, flexDirection: 'column' }}>
        <View style={{ flex: 1 }}>
          <Stack screenOptions={{ headerShown: false }} />
        </View>
        {!isLoginPage && <VerticalNavBar />}
      </View>
    </VitalsProvider>
  );
}

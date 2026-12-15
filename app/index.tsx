import { API_URL } from '@/constants/Config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function LoginScreen() {
  const router = useRouter();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [userData, setUserData] = useState<any>(null);

  const params = useLocalSearchParams();

  useFocusEffect(
    useCallback(() => {
      const checkLogin = async () => {
        // Check if logout param is present (handle string or array)
        const isLogout = params.logout === 'true' || (Array.isArray(params.logout) && params.logout[0] === 'true');

        if (isLogout) {
          await AsyncStorage.removeItem('user');
          setUserData(null);
          return;
        }

        try {
          // Add delay to prevent race conditions
          await new Promise(resolve => setTimeout(resolve, 500));
          const userStr = await AsyncStorage.getItem('user');
          if (userStr) {
            router.replace('/(tabs)/home');
          }
        } catch (e) {
          console.error('Auto-login error:', e);
        }
      };
      checkLogin();
    }, [params.logout])
  );

  const handleSendOtp = async () => {
    if (phoneNumber.length < 8) {
      Alert.alert('Erreur', 'Veuillez entrer un numéro de téléphone valide.');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: phoneNumber,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setUserData(data.user);
        setStep('otp');
        Alert.alert('Code envoyé', 'Utilisez le code 123456 pour la démo.');
      } else {
        Alert.alert('Erreur', 'Numéro non reconnu. Veuillez vous inscrire.');
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de se connecter au serveur.');
    }
  };

  const handleLogin = async () => {
    if (otp === '123456') {
      if (userData) {
        await AsyncStorage.setItem('user', JSON.stringify(userData));
      }
      router.push('/(tabs)/home');
    } else {
      Alert.alert('Erreur', 'Code OTP incorrect. Essayez 123456.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.illustrationContainer}>
          <Text style={styles.illustrationText}>🩺</Text>
        </View>
        <Text style={styles.title}>Fagaaru Vital</Text>
        <Text style={styles.subtitle}>Votre santé, à portée de main.</Text>
        {step === 'phone' ? (
          <>
            <TextInput
              style={styles.input}
              placeholder="Numéro de téléphone"
              keyboardType="phone-pad"
              placeholderTextColor="#9CA3AF"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
            />
            <TouchableOpacity style={[styles.button, { backgroundColor: '#2ED8B6' }]} onPress={handleSendOtp}>
              <Text style={styles.buttonText}>Envoyer le code</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/register')}>
              <Text style={styles.linkText}>Pas de compte ? S'inscrire</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TextInput
              style={styles.input}
              placeholder="Code OTP"
              keyboardType="number-pad"
              placeholderTextColor="#9CA3AF"
              value={otp}
              onChangeText={setOtp}
            />
            <TouchableOpacity style={[styles.button, { backgroundColor: '#2ED8B6' }]} onPress={handleLogin}>
              <Text style={styles.buttonText}>Connexion</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setStep('phone'); setOtp(''); }}>
              <Text style={styles.linkText}>Changer de numéro</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 24,
  },
  illustrationContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  illustrationText: {
    fontSize: 80,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 32,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 0,
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  linkText: {
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 24,
    fontWeight: '500',
  },
}); 
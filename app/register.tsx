import { API_URL } from '@/constants/Config';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// Signup Screen
export default function SignupScreen() {
    const router = useRouter();
    const [prenom, setPrenom] = useState('');
    const [nom, setNom] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [age, setAge] = useState('');
    const [region, setRegion] = useState('');

    const handleRegister = async () => {
        if (!prenom.trim() || !nom.trim() || phoneNumber.length < 8 || !age || !region) {
            Alert.alert('Erreur', 'Veuillez remplir tous les champs.');
            return;
        }

        try {
            const response = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    prenom,
                    nom,
                    phone: phoneNumber,
                    age,
                    region
                }),
            });

            const data = await response.json();
            if (data.success) {
                Alert.alert('Succès', 'Inscription réussie ! Veuillez vous connecter.');
                router.push('/');
            } else {
                Alert.alert('Erreur', 'Erreur lors de l\'inscription.');
            }
        } catch (error) {
            Alert.alert('Erreur', 'Impossible de se connecter au serveur.');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.illustrationContainer}>
                    <Text style={styles.illustrationText}>📝</Text>
                </View>
                <Text style={styles.title}>Inscription</Text>
                <Text style={styles.subtitle}>Créez votre compte Fagaaru Vital</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Prénom"
                    placeholderTextColor="#9CA3AF"
                    value={prenom}
                    onChangeText={setPrenom}
                    autoCapitalize="words"
                />
                <TextInput
                    style={styles.input}
                    placeholder="Nom"
                    placeholderTextColor="#9CA3AF"
                    value={nom}
                    onChangeText={setNom}
                    autoCapitalize="words"
                />
                <TextInput
                    style={styles.input}
                    placeholder="Numéro de téléphone"
                    keyboardType="phone-pad"
                    placeholderTextColor="#9CA3AF"
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Âge"
                    keyboardType="number-pad"
                    placeholderTextColor="#9CA3AF"
                    value={age}
                    onChangeText={setAge}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Région (ex: Dakar, Thiès)"
                    placeholderTextColor="#9CA3AF"
                    value={region}
                    onChangeText={setRegion}
                />

                <TouchableOpacity style={[styles.button, { backgroundColor: '#2ED8B6' }]} onPress={handleRegister}>
                    <Text style={styles.buttonText}>S'inscrire</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => router.push('/')}>
                    <Text style={styles.linkText}>Déjà un compte ? Se connecter</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    content: {
        paddingHorizontal: 24,
        paddingTop: 40,
        paddingBottom: 40,
    },
    illustrationContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    illustrationText: {
        fontSize: 60,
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

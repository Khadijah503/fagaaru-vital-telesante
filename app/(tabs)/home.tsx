import { ThemedText } from '@/components/ThemedText';
import { Colors } from '@/constants/Colors';
import { useVitals } from '@/hooks/useAppVitals';
import { getBpStatus, getBpmStatus, getSpo2Status, getTempStatus } from '@/utils/vitalsHelpers';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Insight, useSmartInsights } from '@/hooks/useSmartInsights';

type VitalSignProps = {
    icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
    label: string;
    value: string;
    color: string;
    indication: string;
};

const VitalSign = ({ icon, label, value, color, indication }: VitalSignProps) => (
    <View style={styles.vitalSign}>
        <MaterialCommunityIcons name={icon} size={24} color={color} />
        <Text style={styles.vitalValue}>{value}</Text>
        <Text style={styles.vitalLabel}>{label}</Text>
        <Text style={[styles.vitalIndication, { color }]}>{indication}</Text>
    </View>
);

const InsightCard = ({ insight, onPress }: { insight: Insight, onPress: (route: string) => void }) => {
    const getColors = (type: string) => {
        switch (type) {
            case 'alert': return { bg: '#FEF2F2', border: '#FECACA', text: '#DC2626', icon: '#EF4444' };
            case 'warning': return { bg: '#FFFBEB', border: '#FDE68A', text: '#D97706', icon: '#F59E0B' };
            case 'medibot': return { bg: '#EFF6FF', border: '#BFDBFE', text: '#2563EB', icon: '#3B82F6' };
            default: return { bg: '#F3F4F6', border: '#E5E7EB', text: '#4B5563', icon: '#6B7280' };
        }
    };
    const colors = getColors(insight.type);

    return (
        <TouchableOpacity
            style={[styles.insightCard, { backgroundColor: colors.bg, borderColor: colors.border }]}
            onPress={() => insight.action && onPress(insight.action.route)}
            disabled={!insight.action}
        >
            <View style={[styles.iconCircle, { backgroundColor: colors.icon }]}>
                <MaterialCommunityIcons name={insight.icon as any} size={24} color="#fff" />
            </View>
            <View style={styles.insightContent}>
                <Text style={[styles.insightTitle, { color: colors.text }]}>{insight.title}</Text>
                <Text style={styles.insightMessage}>{insight.message}</Text>
                {insight.action && (
                    <Text style={[styles.insightAction, { color: colors.text }]}>
                        {insight.action.label} <Ionicons name="arrow-forward" size={12} />
                    </Text>
                )}
            </View>
        </TouchableOpacity>
    );
};

export default function HomeScreen() {
    const router = useRouter();
    const { temp, bpm, spo2, systolic, diastolic, user, envTemp } = useVitals();
    const insights = useSmartInsights(user, { temp, bpm, spo2 });
    const [profileImage, setProfileImage] = useState<string | null>(null);

    useFocusEffect(
        useCallback(() => {
            const loadProfileImage = async () => {
                try {
                    const userStr = await AsyncStorage.getItem('user');
                    if (userStr) {
                        const userData = JSON.parse(userStr);
                        setProfileImage(userData.profileImage || null);
                    }
                } catch (error) {
                    console.error('Error loading profile image:', error);
                }
            };
            loadProfileImage();
        }, [])
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Accueil</Text>
            </View>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.greetingCard}>
                    {profileImage && (
                        <View style={styles.profileImageContainer}>
                            <Image
                                source={{ uri: profileImage }}
                                style={styles.profileImage}
                            />
                        </View>
                    )}
                    <ThemedText type="title" style={[styles.title, { marginTop: profileImage ? 8 : 10 }]}>{user?.name || 'Fatou'}</ThemedText>
                    <ThemedText style={styles.phone}>{user?.phone || '77 000 00 00'}</ThemedText>
                    {user?.region && (
                        <ThemedText style={styles.contextInfo}>
                            📍 {user.region} • 👤 {user.age} ans • 🌡️ Ext: {envTemp}°C
                        </ThemedText>
                    )}
                </View>
                {/*                 <ThemedText style={styles.subtitle}>Voici votre bilan de santé</ThemedText>
 */}
                <View style={styles.vitalsContainer}>
                    <VitalSign
                        icon="heart-pulse"
                        label="Fréquence cardiaque"
                        value={bpm + " BPM"}
                        {...getBpmStatus(bpm)}
                    />
                    <VitalSign
                        icon="thermometer"
                        label="Température"
                        value={temp.toFixed(1) + "°C"}
                        {...getTempStatus(temp)}
                    />
                    <VitalSign
                        icon="water-percent"
                        label="SpO₂"
                        value={spo2 + "%"}
                        {...getSpo2Status(spo2)}
                    />
                    <VitalSign
                        icon="heart-pulse"
                        label="Tension"
                        value={systolic + "/" + diastolic}
                        {...getBpStatus(systolic, diastolic)}
                    />
                </View>

                <View style={styles.actionsContainer}>
                    <Text style={styles.sectionTitle}>Assistant Fagaaru</Text>
                    {insights.map(insight => (
                        <InsightCard
                            key={insight.id}
                            insight={insight}
                            onPress={(route) => router.push(route as any)}
                        />
                    ))}
                </View>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 60,
        backgroundColor: '#fff',
    },
    header: {
        width: '100%',
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 48,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        zIndex: 10,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.text,
        textAlign: 'center',
        letterSpacing: 0.5,
    },
    content: {
        padding: 20,
        paddingTop: 16,
    },
    scrollContent: {
        padding: 20,
        paddingTop: 16,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 8,
        color: Colors.text,
    },
    subtitle: {
        fontSize: 18,
        color: '#7f8c8d',
        marginBottom: 30,
    },
    phone: {
        fontSize: 16,
        color: Colors.light.tint,
        marginBottom: 8,
        fontWeight: '600',
    },
    contextInfo: {
        fontSize: 14,
        color: '#546E7A', // Darker text for better contrast on light blue
        marginBottom: 5,
        textAlign: 'center',
    },
    vitalsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30,
        flexWrap: 'wrap',
    },
    vitalSign: {
        width: '23%',
        alignItems: 'center',
        backgroundColor: Colors.white,
        borderRadius: 12,
        paddingVertical: 8,
        paddingHorizontal: 4,
        marginHorizontal: 1,
        shadowColor: '#e6fcf7',
        shadowOffset: { width: -1, height: -1 },
        shadowOpacity: 0.5,
        shadowRadius: 4,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#f3f3f3',
        minHeight: 100,
    },
    vitalValue: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.text,
        marginTop: 4,
        textAlign: 'center',
    },
    vitalLabel: {
        fontSize: 10,
        color: Colors.text,
        marginTop: 2,
        textAlign: 'center',
    },
    vitalIndication: {
        fontSize: 8,
        marginTop: 2,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    actionsContainer: {
        marginTop: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 15,
        marginLeft: 4,
    },
    insightCard: {
        flexDirection: 'row',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        alignItems: 'flex-start',
    },
    iconCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    insightContent: {
        flex: 1,
    },
    insightTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    insightMessage: {
        fontSize: 14,
        color: '#4B5563',
        marginBottom: 8,
        lineHeight: 20,
    },
    insightAction: {
        fontSize: 14,
        fontWeight: '600',
    },
    profileImageContainer: {
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 12,
    },
    profileImage: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 3,
        borderColor: Colors.light.tint,
    },
    greetingCard: {
        backgroundColor: '#E0F7FA', // Light cyan/blue background
        borderRadius: 20,
        padding: 20,
        marginBottom: 20,
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
        width: '100%',
    },
}); 
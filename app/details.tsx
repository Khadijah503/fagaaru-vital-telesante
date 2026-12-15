import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Image } from 'react-native';
import { Stack, useRouter } from 'expo-router';

// Pour de vraies icônes, installez: npm install @expo/vector-icons
// et importez-les, par ex: import { Ionicons } from '@expo/vector-icons';
// Pour l'instant, on utilise des emojis.
const serviceIcons: { [key: string]: string } = {
  hospital: '🏥',
  medicines: '💊',
  ambulance: '🚑',
  health: '❤️‍🩹',
};

const services = [
  { id: '1', title: 'Hôpital', icon: 'hospital', color: '#E0F2FE' },
  { id: '2', title: 'Médicaments', icon: 'medicines', color: '#E0F2F1' },
  { id: '3', title: 'Ambulance', icon: 'ambulance', color: '#FEE2E2' },
  { id: '4', title: 'Santé', icon: 'health', color: '#FEF3C7' },
];

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* En-tête */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerGreeting}>Welcome</Text>
            <Text style={styles.headerName}>Donna Troy</Text>
          </View>
          <Image
            source={{ uri: 'https://i.pravatar.cc/150?u=a042581f4e29026704d' }}
            style={styles.profileImage}
          />
        </View>

        {/* Carte Promo */}
        <View style={styles.promoCard}>
          <Image
            source={{ uri: 'https://i.pravatar.cc/150?u=a042581f4e29026704e' }}
            style={styles.doctorImage}
          />
          <View style={styles.promoTextContainer}>
            <Text style={styles.promoTitle}>Consultation gratuite</Text>
            <Text style={styles.promoSubtitle}>pour les nouveaux utilisateurs</Text>
            <TouchableOpacity style={styles.promoButton}>
              <Text style={styles.promoButtonText}>Trouver un médecin</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Services */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nos Services</Text>
          <View style={styles.servicesGrid}>
            {services.map(service => (
              <TouchableOpacity key={service.id} style={styles.serviceCard}>
                <View style={[styles.serviceIconContainer, { backgroundColor: service.color }]}>
                  <Text style={styles.serviceIcon}>{serviceIcons[service.icon]}</Text>
                </View>
                <Text style={styles.serviceTitle}>{service.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        {/* Rendez-vous */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Rendez-vous</Text>
            <View style={styles.appointmentCard}>
                <View style={styles.appointmentInfo}>
                    <Text style={styles.appointmentTime}>08:00 - 09:00</Text>
                    <Text style={styles.appointmentDate}>Mer. Juin 20</Text>
                </View>
                <View style={styles.appointmentDoctor}>
                    <Image source={{ uri: 'https://i.pravatar.cc/150?u=a042581f4e29026704f' }} style={styles.doctorAvatar} />
                    <Text style={styles.doctorName}>Dr. Indah Kusumningrum</Text>
                </View>
            </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 40,
        paddingBottom: 20,
    },
    headerGreeting: {
        fontSize: 16,
        color: '#6B7280',
    },
    headerName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1F2937',
    },
    profileImage: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    promoCard: {
        backgroundColor: '#E0F2FE',
        borderRadius: 16,
        marginHorizontal: 24,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
    },
    doctorImage: {
        width: 80,
        height: 100,
        borderRadius: 12,
        marginRight: 16,
    },
    promoTextContainer: {
        flex: 1,
    },
    promoTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1E40AF',
    },
    promoSubtitle: {
        fontSize: 14,
        color: '#1D4ED8',
        marginVertical: 4,
    },
    promoButton: {
        backgroundColor: '#3B82F6',
        borderRadius: 8,
        paddingVertical: 8,
        paddingHorizontal: 12,
        alignSelf: 'flex-start',
        marginTop: 8,
    },
    promoButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    section: {
        marginTop: 24,
        paddingHorizontal: 24,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 16,
    },
    servicesGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    serviceCard: {
        alignItems: 'center',
        width: '22%',
    },
    serviceIconContainer: {
        width: 60,
        height: 60,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    serviceIcon: {
        fontSize: 24,
    },
    serviceTitle: {
        fontSize: 12,
        color: '#374151',
        fontWeight: '500',
    },
    appointmentCard: {
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    appointmentInfo: {
        
    },
    appointmentTime: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#EF4444',
    },
    appointmentDate: {
        fontSize: 14,
        color: '#6B7280',
    },
    appointmentDoctor: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    doctorAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 8,
    },
    doctorName: {
        fontSize: 14,
        fontWeight: '500',
        color: '#1F2937',
    },
}); 
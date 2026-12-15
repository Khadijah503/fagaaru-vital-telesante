import DiseaseCard from '@/components/epidemic-prevention/DiseaseCard';
import { Colors } from '@/constants/Colors';
import diseasesData from '@/data/epidemic-diseases.json';
import { getEpidemicStats } from '@/services/epidemicService';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

export default function EpidemicPreventionScreen() {
  const router = useRouter();
  const [diseases, setDiseases] = useState(diseasesData.diseases);

  useEffect(() => {
    // API temporairement désactivée pour éviter les erreurs réseau
    // loadStats();
  }, []);

  const loadStats = async () => {
    const stats = await getEpidemicStats();
    if (stats.length > 0) {
      const updatedDiseases = diseasesData.diseases.map(d => {
        const diseaseStats = stats.find(s => s.disease === d.id);
        if (diseaseStats) {
          // Mapper la sévérité string vers number pour DiseaseCard
          // low -> 1, moderate -> 2, high -> 3, critical -> 4
          let severityLevel = 1;
          switch (diseaseStats.severity) {
            case 'low': severityLevel = 1; break;
            case 'moderate': severityLevel = 2; break;
            case 'high': severityLevel = 3; break;
            case 'critical': severityLevel = 4; break;
          }
          return { ...d, severity: severityLevel };
        }
        return d;
      });
      setDiseases(updatedDiseases);
    }
  };

  const handleDiseasePress = (diseaseId: string) => {
    router.push(`/(tabs)/epidemic-prevention/${diseaseId}` as any);
  };

  return (
    <View style={styles.container}>
      {/* Header fixe avec fond coloré */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000000" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>
            Epidémies
          </Text>
          <Text style={styles.headerSubtitle}>
            Informations, prévention et gestes protecteurs
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Espace vide pour compenser le header */}
        <View style={{ height: 190 }} />

        {/* Section Galerie des maladies */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Maladies Épidémiques à Connaître</Text>
          <Text style={styles.sectionSubtitle}>
            Cliquez sur une maladie pour découvrir ses symptômes, modes de transmission et mesures de prévention
          </Text>

          <View style={styles.diseasesGrid}>
            {diseases.map((disease) => (
              <DiseaseCard
                key={disease.id}
                disease={disease}
                onPress={() => handleDiseasePress(disease.id)}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    position: 'absolute',
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#f5f5f5',
    paddingTop: 100, // Réduit de 40 à 50
    paddingBottom: 16, // Réduit de 24 à 16
    paddingHorizontal: 5,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    zIndex: 1000,
    // Ombre subtile
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  backButton: {
    position: 'absolute',
    top: 55, // Ajusté pour correspondre au nouveau paddingTop
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    zIndex: 1001,
  },
  headerContent: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5, // Réduit de 10 à 5
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 6,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(0, 0, 0, 0.9)',
    textAlign: 'center',
    lineHeight: 18,
  },
  content: {
    padding: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  introCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  introIconContainer: {
    marginBottom: 16,
  },
  introText: {
    paddingHorizontal: 10,
    fontSize: 16,
    color: Colors.text,
    textAlign: 'center',
    lineHeight: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  diseasesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
});
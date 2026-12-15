import AnimatedHandWash from '@/components/AnimatedHandWash';
import MaskTutorial from '@/components/MaskTutorial';
import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function VisualGuideScreen() {
  const router = useRouter();
  const { measureId, tutorialId } = useLocalSearchParams<{ measureId?: string; tutorialId?: string }>();

  const getTutorialComponent = () => {
    const id = tutorialId || measureId;

    switch (id) {
      case 'mask':
        return <MaskTutorial />;
      case 'hand_wash':
        return <AnimatedHandWash />;
      case 'disinfection':
        return (
          <View style={styles.tutorialContainer}>
            <Text style={styles.title}>Désinfection des surfaces</Text>
            <View style={styles.content}>
              <Ionicons name="water" size={80} color={Colors.primary} />
              <Text style={styles.description}>
                Utilisez des produits désinfectants approuvés. Nettoyez les surfaces fréquemment touchées comme les poignées de porte, les interrupteurs et les téléphones.
              </Text>
              <View style={styles.productList}>
                <Text style={styles.productTitle}>Produits recommandés:</Text>
                <Text style={styles.productItem}>• Eau de Javel diluée</Text>
                <Text style={styles.productItem}>• Alcool à 70%</Text>
                <Text style={styles.productItem}>• Désinfectants à base d'ammonium quaternaire</Text>
              </View>
            </View>
          </View>
        );
      case 'symptoms':
        return (
          <View style={styles.tutorialContainer}>
            <Text style={styles.title}>Reconnaître les symptômes</Text>
            <View style={styles.content}>
              <View style={styles.symptomCard}>
                <Text style={styles.symptomTitle}>Symptômes normaux</Text>
                <Text style={styles.symptomText}>• Fatigue légère</Text>
                <Text style={styles.symptomText}>• Éternuements occasionnels</Text>
                <Text style={styles.symptomText}>• Nez qui coule</Text>
              </View>
              <View style={[styles.symptomCard, styles.symptomCardAlert]}>
                <Text style={[styles.symptomTitle, styles.symptomTitleAlert]}>Symptômes alarmants</Text>
                <Text style={styles.symptomText}>• Fièvre persistante (>38°C)</Text>
                <Text style={styles.symptomText}>• Toux sèche continue</Text>
                <Text style={styles.symptomText}>• Difficultés respiratoires</Text>
                <Text style={styles.symptomText}>• Perte de goût/odorat</Text>
                <Text style={styles.alertText}>⚠️ Consultez un médecin immédiatement</Text>
              </View>
            </View>
          </View>
        );
      default:
        return (
          <View style={styles.tutorialContainer}>
            <Text style={styles.title}>Tutoriel</Text>
            <Text style={styles.description}>Sélectionnez un tutoriel pour commencer</Text>
          </View>
        );
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tutoriel visuel</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {getTutorialComponent()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  scrollContent: {
    padding: 20,
  },
  tutorialContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  content: {
    alignItems: 'center',
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  productList: {
    width: '100%',
    marginTop: 20,
    padding: 16,
    backgroundColor: Colors.secondary,
    borderRadius: 12,
  },
  productTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  productItem: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
    lineHeight: 24,
  },
  symptomCard: {
    width: '100%',
    padding: 20,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  symptomCardAlert: {
    backgroundColor: '#fff5f5',
    borderColor: '#ff6b6b',
  },
  symptomTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
  },
  symptomTitleAlert: {
    color: '#ff6b6b',
  },
  symptomText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
    lineHeight: 24,
  },
  alertText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ff6b6b',
    marginTop: 12,
    textAlign: 'center',
  },
});


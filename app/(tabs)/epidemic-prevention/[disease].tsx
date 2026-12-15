import DiseaseHeader from '@/components/epidemic-prevention/DiseaseHeader';
import PreventionMeasureComponent from '@/components/epidemic-prevention/PreventionMeasure';
import SymptomCard from '@/components/epidemic-prevention/SymptomCard';
import { Colors } from '@/constants/Colors';
import diseasesData from '@/data/epidemic-diseases.json';
import { getEpidemicStatsByDisease } from '@/services/epidemicService';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function DiseaseDetailScreen() {
  const router = useRouter();
  const { disease: diseaseId } = useLocalSearchParams<{ disease: string }>();

  const staticDiseaseData = diseasesData.diseases.find((d) => d.id === diseaseId);
  const [disease, setDisease] = useState<any>(staticDiseaseData);
  const [preventionMeasures, setPreventionMeasures] = useState(
    staticDiseaseData?.preventionMeasures || { individual: [], collective: [] }
  );

  useEffect(() => {
    if (diseaseId) {
      loadEpidemicStats();
    }
  }, [diseaseId]);

  const loadEpidemicStats = async () => {
    const stats = await getEpidemicStatsByDisease(diseaseId);
    if (stats && staticDiseaseData) {
      // Fusionner les données statiques avec les stats dynamiques
      setDisease({
        ...staticDiseaseData,
        epidemicStats: {
          ...stats,
          // S'assurer que regionalDistribution est parsé si c'est une string (cas de l'API parfois)
          regionalDistribution: typeof stats.regionalDistribution === 'string'
            ? JSON.parse(stats.regionalDistribution)
            : stats.regionalDistribution
        }
      });
    }
  };

  if (!disease) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Maladie non trouvée</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleMeasureToggle = (type: 'individual' | 'collective', index: number) => {
    const newMeasures = { ...preventionMeasures };
    if (type === 'individual') {
      newMeasures.individual[index].checked = !newMeasures.individual[index].checked;
    } else {
      // Les mesures collectives ne sont pas checkables
      return;
    }
    setPreventionMeasures(newMeasures);
  };

  const calculateProtectionLevel = () => {
    const checkedCount = preventionMeasures.individual.filter((m) => m.checked).length;
    const totalCount = preventionMeasures.individual.length;
    return Math.round((checkedCount / totalCount) * 100);
  };

  const handleCallEmergency = (phone: string) => {
    Alert.alert('Appeler', `Voulez-vous appeler ${phone} ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Appeler', onPress: () => console.log('Appeler:', phone) },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Section avec la couleur de la maladie */}
      <View style={[styles.diseaseColorSection, { backgroundColor: '#f5f5f5' }]}>
        <DiseaseHeader
          name={disease.name}
          scientificName={disease.scientificName}
          icon={disease.icon}
          color={Colors.primary}
          onBack={() => router.back()}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Section 1: Aperçu & Transmission */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Aperçu & Transmission</Text>
          <View style={styles.transmissionCard}>
            <Text style={styles.transmissionDescription}>{disease.transmission.description}</Text>
            <View style={styles.transmissionModes}>
              <Text style={styles.transmissionLabel}>Modes de transmission :</Text>
              <View style={styles.modesContainer}>
                {disease.transmission.modes.map((mode: string, index: number) => (
                  <View key={index} style={styles.modeTag}>
                    <Text style={styles.modeText}>
                      {mode === 'airborne' && '✈️ Air'}
                      {mode === 'droplets' && '😷 Gouttelettes'}
                      {mode === 'contact' && '🤝 Contact'}
                      {mode === 'vector' && '🦟 Vecteur'}
                      {mode === 'mosquito' && '🦟 Moustique'}
                      {mode === 'water' && '💧 Eau'}
                      {mode === 'food' && '🍽️ Aliments'}
                      {mode === 'fecal-oral' && '🚽 Fécal-oral'}
                      {mode === 'body-fluids' && '🩸 Fluides corporels'}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Section 2: Symptômes Principaux */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>🤒</Text>
            <Text style={styles.sectionTitle}>Symptômes Principaux</Text>
          </View>
          {disease.symptoms.map((symptom: any, index: number) => (
            <SymptomCard
              key={index}
              symptom={{
                ...symptom,
                severity: symptom.severity as 'low' | 'moderate' | 'high' | 'critical',
              }}
            />
          ))}
        </View>

        {/* Section 3: Mesures de Prévention */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>🛡️</Text>
            <Text style={styles.sectionTitle}>Mesures de Protection</Text>
          </View>

          {/* Barre de progression */}
          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Niveau de protection</Text>
              <Text style={styles.progressPercentage}>{calculateProtectionLevel()}%</Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View
                style={[
                  styles.progressBar,
                  { width: `${calculateProtectionLevel()}%`, backgroundColor: Colors.primary },
                ]}
              />
            </View>
          </View>

          {/* Protection individuelle */}
          <Text style={styles.subsectionTitle}>Protection individuelle</Text>
          <View style={styles.measuresGrid}>
            {preventionMeasures.individual.map((measure: any, index: number) => (
              <PreventionMeasureComponent
                key={index}
                measure={{
                  ...measure,
                  importance: measure.importance as 'low' | 'medium' | 'high',
                }}
                onToggle={() => handleMeasureToggle('individual', index)}
                showCheckbox={true}
              />
            ))}
          </View>

          {/* Protection collective */}
          <Text style={[styles.subsectionTitle, { marginTop: 12 }]}>Protection collective</Text>
          <View style={styles.measuresGrid}>
            {preventionMeasures.collective.map((measure: any, index: number) => (
              <PreventionMeasureComponent
                key={index}
                measure={{
                  ...measure,
                  importance: measure.importance as 'low' | 'medium' | 'high',
                }}
                showCheckbox={false}
              />
            ))}
          </View>
        </View>

        {/* Section 4: Que faire en cas de suspicion */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>🚨</Text>
            <Text style={styles.sectionTitle}>Que faire en cas de suspicion ?</Text>
          </View>
          {disease.actionSteps.map((step: any, index: number) => (
            <TouchableOpacity
              key={index}
              style={styles.actionStepCard}
            >
              <View style={[styles.stepNumber, { backgroundColor: Colors.primary }]}>
                <Text style={styles.stepNumberText}>{step.step}</Text>
              </View>
              <View style={styles.stepContent}>
                <View style={styles.stepHeader}>
                  <Text style={styles.stepIcon}>{step.icon}</Text>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                </View>
                <Text style={styles.stepDescription}>{step.description}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Section 5: Ressources & Contacts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>📞</Text>
            <Text style={styles.sectionTitle}>Ressources & Contacts</Text>
          </View>

          <View style={styles.resourcesCard}>
            <View style={styles.resourceItem}>
              <Ionicons name="medical" size={24} color={Colors.primary} />
              <View style={styles.resourceText}>
                <Text style={styles.resourceTitle}>Centres de dépistage</Text>
                <Text style={styles.resourceDescription}>{disease.resources.testingCenters}</Text>
              </View>
            </View>

            <View style={styles.resourceItem}>
              <Ionicons name="medical" size={24} color={Colors.primary} />
              <View style={styles.resourceText}>
                <Text style={styles.resourceTitle}>Centres de vaccination</Text>
                <Text style={styles.resourceDescription}>{disease.resources.vaccinationCenters}</Text>
              </View>
            </View>

            <View style={styles.resourceItem}>
              <Ionicons name="call" size={24} color={Colors.primary} />
              <View style={styles.resourceText}>
                <Text style={styles.resourceTitle}>Assistance</Text>
                <Text style={styles.resourceDescription}>{disease.resources.assistance}</Text>
              </View>
            </View>
          </View>

          {/* Contacts d'urgence */}
          <Text style={styles.emergencyTitle}>Contacts d&apos;urgence</Text>
          <View style={styles.emergencyGrid}>
            {disease.emergencyContacts.map((contact: any, index: number) => (
              <TouchableOpacity
                key={index}
                style={styles.emergencyCard}
                onPress={() => handleCallEmergency(contact.phone)}
              >
                <View style={[styles.emergencyIcon, { backgroundColor: `${Colors.primary}20` }]}>
                  <Ionicons name="call" size={20} color={Colors.primary} />
                </View>
                <View style={styles.emergencyContent}>
                  <Text style={styles.emergencyName}>{contact.name}</Text>
                  <Text style={styles.emergencyPhone}>{contact.phone}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Section 6: Statistiques Épidémiologiques */}
        {disease.epidemicStats && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>📊</Text>
              <Text style={styles.sectionTitle}>Statistiques Épidémiologiques</Text>
            </View>

            {/* Cartes de statistiques */}
            <View style={styles.statsGrid}>
              <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
                <Text style={styles.statIcon}>📈</Text>
                <Text style={styles.statValue}>{disease.epidemicStats.totalCases.toLocaleString()}</Text>
                <Text style={styles.statLabel}>Cas totaux</Text>
              </View>

              <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
                <Text style={styles.statIcon}>⚠️</Text>
                <Text style={styles.statValue}>{disease.epidemicStats.activeCases.toLocaleString()}</Text>
                <Text style={styles.statLabel}>Cas actifs</Text>
              </View>

              <View style={[styles.statCard, { backgroundColor: '#E8F5E9' }]}>
                <Text style={styles.statIcon}>✅</Text>
                <Text style={styles.statValue}>{disease.epidemicStats.recovered.toLocaleString()}</Text>
                <Text style={styles.statLabel}>Guéris</Text>
              </View>

              <View style={[styles.statCard, { backgroundColor: '#FFEBEE' }]}>
                <Text style={styles.statIcon}>💔</Text>
                <Text style={styles.statValue}>{disease.epidemicStats.deaths.toLocaleString()}</Text>
                <Text style={styles.statLabel}>Décès</Text>
              </View>
            </View>

            {/* Gravité et Tendance */}
            <View style={styles.severityTrendContainer}>
              <View style={styles.severityContainer}>
                <Text style={styles.severityLabel}>Niveau de gravité</Text>
                <View style={[
                  styles.severityBadge,
                  {
                    backgroundColor:
                      disease.epidemicStats.severity === 'low' ? '#4CAF50' :
                        disease.epidemicStats.severity === 'moderate' ? '#FF9800' :
                          disease.epidemicStats.severity === 'high' ? '#F44336' :
                            '#B71C1C'
                  }
                ]}>
                  <Text style={styles.severityText}>
                    {disease.epidemicStats.severity === 'low' ? 'Faible' :
                      disease.epidemicStats.severity === 'moderate' ? 'Modéré' :
                        disease.epidemicStats.severity === 'high' ? 'Élevé' :
                          'Critique'}
                  </Text>
                </View>
              </View>

              <View style={styles.trendContainer}>
                <Text style={styles.trendLabel}>Tendance</Text>
                <View style={styles.trendBadge}>
                  <Text style={styles.trendIcon}>
                    {disease.epidemicStats.trend === 'increasing' ? '↗️' :
                      disease.epidemicStats.trend === 'stable' ? '→' :
                        '↘️'}
                  </Text>
                  <Text style={styles.trendText}>
                    {disease.epidemicStats.trend === 'increasing' ? 'En hausse' :
                      disease.epidemicStats.trend === 'stable' ? 'Stable' :
                        'En baisse'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Répartition régionale */}
            <View style={styles.regionalSection}>
              <Text style={styles.regionalTitle}>Répartition par région</Text>
              {disease.epidemicStats.regionalDistribution.map((region: any, index: number) => {
                const maxCases = Math.max(...disease.epidemicStats.regionalDistribution.map((r: any) => r.cases));
                const percentage = (region.cases / maxCases) * 100;

                return (
                  <View key={index} style={styles.regionalItem}>
                    <View style={styles.regionalHeader}>
                      <Text style={styles.regionalName}>{region.region}</Text>
                      <Text style={styles.regionalCases}>{region.cases.toLocaleString()} cas</Text>
                    </View>
                    <View style={styles.regionalBarContainer}>
                      <View
                        style={[
                          styles.regionalBar,
                          { width: `${percentage}%`, backgroundColor: Colors.primary }
                        ]}
                      />
                    </View>
                  </View>
                );
              })}
            </View>

            {/* Dernière mise à jour */}
            <Text style={styles.lastUpdated}>
              Dernière mise à jour : {new Date(disease.epidemicStats.lastUpdated).toLocaleDateString('fr-FR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </Text>
          </View>
        )}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  diseaseColorSection: {
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  errorText: {
    fontSize: 18,
    color: Colors.text,
    textAlign: 'center',
    marginTop: 100,
  },
  backLink: {
    fontSize: 16,
    color: Colors.primary,
    textAlign: 'center',
    marginTop: 20,
  },
  content: {
    padding: 16,
    paddingBottom: 30,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionIcon: {
    fontSize: 20,
    marginRight: 6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  transmissionCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  transmissionDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  transmissionModes: {
    marginTop: 8,
  },
  transmissionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 6,
  },
  modesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  modeTag: {
    backgroundColor: Colors.secondary,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  modeText: {
    fontSize: 12,
    color: Colors.text,
  },
  progressCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  progressPercentage: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
    marginTop: 6,
  },
  actionStepCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  stepContent: {
    flex: 1,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  stepIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  stepDescription: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  resourcesCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  resourceItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  resourceText: {
    flex: 1,
    marginLeft: 12,
  },
  resourceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  resourceDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  emergencyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
    marginTop: 8,
  },
  emergencyCard: {
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    marginBottom: 0,
    width: '48%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  emergencyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emergencyContent: {
    flex: 1,
    alignItems: 'center',
  },
  emergencyName: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 3,
    textAlign: 'center',
  },
  emergencyPhone: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
    textAlign: 'center',
  },
  alertCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  alertContent: {
    flex: 1,
    marginLeft: 12,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  alertText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  measuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  emergencyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  // Epidemic Statistics Styles
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 6,
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  severityTrendContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 10,
  },
  severityContainer: {
    flex: 1,
  },
  severityLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 6,
  },
  severityBadge: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  severityText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  trendContainer: {
    flex: 1,
  },
  trendLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 6,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  trendIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  trendText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  regionalSection: {
    marginTop: 8,
  },
  regionalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  regionalItem: {
    marginBottom: 12,
  },
  regionalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  regionalName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  regionalCases: {
    fontSize: 14,
    color: '#666',
  },
  regionalBarContainer: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  regionalBar: {
    height: '100%',
    borderRadius: 4,
  },
  lastUpdated: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 16,
    fontStyle: 'italic',
  },
});


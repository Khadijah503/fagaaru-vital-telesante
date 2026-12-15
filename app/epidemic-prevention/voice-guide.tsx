import { Colors } from '@/constants/Colors';
import { useVoiceGuide } from '@/hooks/useVoiceGuide';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function VoiceGuideScreen() {
  const router = useRouter();
  const voiceGuide = useVoiceGuide();

  useEffect(() => {
    // Démarrer automatiquement le guide vocal
    voiceGuide.startVoiceGuide();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Guide vocal complet</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.guideContainer}>
          <View style={styles.iconContainer}>
            <Ionicons name="volume-high" size={80} color={Colors.primary} />
          </View>

          <Text style={styles.title}>Guide de prévention épidémique</Text>
          <Text style={styles.subtitle}>
            Écoutez attentivement les instructions pour une prévention efficace
          </Text>

          <View style={styles.stepsContainer}>
            {voiceGuide.steps.map((step, index) => (
              <View
                key={step.id}
                style={[
                  styles.stepCard,
                  index === voiceGuide.currentStep && styles.stepCardActive,
                  index < voiceGuide.currentStep && styles.stepCardCompleted,
                ]}
              >
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{step.id}</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                  {index === voiceGuide.currentStep && (
                    <View style={styles.playingIndicator}>
                      <Ionicons name="radio-button-on" size={12} color={Colors.primary} />
                      <Text style={styles.playingText}>En cours...</Text>
                    </View>
                  )}
                </View>
              </View>
            ))}
          </View>

          <View style={styles.controls}>
            <TouchableOpacity
              style={[styles.controlButton, voiceGuide.currentStep === 0 && styles.controlButtonDisabled]}
              onPress={voiceGuide.previousStep}
              disabled={voiceGuide.currentStep === 0}
            >
              <Ionicons
                name="play-skip-back"
                size={24}
                color={voiceGuide.currentStep === 0 ? '#ccc' : Colors.primary}
              />
              <Text
                style={[
                  styles.controlButtonText,
                  voiceGuide.currentStep === 0 && styles.controlButtonTextDisabled,
                ]}
              >
                Précédent
              </Text>
            </TouchableOpacity>

            {voiceGuide.state === 'playing' ? (
              <TouchableOpacity style={styles.playButton} onPress={voiceGuide.pauseVoiceGuide}>
                <Ionicons name="pause" size={32} color={Colors.white} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.playButton} onPress={voiceGuide.resumeVoiceGuide}>
                <Ionicons name="play" size={32} color={Colors.white} />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.controlButton, voiceGuide.currentStep >= voiceGuide.steps.length - 1 && styles.controlButtonDisabled]}
              onPress={voiceGuide.nextStep}
              disabled={voiceGuide.currentStep >= voiceGuide.steps.length - 1}
            >
              <Text
                style={[
                  styles.controlButtonText,
                  voiceGuide.currentStep >= voiceGuide.steps.length - 1 && styles.controlButtonTextDisabled,
                ]}
              >
                Suivant
              </Text>
              <Ionicons
                name="play-skip-forward"
                size={24}
                color={voiceGuide.currentStep >= voiceGuide.steps.length - 1 ? '#ccc' : Colors.primary}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.stopButton} onPress={voiceGuide.stopVoiceGuide}>
            <Ionicons name="stop" size={24} color={Colors.white} />
            <Text style={styles.stopButtonText}>Arrêter le guide</Text>
          </TouchableOpacity>
        </View>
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
  content: {
    padding: 20,
  },
  guideContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 32,
  },
  stepsContainer: {
    marginBottom: 32,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f9f9f9',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  stepCardActive: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.primary,
  },
  stepCardCompleted: {
    backgroundColor: '#f0f9f4',
    borderColor: '#4CAF50',
  },
  stepNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  stepNumberText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.white,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  playingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playingText: {
    fontSize: 14,
    color: Colors.primary,
    marginLeft: 6,
    fontWeight: '500',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 20,
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  controlButtonDisabled: {
    opacity: 0.5,
    borderColor: '#ccc',
  },
  controlButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
    marginHorizontal: 8,
  },
  controlButtonTextDisabled: {
    color: '#ccc',
  },
  playButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  stopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ff6b6b',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  stopButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});


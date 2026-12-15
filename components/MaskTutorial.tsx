import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const MASK_STEPS = [
  {
    id: 1,
    title: 'Position initiale',
    description: 'Prenez le masque par les élastiques ou les attaches',
    icon: 'hand-left-outline',
  },
  {
    id: 2,
    title: 'Couvrir le nez',
    'description': 'Placez le masque sur votre visage en couvrant complètement le nez',
    icon: 'medical-outline',
  },
  {
    id: 3,
    title: 'Ajuster sous le menton',
    description: 'Tirez le masque vers le bas pour couvrir le menton',
    icon: 'arrow-down-outline',
  },
  {
    id: 4,
    title: 'Ajuster les bords',
    description: 'Ajustez les bords du masque pour qu\'il épouse bien votre visage',
    icon: 'resize-outline',
  },
  {
    id: 5,
    title: 'Vérification',
    description: 'Vérifiez qu\'il n\'y a pas d\'espaces entre le masque et votre visage',
    icon: 'checkmark-circle-outline',
  },
];

export default function MaskTutorial() {
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    if (currentStep < MASK_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const previousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Comment bien porter son masque</Text>

      <View style={styles.stepContainer}>
        <View style={styles.iconContainer}>
          <Ionicons
            name={MASK_STEPS[currentStep].icon as any}
            size={80}
            color={Colors.primary}
          />
        </View>

        <View style={styles.stepContent}>
          <Text style={styles.stepNumber}>Étape {MASK_STEPS[currentStep].id}</Text>
          <Text style={styles.stepTitle}>{MASK_STEPS[currentStep].title}</Text>
          <Text style={styles.stepDescription}>{MASK_STEPS[currentStep].description}</Text>
        </View>
      </View>

      <View style={styles.progressContainer}>
        {MASK_STEPS.map((step, index) => (
          <View
            key={step.id}
            style={[
              styles.progressDot,
              index === currentStep && styles.progressDotActive,
              index < currentStep && styles.progressDotCompleted,
            ]}
          />
        ))}
      </View>

      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlButton, currentStep === 0 && styles.controlButtonDisabled]}
          onPress={previousStep}
          disabled={currentStep === 0}
        >
          <Ionicons
            name="chevron-back"
            size={24}
            color={currentStep === 0 ? '#ccc' : Colors.primary}
          />
          <Text
            style={[
              styles.controlButtonText,
              currentStep === 0 && styles.controlButtonTextDisabled,
            ]}
          >
            Précédent
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.controlButton,
            currentStep === MASK_STEPS.length - 1 && styles.controlButtonDisabled,
          ]}
          onPress={nextStep}
          disabled={currentStep === MASK_STEPS.length - 1}
        >
          <Text
            style={[
              styles.controlButtonText,
              currentStep === MASK_STEPS.length - 1 && styles.controlButtonTextDisabled,
            ]}
          >
            Suivant
          </Text>
          <Ionicons
            name="chevron-forward"
            size={24}
            color={currentStep === MASK_STEPS.length - 1 ? '#ccc' : Colors.primary}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 24,
    textAlign: 'center',
  },
  stepContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconContainer: {
    marginBottom: 20,
  },
  stepContent: {
    alignItems: 'center',
  },
  stepNumber: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
    marginBottom: 8,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  stepDescription: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 4,
  },
  progressDotActive: {
    backgroundColor: Colors.primary,
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  progressDotCompleted: {
    backgroundColor: '#4CAF50',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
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
});


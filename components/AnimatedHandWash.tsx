import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const WASH_STEPS = [
  { id: 1, name: 'Paume', duration: 4 },
  { id: 2, name: 'Dos', duration: 4 },
  { id: 3, name: 'Doigts', duration: 4 },
  { id: 4, name: 'Pouce', duration: 4 },
  { id: 5, name: 'Ongles', duration: 4 },
];

export default function AnimatedHandWash() {
  const [currentStep, setCurrentStep] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(20);
  const [isActive, setIsActive] = useState(false);
  const [timer, setTimer] = useState<ReturnType<typeof setInterval> | null>(null);
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const rotateAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isActive && timeRemaining > 0) {
      const interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsActive(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      setTimer(interval);

      // Animation de la main
      Animated.sequence([
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 1.2,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(rotateAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(rotateAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      ]).start();

      return () => {
        clearInterval(interval);
      };
    } else if (timeRemaining === 0 && currentStep < WASH_STEPS.length - 1) {
      // Passer à l'étape suivante
      setTimeout(() => {
        setCurrentStep((prev) => prev + 1);
        setTimeRemaining(20);
      }, 1000);
    }
  }, [isActive, timeRemaining, currentStep]);

  const startWash = () => {
    setIsActive(true);
    setCurrentStep(0);
    setTimeRemaining(20);
  };

  const resetWash = () => {
    setIsActive(false);
    setCurrentStep(0);
    setTimeRemaining(20);
    if (timer) {
      clearInterval(timer);
    }
  };

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '15deg'],
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Technique de lavage des mains</Text>

      <View style={styles.animationContainer}>
        <Animated.View
          style={[
            styles.handContainer,
            {
              transform: [
                { scale: scaleAnim },
                { rotate: rotateInterpolate },
              ],
            },
          ]}
        >
          <Ionicons name="hand-left" size={80} color={Colors.primary} />
        </Animated.View>

        <View style={styles.timerContainer}>
          <Text style={styles.timerText}>{timeRemaining}s</Text>
          <Text style={styles.stepText}>
            Étape {currentStep + 1}: {WASH_STEPS[currentStep]?.name}
          </Text>
        </View>
      </View>

      <View style={styles.stepsContainer}>
        {WASH_STEPS.map((step, index) => (
          <View
            key={step.id}
            style={[
              styles.stepIndicator,
              index === currentStep && styles.stepIndicatorActive,
              index < currentStep && styles.stepIndicatorCompleted,
            ]}
          >
            <Text style={styles.stepNumber}>{step.id}</Text>
          </View>
        ))}
      </View>

      <View style={styles.controls}>
        {!isActive ? (
          <TouchableOpacity style={styles.startButton} onPress={startWash}>
            <Ionicons name="play" size={24} color={Colors.white} />
            <Text style={styles.startButtonText}>Démarrer</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.resetButton} onPress={resetWash}>
            <Ionicons name="refresh" size={24} color={Colors.primary} />
            <Text style={styles.resetButtonText}>Réinitialiser</Text>
          </TouchableOpacity>
        )}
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
    marginBottom: 20,
    textAlign: 'center',
  },
  animationContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  handContainer: {
    marginBottom: 20,
  },
  timerContainer: {
    alignItems: 'center',
  },
  timerText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 8,
  },
  stepText: {
    fontSize: 16,
    color: Colors.text,
    fontWeight: '500',
  },
  stepsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  stepIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIndicatorActive: {
    backgroundColor: Colors.primary,
  },
  stepIndicatorCompleted: {
    backgroundColor: '#4CAF50',
  },
  stepNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  controls: {
    alignItems: 'center',
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  startButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  resetButtonText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});


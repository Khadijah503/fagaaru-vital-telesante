import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

type RiskLevel = 'low' | 'medium' | 'high';

interface RiskGaugeProps {
  riskLevel: RiskLevel;
  riskPercentage: number;
}

export default function RiskGauge({ riskLevel, riskPercentage }: RiskGaugeProps) {
  const animatedValue = React.useRef(new Animated.Value(0)).current;
  const rotation = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animation de la jauge
    Animated.timing(animatedValue, {
      toValue: riskPercentage,
      duration: 1500,
      useNativeDriver: false,
    }).start();

    // Animation de rotation de l'icône
    Animated.loop(
      Animated.sequence([
        Animated.timing(rotation, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(rotation, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [riskPercentage]);

  const getRiskColor = () => {
    switch (riskLevel) {
      case 'low':
        return '#4CAF50'; // Vert
      case 'medium':
        return '#FF9800'; // Orange
      case 'high':
        return '#F44336'; // Rouge
      default:
        return Colors.primary;
    }
  };

  const getRiskIcon = () => {
    switch (riskLevel) {
      case 'low':
        return 'shield-checkmark';
      case 'medium':
        return 'warning';
      case 'high':
        return 'alert-circle';
      default:
        return 'shield';
    }
  };

  const getRiskLabel = () => {
    switch (riskLevel) {
      case 'low':
        return 'Faible';
      case 'medium':
        return 'Modéré';
      case 'high':
        return 'Élevé';
      default:
        return 'Inconnu';
    }
  };

  const rotateInterpolate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '10deg'],
  });

  const circumference = 2 * Math.PI * 60; // Rayon de 60
  const strokeDashoffset = animatedValue.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  return (
    <View style={styles.container}>
      <View style={styles.gaugeContainer}>
        {/* Jauge circulaire */}
        <View style={styles.circleContainer}>
          <View style={[styles.circle, { borderColor: getRiskColor() }]}>
            <Animated.View
              style={[
                styles.iconContainer,
                {
                  transform: [{ rotate: rotateInterpolate }],
                },
              ]}
            >
              <Ionicons name={getRiskIcon() as any} size={40} color={getRiskColor()} />
            </Animated.View>
            <View style={styles.percentageContainer}>
              <Text style={[styles.percentage, { color: getRiskColor() }]}>
                {riskPercentage}%
              </Text>
              <Text style={styles.riskLabel}>{getRiskLabel()}</Text>
            </View>
          </View>
        </View>

        {/* Indicateur de niveau */}
        <View style={styles.indicatorContainer}>
          <View
            style={[
              styles.indicator,
              {
                backgroundColor: getRiskColor(),
                width: `${riskPercentage}%`,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  gaugeContainer: {
    width: '100%',
    alignItems: 'center',
  },
  circleContainer: {
    marginBottom: 20,
  },
  circle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
  },
  iconContainer: {
    position: 'absolute',
    top: 20,
  },
  percentageContainer: {
    alignItems: 'center',
    marginTop: 30,
  },
  percentage: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  riskLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  indicatorContainer: {
    width: '80%',
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  indicator: {
    height: '100%',
    borderRadius: 4,
  },
});


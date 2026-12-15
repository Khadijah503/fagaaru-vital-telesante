import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface PreventionMeasure {
  id: string;
  title: string;
  icon: string;
  importance: number;
  description: string;
}

interface PreventionCardProps {
  measure: PreventionMeasure;
  onPress: () => void;
}

export default function PreventionCard({ measure, onPress }: PreventionCardProps) {
  const getImportanceStars = (importance: number) => {
    return '⭐'.repeat(importance);
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{measure.icon}</Text>
      </View>
      <Text style={styles.title}>{measure.title}</Text>
      <View style={styles.starsContainer}>
        <Text style={styles.stars}>{getImportanceStars(measure.importance)}</Text>
      </View>
      <View style={styles.arrowContainer}>
        <Ionicons name="chevron-forward" size={20} color={Colors.primary} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    minHeight: 120,
    justifyContent: 'space-between',
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  icon: {
    fontSize: 40,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  starsContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  stars: {
    fontSize: 12,
  },
  arrowContainer: {
    alignItems: 'flex-end',
  },
});


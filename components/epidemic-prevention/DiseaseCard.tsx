import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface Disease {
  id: string;
  name: string;
  scientificName: string;
  color: string;
  secondaryColor: string;
  icon: string;
  severity: number;
}

interface DiseaseCardProps {
  disease: Disease;
  onPress: () => void;
}

export default function DiseaseCard({ disease, onPress }: DiseaseCardProps) {
  const getSeverityIndicators = () => {
    return Array.from({ length: 5 }, (_, i) => (
      <View
        key={i}
        style={[
          styles.severityDot,
          i < disease.severity ? { backgroundColor: disease.color } : { backgroundColor: '#e0e0e0' },
        ]}
      />
    ));
  };

  return (
    <TouchableOpacity
      style={[styles.card, { borderLeftColor: disease.color }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: `${disease.color}20` }]}>
          <Text style={styles.icon}>{disease.icon}</Text>
        </View>
        <View style={styles.severityContainer}>{getSeverityIndicators()}</View>
      </View>

      <View style={styles.content}>
        <Text style={styles.name}>{disease.name}</Text>
        <Text style={styles.scientificName}>{disease.scientificName}</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.learnMore}>En savoir plus</Text>
        <Ionicons name="chevron-forward" size={20} color={disease.color} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 0,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    width: '48%', // 2 cartes par ligne avec gap
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconContainer: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 24,
  },
  severityContainer: {
    flexDirection: 'row',
    gap: 3,
  },
  severityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  content: {
    marginBottom: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 3,
  },
  scientificName: {
    fontSize: 11,
    color: '#666',
    fontStyle: 'italic',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  learnMore: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
  },
});


import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface PreventionMeasure {
  name: string;
  icon: string;
  importance: 'low' | 'medium' | 'high';
  description: string;
  checked?: boolean;
}

interface PreventionMeasureProps {
  measure: PreventionMeasure;
  onToggle?: () => void;
  showCheckbox?: boolean;
}

export default function PreventionMeasureComponent({
  measure,
  onToggle,
  showCheckbox = true,
}: PreventionMeasureProps) {
  const getImportanceColor = () => {
    // Utiliser le thème vert menthe de l'app pour cohérence
    return Colors.primary;
  };

  return (
    <TouchableOpacity
      style={[styles.card, measure.checked && styles.cardChecked]}
      onPress={onToggle}
      activeOpacity={0.7}
      disabled={!showCheckbox}
    >
      <View style={styles.content}>
        {showCheckbox && (
          <TouchableOpacity
            style={[
              styles.checkbox,
              measure.checked && { backgroundColor: Colors.primary, borderColor: Colors.primary },
            ]}
            onPress={onToggle}
          >
            {measure.checked && <Ionicons name="checkmark" size={16} color="#fff" />}
          </TouchableOpacity>
        )}

        <View style={[styles.iconContainer, { backgroundColor: `${getImportanceColor()}20` }]}>
          <Text style={styles.icon}>{measure.icon}</Text>
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.name}>{measure.name}</Text>
          <Text style={styles.description}>{measure.description}</Text>
          <View style={styles.importanceContainer}>
            <View style={[styles.importanceDot, { backgroundColor: getImportanceColor() }]} />
            <Text style={[styles.importanceText, { color: getImportanceColor() }]}>
              {measure.importance === 'high' && 'Haute priorité'}
              {measure.importance === 'medium' && 'Priorité moyenne'}
              {measure.importance === 'low' && 'Priorité faible'}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 8,
    marginBottom: 0,
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    width: '48%', // 2 cartes par ligne
  },
  cardChecked: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  content: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#ccc',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    alignSelf: 'flex-end',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  icon: {
    fontSize: 20,
  },
  textContainer: {
    flex: 1,
    alignItems: 'center',
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
    textAlign: 'center',
  },
  description: {
    fontSize: 11,
    color: '#666',
    lineHeight: 16,
    marginBottom: 6,
    textAlign: 'center',
  },
  importanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  importanceDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  importanceText: {
    fontSize: 10,
    fontWeight: '500',
  },
});


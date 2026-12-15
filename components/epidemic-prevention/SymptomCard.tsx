import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Animated, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface Symptom {
  name: string;
  icon: string;
  frequency: number;
  description: string;
  severity: 'low' | 'moderate' | 'high' | 'critical';
}

interface SymptomCardProps {
  symptom: Symptom;
}

export default function SymptomCard({ symptom }: SymptomCardProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const getSeverityColor = () => {
    // Utiliser le thème vert menthe de l'app pour cohérence
    return Colors.primary;
  };

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    setModalVisible(true);
  };

  return (
    <>
      <TouchableOpacity
        style={styles.card}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <Animated.View style={[styles.content, { transform: [{ scale: scaleAnim }] }]}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>{symptom.icon}</Text>
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.name}>{symptom.name}</Text>
            <View style={styles.frequencyContainer}>
              <View style={[styles.frequencyBar, { width: `${symptom.frequency}%`, backgroundColor: getSeverityColor() }]} />
            </View>
            <Text style={styles.frequencyText}>{symptom.frequency}% des cas</Text>
          </View>
          <TouchableOpacity style={styles.infoButton}>
            <Ionicons name="information-circle" size={20} color={Colors.primary} />
          </TouchableOpacity>
        </Animated.View>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIconContainer}>
                <Text style={styles.modalIcon}>{symptom.icon}</Text>
              </View>
              <Text style={styles.modalTitle}>{symptom.name}</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
              >
                <Ionicons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalDescription}>{symptom.description}</Text>
            <View style={styles.modalFooter}>
              <View style={[styles.severityBadge, { backgroundColor: `${getSeverityColor()}20` }]}>
                <Text style={[styles.severityText, { color: getSeverityColor() }]}>
                  {symptom.severity === 'critical' && 'Critique'}
                  {symptom.severity === 'high' && 'Élevé'}
                  {symptom.severity === 'moderate' && 'Modéré'}
                  {symptom.severity === 'low' && 'Faible'}
                </Text>
              </View>
              <Text style={styles.frequencyLabel}>Fréquence: {symptom.frequency}%</Text>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  icon: {
    fontSize: 20,
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 6,
  },
  frequencyContainer: {
    height: 4,
    backgroundColor: '#e0e0e0',
    borderRadius: 2,
    marginBottom: 3,
    overflow: 'hidden',
  },
  frequencyBar: {
    height: '100%',
    borderRadius: 2,
  },
  frequencyText: {
    fontSize: 11,
    color: '#666',
  },
  infoButton: {
    padding: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  modalIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  modalIcon: {
    fontSize: 40,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  closeButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    padding: 4,
  },
  modalDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 20,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  severityBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  severityText: {
    fontSize: 14,
    fontWeight: '600',
  },
  frequencyLabel: {
    fontSize: 14,
    color: '#666',
  },
});


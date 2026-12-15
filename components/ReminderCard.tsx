import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface Reminder {
  id: string;
  title: string;
  time: string;
  frequency: 'daily' | 'weekly' | 'once';
  isActive: boolean;
}

interface ReminderCardProps {
  reminder: Reminder;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function ReminderCard({ reminder, onToggle, onDelete }: ReminderCardProps) {
  const getFrequencyLabel = () => {
    switch (reminder.frequency) {
      case 'daily':
        return 'Quotidien';
      case 'weekly':
        return 'Hebdomadaire';
      case 'once':
        return 'Une fois';
      default:
        return '';
    }
  };

  return (
    <View style={[styles.card, !reminder.isActive && styles.cardInactive]}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons
            name={reminder.isActive ? 'notifications' : 'notifications-off'}
            size={24}
            color={reminder.isActive ? Colors.primary : '#ccc'}
          />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.title}>{reminder.title}</Text>
          <View style={styles.metaContainer}>
            <Ionicons name="time-outline" size={14} color="#666" />
            <Text style={styles.time}>{reminder.time}</Text>
            <Text style={styles.frequency}> • {getFrequencyLabel()}</Text>
          </View>
        </View>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity onPress={() => onToggle(reminder.id)} style={styles.toggleButton}>
          <Ionicons
            name={reminder.isActive ? 'toggle' : 'toggle-outline'}
            size={24}
            color={reminder.isActive ? Colors.primary : '#ccc'}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onDelete(reminder.id)} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={20} color="#ff6b6b" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardInactive: {
    opacity: 0.6,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  time: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  frequency: {
    fontSize: 14,
    color: '#666',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleButton: {
    padding: 8,
    marginRight: 8,
  },
  deleteButton: {
    padding: 8,
  },
});


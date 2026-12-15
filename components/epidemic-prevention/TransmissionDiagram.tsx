import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface TransmissionDiagramProps {
  modes: string[];
  color: string;
}

export default function TransmissionDiagram({ modes, color }: TransmissionDiagramProps) {
  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'airborne':
        return '✈️';
      case 'droplets':
        return '😷';
      case 'contact':
        return '🤝';
      case 'vector':
      case 'mosquito':
        return '🦟';
      case 'water':
        return '💧';
      case 'food':
        return '🍽️';
      case 'fecal-oral':
        return '🚽';
      case 'body-fluids':
        return '🩸';
      default:
        return '🦠';
    }
  };

  const getModeLabel = (mode: string) => {
    switch (mode) {
      case 'airborne':
        return 'Air';
      case 'droplets':
        return 'Gouttelettes';
      case 'contact':
        return 'Contact';
      case 'vector':
        return 'Vecteur';
      case 'mosquito':
        return 'Moustique';
      case 'water':
        return 'Eau';
      case 'food':
        return 'Aliments';
      case 'fecal-oral':
        return 'Fécal-oral';
      case 'body-fluids':
        return 'Fluides corporels';
      default:
        return mode;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.diagram}>
        <View style={[styles.centerCircle, { borderColor: color }]}>
          <Ionicons name="person" size={32} color={color} />
        </View>
        {modes.map((mode, index) => {
          const angle = (360 / modes.length) * index;
          const radius = 80;
          const x = Math.cos((angle * Math.PI) / 180) * radius;
          const y = Math.sin((angle * Math.PI) / 180) * radius;

          return (
            <View
              key={index}
              style={[
                styles.modeCircle,
                {
                  left: 100 + x,
                  top: 100 + y,
                  backgroundColor: `${color}20`,
                  borderColor: color,
                },
              ]}
            >
              <Text style={styles.modeIcon}>{getModeIcon(mode)}</Text>
              <Text style={[styles.modeLabel, { color }]}>{getModeLabel(mode)}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 20,
  },
  diagram: {
    width: 200,
    height: 200,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    left: 60,
    top: 60,
  },
  modeCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  modeIcon: {
    fontSize: 20,
  },
  modeLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
});


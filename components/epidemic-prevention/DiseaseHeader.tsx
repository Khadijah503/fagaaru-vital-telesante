import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface DiseaseHeaderProps {
  name: string;
  scientificName: string;
  icon: string;
  color: string;
  onBack: () => void;
}

export default function DiseaseHeader({
  name,
  scientificName,
  icon,
  color,
  onBack,
}: DiseaseHeaderProps) {
  const rotateAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 10000,
        useNativeDriver: true,
      })
    ).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000000" />
        </TouchableOpacity>
        <View style={styles.banner} />
      </View>

      <View style={styles.content}>
        <Animated.View style={[styles.iconContainer, { transform: [{ rotate }] }]}>
          <Text style={styles.icon}>{icon}</Text>
        </Animated.View>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.scientificName}>{scientificName}</Text>
      </View>

      <View style={[styles.colorBanner, { backgroundColor: '#D8E1DE' }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 50,
    paddingBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  banner: {
    flex: 1,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  icon: {
    fontSize: 50,
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 6,
  },
  scientificName: {
    fontSize: 16,
    color: '#000000',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  colorBanner: {
    height: 4,
    marginTop: 20,
  },
});

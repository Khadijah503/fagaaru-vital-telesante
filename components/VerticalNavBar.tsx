import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePathname, useRouter } from 'expo-router';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const NAV_ITEMS = [
  { name: 'Accueil', icon: 'home-outline', route: '/(tabs)/home' },
  { name: 'Diag.', icon: 'medkit-outline', route: '/(tabs)/diagnosis' },
  { name: 'Visio', icon: 'videocam-outline', route: '/(tabs)/consultation' },
  { name: 'Carte', icon: 'location-outline', route: '/(tabs)/map' },
  { name: 'Vitaux', icon: 'heart-outline', route: '/(tabs)/vitals' },
  { name: 'Prev.', icon: 'shield-outline', route: '/(tabs)/epidemic-prevention' },
  { name: 'Profil', icon: 'person-circle-outline', route: '/(tabs)/profile' },
];

export default function VerticalNavBar() {
  const router = useRouter();
  const pathname = usePathname();

  const handleNav = (route: string) => {
    router.push(route as any);
  };

  const handleLogout = () => {
    Alert.alert(
      'Se déconnecter',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Déconnecter',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('user');
            router.replace({ pathname: '/', params: { logout: 'true' } });
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.route || pathname.startsWith(item.route + '/');
          return (
            <TouchableOpacity
              key={item.name}
              style={[styles.navItem, isActive && styles.activeNavItem]}
              onPress={() => handleNav(item.route)}
            >
              <Ionicons
                name={item.icon as any}
                size={22}
                color={isActive ? Colors.primary : '#8E8E93'}
              />
              <Text style={[styles.navLabel, isActive && styles.activeNavLabel]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          );
        })}

        <View style={styles.separator} />

        <TouchableOpacity style={styles.navItem} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color="#FF6B6B" />
          <Text style={[styles.navLabel, { color: '#FF6B6B' }]}>Sortir</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    paddingBottom: 20, // Pour l'espace safe area en bas
    paddingTop: 8,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  scrollContent: {
    paddingHorizontal: 5,
    alignItems: 'center',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 3, // Légèrement ajusté
    paddingVertical: 5,
    minWidth: 43, // Un peu plus large
  },
  activeNavItem: {
    backgroundColor: '#F0F9FF',
    borderRadius: 12,
    paddingHorizontal: 10,
  },
  navLabel: {
    fontSize: 9, // Un peu plus grand
    marginTop: 3,
    color: '#8E8E93',
    fontWeight: '500',
  },
  activeNavLabel: {
    color: Colors.primary,
    fontWeight: '600',
  },
  separator: {
    width: 1,
    height: 30,
    backgroundColor: '#E5E5EA',
    marginHorizontal: 10,
  },
});
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Colors } from '@/constants/Colors';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type ProfileOptionProps = {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  name: string;
  onPress: () => void;
  isLogout?: boolean;
};

const ProfileOption = ({ icon, name, onPress, isLogout = false }: ProfileOptionProps) => (
  <TouchableOpacity style={styles.option} onPress={onPress}>
    <MaterialCommunityIcons name={icon} size={24} color={isLogout ? Colors.light.error : Colors.light.text} />
    <Text style={[styles.optionText, { color: isLogout ? Colors.light.error : Colors.light.text }]}>{name}</Text>
    {!isLogout && <Ionicons name="chevron-forward" size={24} color={Colors.light.border} />}
  </TouchableOpacity>
);

const InfoItem = ({ icon, label, value }: { icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'], label: string, value: string }) => (
  <View style={styles.infoItem}>
    <View style={styles.iconContainer}>
      <MaterialCommunityIcons name={icon} size={20} color="#2563EB" />
    </View>
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </View>
);

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useFocusEffect(
    useCallback(() => {
      const loadUser = async () => {
        try {
          const userStr = await AsyncStorage.getItem('user');
          if (userStr) {
            setUser(JSON.parse(userStr));
          }
        } catch (e) {
          console.error('Failed to load user', e);
        }
      };
      loadUser();
    }, [])
  );

  const handleLogout = async () => {
    await AsyncStorage.removeItem('user');
    router.replace({ pathname: '/', params: { logout: 'true' } });
  };

  const pickImage = async () => {
    // Request permission
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Désolé, nous avons besoin des permissions pour accéder à vos photos !');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      const newImageUri = result.assets[0].uri;
      const updatedUser = { ...user, profileImage: newImageUri };
      setUser(updatedUser);
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profil</Text>
      </View>
      <View style={styles.content}>
        <View style={styles.profileHeader}>
          <TouchableOpacity onPress={pickImage} style={styles.avatarContainer}>
            <Image
              source={{ uri: user?.profileImage || 'https://i.pravatar.cc/150?u=a042581f4e29026704d' }}
              style={styles.avatar}
            />
            <View style={styles.cameraIcon}>
              <Ionicons name="camera" size={16} color="#fff" />
            </View>
          </TouchableOpacity>
          <ThemedText type="title" style={styles.name} numberOfLines={1} ellipsizeMode="tail">
            {user ? user.name : 'Utilisateur'}
          </ThemedText>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations Personnelles</Text>
          <View style={styles.infoCard}>
            <InfoItem icon="account" label="Nom complet" value={user?.name || 'Non renseigné'} />
            <InfoItem icon="phone" label="Téléphone" value={user?.phone || 'Non renseigné'} />
            <InfoItem icon="calendar" label="Âge" value={user?.age ? `${user.age} ans` : 'Non renseigné'} />
            <InfoItem icon="map-marker" label="Région" value={user?.region || 'Non renseigné'} />
          </View>
        </View>

        <View style={styles.optionsContainer}>
          <ProfileOption icon="book-open-variant" name="Mon carnet médical" onPress={() => router.push('/(tabs)/medical-record')} />
          <ProfileOption icon="cog-outline" name="Paramètres" onPress={() => { }} />
          <ProfileOption icon="help-circle-outline" name="Centre d'aide" onPress={() => { }} />
          <ProfileOption icon="logout" name="Déconnexion" onPress={handleLogout} isLogout />
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
    backgroundColor: '#fff',
  },
  header: {
    width: '100%',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 50,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  content: {
    flex: 1,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: '#f0f0f0',
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.light.tint,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 8,
  },
  email: {
    fontSize: 16,
    color: Colors.light.textSecondary,
    marginTop: 5,
  },
  section: {
    marginTop: 12,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
    marginLeft: 4,
  },
  infoCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
  },
  optionsContainer: {
    marginTop: 12,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  optionText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    fontWeight: '600',
  },
}); 
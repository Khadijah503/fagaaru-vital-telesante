import { Colors } from '@/constants/Colors';
import { API_URL } from '@/constants/Config';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

type MedicalProfile = {
  age: string;
  gender: string;
  blood: string;
  allergies: string[];
  antecedents: string[];
};

const MOCK_PROFILE = {
  name: 'Sow Fatou',
  age: 29,
  gender: 'Femme',
  blood: 'O+',
  allergies: ['Pénicilline', 'Arachide'],
  antecedents: ['Asthme', 'Chirurgie appendicite (2015)'],
};

const MOCK_HISTORY = [
  {
    date: '2024-06-20',
    motif: 'Fièvre, toux',
    doctor: 'Dr Fall',
    diagnostic: 'Syndrome grippal',
    prescription: 'Paracétamol, repos',
  },
  {
    date: '2024-05-10',
    motif: 'Douleurs abdominales',
    doctor: 'Dr Ba',
    diagnostic: 'Gastro-entérite',
    prescription: 'Smecta, hydratation',
  },
];

export default function MedicalRecordScreen() {
  const [userName, setUserName] = useState('');
  const [userAge, setUserAge] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [profile, setProfile] = useState<MedicalProfile>({
    age: '',
    gender: '',
    blood: '',
    allergies: [],
    antecedents: [],
  });
  const [allergyInput, setAllergyInput] = useState('');
  const [antInput, setAntInput] = useState('');
  const [history] = useState(MOCK_HISTORY);
  const [isEditing, setIsEditing] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Récupère les données utilisateur depuis AsyncStorage
        const userStr = await AsyncStorage.getItem('user');
        if (userStr) {
          const user = JSON.parse(userStr);
          setUserName(user.name || '');
          setUserAge(user.age ? user.age.toString() : '');
          setUserPhone(user.phone || '');

          // Charge le profil médical depuis le backend
          if (user.phone) {
            const response = await fetch(`${API_URL}/medical-profile/${user.phone}`);
            const data = await response.json();
            if (data.success && data.profile) {
              setProfile({
                age: user.age ? user.age.toString() : '',
                gender: data.profile.gender || '',
                blood: data.profile.blood_type || '',
                allergies: data.profile.allergies || [],
                antecedents: data.profile.antecedents || [],
              });
            } else {
              // Initialise avec l'âge de l'utilisateur
              setProfile(p => ({ ...p, age: user.age ? user.age.toString() : '' }));
            }
          }
        }
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };
    loadData();
  }, []);

  const handleSave = async () => {
    try {
      if (!userPhone) {
        alert('Numéro de téléphone manquant');
        return;
      }

      // Sauvegarde dans le backend
      const response = await fetch(`${API_URL}/medical-profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: userPhone,
          gender: profile.gender,
          blood_type: profile.blood,
          allergies: profile.allergies,
          antecedents: profile.antecedents,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setIsEditing(false);
        alert('Profil médical enregistré avec succès !');
      } else {
        alert('Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Erreur de connexion au serveur');
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#F8F8F8', position: 'relative' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mon carnet médical</Text>
      </View>
      <View style={styles.content}>
        {/* Infos patient */}
        <View style={[styles.card, { marginTop: 34 }]}>
          <Text style={styles.sectionTitle}>Informations patient</Text>
          <View style={styles.infoRow}>
            <Ionicons name="person" size={18} color={Colors.primary} />
            <Text style={styles.infoText}>{userName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="calendar" size={18} color={Colors.primary} />
            <Text style={styles.infoText}>{userAge || '-'} ans</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="male-female" size={18} color={Colors.primary} />
            <View style={{ flex: 1, flexDirection: 'row', marginLeft: 10 }}>
              {isEditing ? (
                <>
                  <TouchableOpacity
                    style={[styles.genderButton, profile.gender === 'M' && styles.genderButtonActive]}
                    onPress={() => setProfile(p => ({ ...p, gender: 'M' }))}
                  >
                    <Text style={[styles.genderButtonText, profile.gender === 'M' && styles.genderButtonTextActive]}>M</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.genderButton, profile.gender === 'F' && styles.genderButtonActive]}
                    onPress={() => setProfile(p => ({ ...p, gender: 'F' }))}
                  >
                    <Text style={[styles.genderButtonText, profile.gender === 'F' && styles.genderButtonTextActive]}>F</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <Text style={styles.infoText}>{profile.gender === 'M' ? 'Masculin' : profile.gender === 'F' ? 'Féminin' : '-'}</Text>
              )}
            </View>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="water" size={18} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              {isEditing ? (
                <TextInput style={styles.infoText} placeholder="Groupe sanguin" value={profile.blood} onChangeText={v => setProfile(p => ({ ...p, blood: v }))} />
              ) : (
                <Text style={styles.infoText}>{profile.blood || '-'}</Text>
              )}
            </View>
          </View>
        </View>
        {/* Allergies */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Allergies</Text>
          {isEditing && (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <TextInput style={[styles.infoText, { flex: 1 }]} placeholder="Ajouter une allergie" value={allergyInput} onChangeText={setAllergyInput} />
              <TouchableOpacity onPress={() => { if (allergyInput.trim()) setProfile(p => ({ ...p, allergies: [...(p.allergies || []), allergyInput.trim()] })); setAllergyInput(''); }}>
                <Ionicons name="add-circle" size={24} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          )}
          {(profile.allergies || []).length === 0 ? <Text style={styles.infoText}>Aucune</Text> : profile.allergies.map((a, i) => (
            <View key={i} style={styles.tag}>
              <Ionicons name="alert-circle" size={16} color="#e67e22" />
              <Text style={styles.tagText}>{a}</Text>
              {isEditing && (
                <TouchableOpacity onPress={() => setProfile(p => ({ ...p, allergies: p.allergies.filter((_, idx) => idx !== i) }))}>
                  <Ionicons name="close" size={16} color="#e74c3c" style={{ marginLeft: 6 }} />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>
        {/* Antécédents */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Antécédents médicaux</Text>
          {isEditing && (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <TextInput style={[styles.infoText, { flex: 1 }]} placeholder="Ajouter un antécédent" value={antInput} onChangeText={setAntInput} />
              <TouchableOpacity onPress={() => { if (antInput.trim()) setProfile(p => ({ ...p, antecedents: [...(p.antecedents || []), antInput.trim()] })); setAntInput(''); }}>
                <Ionicons name="add-circle" size={24} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          )}
          {(profile.antecedents || []).length === 0 ? <Text style={styles.infoText}>Aucun</Text> : profile.antecedents.map((a, i) => (
            <View key={i} style={styles.tag}>
              <Ionicons name="medkit" size={16} color={Colors.primary} />
              <Text style={styles.tagText}>{a}</Text>
              {isEditing && (
                <TouchableOpacity onPress={() => setProfile(p => ({ ...p, antecedents: p.antecedents.filter((_, idx) => idx !== i) }))}>
                  <Ionicons name="close" size={16} color="#e74c3c" style={{ marginLeft: 6 }} />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>
        {isEditing && (
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Enregistrer</Text>
          </TouchableOpacity>
        )}
        {!isEditing && (
          <TouchableOpacity style={styles.fab} onPress={handleEdit}>
            <Ionicons name="pencil" size={24} color="#fff" />
          </TouchableOpacity>
        )}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Historique des consultations</Text>
          <View style={styles.historyListContainer}>
            <ScrollView
              nestedScrollEnabled
              style={styles.historyScroll}
              persistentScrollbar={true}
              showsVerticalScrollIndicator={true}
            >
              {history.length === 0 ? <Text style={styles.infoText}>Aucune consultation</Text> : history.map((h, i) => (
                <View key={i} style={styles.historyItem}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="calendar-outline" size={16} color={Colors.primary} style={{ marginRight: 6 }} />
                    <Text style={styles.historyDate}>{new Date(h.date).toLocaleDateString()}</Text>
                    <Text style={styles.historyDoctor}>• {h.doctor}</Text>
                  </View>
                  <Text style={styles.historyMotif}>Motif : {h.motif}</Text>
                  <Text style={styles.historyDiag}>Diagnostic : <Text style={{ fontWeight: 'bold' }}>{h.diagnostic}</Text></Text>
                  <Text style={styles.historyDiag}>Prescription : {h.prescription}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 110,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    zIndex: 1,
    marginBottom: 0,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
    zIndex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 8,

  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  infoText: {
    fontSize: 14,
    marginLeft: 10,
    color: Colors.text,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eaf6fb',
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 10,
    marginBottom: 4,
    marginRight: 8,
    alignSelf: 'flex-start',
  },
  tagText: {
    marginLeft: 6,
    color: Colors.text,
    fontSize: 13,
  },
  historyItem: {
    backgroundColor: '#f6f6f6',
    borderRadius: 8,
    padding: 8,
    marginBottom: 6,
  },
  historyDate: {
    fontWeight: 'bold',
    color: Colors.primary,
    fontSize: 13,
  },
  historyDoctor: {
    marginLeft: 6,
    color: Colors.text,
    fontSize: 13,
  },
  historyMotif: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
  },
  historyDiag: {
    color: Colors.text,
    fontSize: 12,
    marginTop: 2,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 80, // augmenté pour remonter le bouton
    backgroundColor: Colors.primary,
    borderRadius: 28,
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    zIndex: 100,
  },
  saveButton: {
    margin: 10,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  genderButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primary,
    marginRight: 10,
    backgroundColor: '#fff',
  },
  genderButtonActive: {
    backgroundColor: Colors.primary,
  },
  genderButtonText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  genderButtonTextActive: {
    color: '#fff',
  },
  content: {
    flex: 1,
    paddingTop: 140,
    paddingHorizontal: 0,
  },
  historyListContainer: {
    height: 200,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    borderRadius: 8,
    marginTop: 8,
  },
  historyScroll: {
    flex: 1,
    padding: 8,
  },
}); 
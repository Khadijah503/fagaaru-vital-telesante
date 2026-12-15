import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Colors } from '@/constants/Colors';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Types
type Slot = { date: string; time: string };
type Doctor = {
  id: string;
  name: string;
  specialty: string;
  avatar: string;
  address: string;
  slots: Slot[];
};

type Consultation = {
  id: string;
  doctor: Doctor;
  motif: string;
  date: string;
  heure: string;
  status: string;
};

const Step = {
  LIST: 'LIST',
  RDV: 'RDV',
  PAYMENT: 'PAYMENT',
  CONSULT: 'CONSULT',
  DONE: 'DONE',
  HISTORY: 'HISTORY',
};

// Fake API fetch
const fetchDoctors = async (): Promise<Doctor[]> => {
  return new Promise(resolve => setTimeout(() => resolve([
    {
      id: '1',
      name: 'Dr Fall',
      specialty: 'Cardiologue',
      avatar: 'https://images.pexels.com/photos/1181696/pexels-photo-1181696.jpeg?auto=compress&w=200&h=200&fit=crop',
      address: '12 rue de la Santé, Dakar',
      slots: [
        { date: 'Ven. 28 juin', time: '10:00' },
        { date: 'Ven. 28 juin', time: '16:00' },
        { date: 'Lun. 1 juillet', time: '10:00' },
      ]
    },
    {
      id: '2',
      name: 'Dr Sow',
      specialty: 'Généraliste',
      avatar: 'https://images.pexels.com/photos/1139311/pexels-photo-1139311.jpeg?auto=compress&w=200&h=200&fit=crop',
      address: '5 rue Blaise Diagne, Dakar',
      slots: [
        { date: 'Ven. 28 juin', time: '14:00' },
        { date: 'Sam. 29 juin', time: '13:00' },
        { date: 'Lun. 1 juillet', time: '09:00' },
      ]
    },
    {
      id: '3',
      name: 'Dr Dupont',
      specialty: 'Dermatologue',
      avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&w=200&h=200&fit=crop',
      address: '8 avenue Cheikh Anta Diop, Dakar',
      slots: [
        { date: 'Ven. 28 juin', time: '12:00' },
        { date: 'Sam. 29 juin', time: '15:00' },
        { date: 'Lun. 1 juillet', time: '11:00' },
      ]
    },
    {
      id: '4',
      name: 'Dr Ba',
      specialty: 'Gynécologue',
      avatar: 'https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg?auto=compress&w=200&h=200&fit=crop',
      address: '15 rue des HLM, Dakar',
      slots: [
        { date: 'Ven. 28 juin', time: '09:00' },
        { date: 'Sam. 29 juin', time: '11:00' },
        { date: 'Lun. 1 juillet', time: '14:00' },
      ]
    },
  ]), 1000));
};

// Simuler des données vitales et pré-diagnostic
const fakeVitals = { bpm: 82, temp: 36.7, spo2: 98 };
const fakeDiagnosis = 'Syndrome grippal probable';

export default function ConsultationScreen() {
  const [step, setStep] = useState(Step.LIST);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [motif, setMotif] = useState('');
  const [date, setDate] = useState<string | null>(null);
  const [showDate, setShowDate] = useState(false);
  const [heure, setHeure] = useState<string | null>(null);
  const [showHeure, setShowHeure] = useState(false);
  const [isPayed, setIsPayed] = useState(false);
  const [history, setHistory] = useState<Consultation[]>([]);

  useEffect(() => {
    fetchDoctors().then(docs => { setDoctors(docs); setLoading(false); });
  }, []);

  // Etape 1 : Liste des médecins
  if (step === Step.LIST) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Consultation</Text>
        </View>
        <ThemedText type="title" style={[styles.title, { marginTop: 100 }]}>Prendre rendez-vous</ThemedText>
        <ThemedText style={styles.subtitle}>Choisissez un médecin partenaire.</ThemedText>
        {loading ? <ActivityIndicator size="large" color={Colors.light.tint} style={{ marginTop: 40 }} /> : (
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
          {doctors.map((doc) => (
            <View key={doc.id} style={styles.doctorCardModern}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Image source={{ uri: doc.avatar }} style={styles.avatarLarge} />
                <View style={{ marginLeft: 15, flex: 1 }}>
                  <Text style={styles.doctorName}>{doc.name}</Text>
                  <Text style={styles.doctorSpecialty}>{doc.specialty}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                    <MaterialCommunityIcons name="map-marker" size={16} color={Colors.light.tint} />
                    <Text style={styles.addressText}>{doc.address}</Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity
                style={[styles.button, { marginTop: 18 }]}
                onPress={() => {
                  setSelectedDoctor(doc);
                  setStep('DOCTOR_DETAILS');
                }}
              >
                <Text style={styles.buttonText}>Prendre rendez-vous</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}
      </ThemedView>
    );
  }

  // Nouvelle étape : fiche médecin avec créneaux
  if (step === 'DOCTOR_DETAILS' && selectedDoctor) {
    return (
      <ThemedView style={styles.container}>
        <TouchableOpacity onPress={() => setStep(Step.LIST)} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.light.tint} />
        </TouchableOpacity>
        <ThemedText type="title" style={[styles.title, { marginTop: 72 }]}>Choisissez un créneau</ThemedText>
        <View style={styles.doctorCardModern}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image source={{ uri: selectedDoctor.avatar }} style={styles.avatarLarge} />
            <View style={{ marginLeft: 15, flex: 1 }}>
              <Text style={styles.doctorName}>{selectedDoctor.name}</Text>
              <Text style={styles.doctorSpecialty}>{selectedDoctor.specialty}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                <MaterialCommunityIcons name="map-marker" size={16} color={Colors.light.tint} />
                <Text style={styles.addressText}>{selectedDoctor.address}</Text>
              </View>
            </View>
          </View>
          <View style={styles.slotsRow}>
            {selectedDoctor.slots.map((slot, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.slotBtn}
                onPress={() => {
                  setDate(slot.date);
                  setHeure(slot.time);
                  setStep(Step.RDV);
                }}
              >
                <Text style={styles.slotDate}>{slot.date}</Text>
                <Text style={styles.slotTime}>{slot.time}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.callOptionsRow}>
            <TouchableOpacity style={styles.callBtn} onPress={() => Alert.alert('Fonctionnalité à venir', 'L’appel vidéo sera bientôt disponible.') }>
              <MaterialCommunityIcons name="video" size={22} color={Colors.light.tint} />
              <Text style={styles.callBtnText}>Appel vidéo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.callBtn} onPress={() => Alert.alert('Fonctionnalité à venir', 'L’appel audio sera bientôt disponible.') }>
              <MaterialCommunityIcons name="phone" size={22} color={Colors.light.tint} />
              <Text style={styles.callBtnText}>Appel audio</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ThemedView>
    );
  }

  // Etape 2 : Prise de rendez-vous
  if (step === Step.RDV && selectedDoctor) {
    return (
      <ThemedView style={styles.container}>
        <TouchableOpacity onPress={() => setStep('DOCTOR_DETAILS')} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.light.tint} />
        </TouchableOpacity>
        <ThemedText type="title" style={[styles.title, { marginTop: 72 }]}>Confirmation du rendez-vous</ThemedText>
        <View style={styles.doctorCardModern}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image source={{ uri: selectedDoctor.avatar }} style={styles.avatarLarge} />
            <View style={{ marginLeft: 15, flex: 1 }}>
              <Text style={styles.doctorName}>{selectedDoctor.name}</Text>
              <Text style={styles.doctorSpecialty}>{selectedDoctor.specialty}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                <MaterialCommunityIcons name="map-marker" size={16} color={Colors.light.tint} />
                <Text style={styles.addressText}>{selectedDoctor.address}</Text>
              </View>
            </View>
          </View>
          <View style={styles.selectedSlotBox}>
            <Text style={styles.selectedSlotText}>Créneau choisi :</Text>
            <Text style={styles.selectedSlotTextStrong}>{date} à {heure}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.button} onPress={() => {
          // Simuler l'envoi du pré-diagnostic et des données vitales
          Alert.alert('Données envoyées', 'Pré-diagnostic et signes vitaux transmis au médecin.');
          setStep(Step.PAYMENT);
        }}>
          <Text style={styles.buttonText}>Valider ce rendez-vous</Text>
        </TouchableOpacity>
        <View style={styles.vitalsBox}>
          <Text style={styles.vitalsTitle}>Pré-diagnostic envoyé :</Text>
          <Text style={styles.vitalsText}>Diagnostic IA : {fakeDiagnosis}</Text>
          <Text style={styles.vitalsText}>Pouls : {fakeVitals.bpm} BPM</Text>
          <Text style={styles.vitalsText}>Température : {fakeVitals.temp} °C</Text>
          <Text style={styles.vitalsText}>SpO₂ : {fakeVitals.spo2} %</Text>
        </View>
      </ThemedView>
    );
  }

  // Etape 3 : Paiement
  if (step === Step.PAYMENT) {
    return (
      <ThemedView style={styles.container}>
        <TouchableOpacity onPress={() => setStep(Step.RDV)} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.light.tint} />
        </TouchableOpacity>
        <ThemedText type="title" style={[styles.title, { marginTop: 72 }]}>Paiement</ThemedText>
        <ThemedText style={styles.subtitle}>Montant : 10 000 FCFA</ThemedText>
        <View style={styles.paymentRow}>
          <TouchableOpacity style={styles.paymentBtn} onPress={() => { setIsPayed(true); setStep(Step.CONSULT); }}>
            <MaterialCommunityIcons name="cellphone" size={22} color="#fff" />
            <Text style={styles.paymentBtnText}>OM</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.paymentBtn} onPress={() => { setIsPayed(true); setStep(Step.CONSULT); }}>
            <MaterialCommunityIcons name="credit-card-outline" size={22} color="#fff" />
            <Text style={styles.paymentBtnText}>Wave</Text>
          </TouchableOpacity>
        </View>
      </ThemedView>
    );
  }

  // Etape 4 : Consultation vidéo/audio (placeholder)
  if (step === Step.CONSULT) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="title" style={[styles.title, { marginTop: 72 }]}>Consultation</ThemedText>
        <ThemedText style={styles.subtitle}>Votre rendez-vous est confirmé !</ThemedText>
        <MaterialCommunityIcons name="video" size={80} color={Colors.light.tint} style={{ alignSelf: 'center', marginVertical: 30 }} />
        <TouchableOpacity style={styles.button} onPress={() => {
          // Ajouter à l'historique
          setHistory(prev => ([...prev, {
            id: Date.now().toString(),
            doctor: selectedDoctor!,
            motif,
            date: date || '',
            heure: heure || '',
            status: 'Terminé',
          }]));
          setStep(Step.DONE);
        }}>
          <Text style={styles.buttonText}>Rejoindre la consultation vidéo</Text>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  // Etape 5 : Confirmation finale
  if (step === Step.DONE) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="title" style={styles.title}>Merci !</ThemedText>
        <ThemedText style={styles.subtitle}>Votre téléconsultation est terminée.</ThemedText>
        <MaterialCommunityIcons name="check-circle-outline" size={80} color="#2ecc71" style={{ alignSelf: 'center', marginVertical: 30 }} />
        <TouchableOpacity style={styles.button} onPress={() => {
          setStep(Step.LIST); setIsPayed(false); setMotif(''); setDate(null); setHeure(null); setSelectedDoctor(null);
        }}>
          <Text style={styles.buttonText}>Retour à la liste</Text>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  // Historique
  if (step === Step.HISTORY) {
    return (
      <ThemedView style={styles.container}>
        <TouchableOpacity onPress={() => setStep(Step.LIST)} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.light.tint} />
        </TouchableOpacity>
        <ThemedText type="title" style={[styles.title, { marginTop: 72 }]}>Historique des consultations</ThemedText>
        {history.length === 0 ? (
          <Text style={{ color: '#7f8c8d', marginTop: 40, textAlign: 'center' }}>Aucune consultation pour le moment.</Text>
        ) : (
          <ScrollView style={{ marginTop: 20 }}>
            {history.map(item => (
              <View key={item.id} style={styles.historyCard}>
                <Image source={{ uri: item.doctor.avatar }} style={styles.avatar} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.doctorName}>{item.doctor.name}</Text>
                  <Text style={styles.doctorSpecialty}>{item.doctor.specialty}</Text>
                  <Text style={styles.historyText}>Motif : {item.motif}</Text>
                  <Text style={styles.historyText}>Date : {item.date} à {item.heure}</Text>
                  <Text style={styles.historyText}>Statut : {item.status}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        )}
      </ThemedView>
    );
  }
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 48,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#7f8c8d',
    marginBottom: 20,
  },
  listContainer: {
    paddingBottom: 20,
  },
  doctorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 15,
  },
  doctorInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  doctorSpecialty: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 4,
  },
  button: {
    backgroundColor: Colors.light.tint,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  input: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 0,
  },
  backBtn: {
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  vitalsBox: {
    backgroundColor: '#eaf6fb',
    borderRadius: 10,
    padding: 12,
    marginTop: 20,
  },
  vitalsTitle: {
    fontWeight: 'bold',
    marginBottom: 4,
    color: Colors.light.tint,
  },
  vitalsText: {
    color: Colors.light.tint,
    fontSize: 15,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 30,
  },
  paymentBtn: {
    backgroundColor: Colors.light.tint,
    borderRadius: 10,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  paymentBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
    fontSize: 16,
  },
  historyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginBottom: 10,
  },
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  historyText: {
    color: '#7f8c8d',
    fontSize: 14,
    marginTop: 2,
  },
  doctorCardModern: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    marginBottom: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  avatarLarge: {
    width: 110,
    height: 110,
    borderRadius: 55,
    marginRight: 0,
  },
  addressText: {
    marginLeft: 6,
    color: '#7f8c8d',
    fontSize: 13,
  },
  slotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
  },
  slotBtn: {
    backgroundColor: '#eaf6fb',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginRight: 8,
    minWidth: 70,
  },
  slotDate: {
    color: Colors.text,
    fontWeight: 'bold',
    fontSize: 13,
  },
  slotTime: {
    color: Colors.text,
    fontSize: 15,
    marginTop: 2,
  },
  selectedSlotBox: {
    backgroundColor: '#eaf6fb',
    borderRadius: 10,
    padding: 10,
    marginTop: 16,
    alignItems: 'center',
  },
  selectedSlotText: {
    color: Colors.light.tint,
    fontSize: 14,
  },
  selectedSlotTextStrong: {
    color: Colors.light.tint,
    fontWeight: 'bold',
    fontSize: 16,
    marginTop: 2,
  },
  callOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 18,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eaf6fb',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  callBtnText: {
    color: Colors.text,
    fontWeight: 'bold',
    marginLeft: 8,
    fontSize: 15,
  },
}); 
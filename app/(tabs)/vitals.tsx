import { Colors } from '@/constants/Colors';
import { useVitals } from '@/hooks/useAppVitals';
import { getBpStatus, getBpmStatus, getSpo2Status, getTempStatus } from '@/utils/vitalsHelpers';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';



export default function VitalsScreen() {
  const { connected, temp, bpm, spo2, systolic, diastolic, analysis, history } = useVitals();



  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Signes Vitaux</Text>
        <View style={[styles.connectionBadge, { backgroundColor: connected ? '#e8f5e9' : '#ffebee' }]}>
          <View style={[styles.statusDot, { backgroundColor: connected ? '#2ecc71' : '#e74c3c' }]} />
          <Text style={[styles.connectionText, { color: connected ? '#27ae60' : '#c0392b' }]}>
            {connected ? 'Connecté' : 'Déconnecté'}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>

        {connected && (
          <View style={styles.vitalsRow}>
            <VitalCard
              icon="thermometer"
              label="Température"
              value={temp.toFixed(1) + "°C"}
              {...getTempStatus(temp)}
            />
            <VitalCard
              icon="heart-pulse"
              label="Fréquence cardiaque"
              value={bpm + " BPM"}
              {...getBpmStatus(bpm)}
            />
            <VitalCard
              icon="water-percent"
              label="SpO₂"
              value={spo2 + "%"}
              {...getSpo2Status(spo2)}
            />
            <VitalCard
              icon="heart-pulse"
              label="Tension"
              value={systolic + "/" + diastolic}
              {...getBpStatus(systolic, diastolic)}
            />
          </View>
        )}

        {connected && (
          <View>
            {/* AI Analysis Section */}
            <View style={styles.sectionContainer}>
              <View style={styles.sectionHeaderRow}>
                <MaterialCommunityIcons name="pulse" size={24} color="#8e44ad" />
                <Text style={styles.sectionTitle}>Analyse IA des constantes</Text>
              </View>

              <View style={[styles.statusBanner, { backgroundColor: analysis?.status === 'Normal' ? '#e8f5e9' : '#ffebee' }]}>
                <View style={[styles.statusDot, { backgroundColor: analysis?.status === 'Normal' ? '#2ecc71' : '#e74c3c' }]} />
                <Text style={[styles.statusText, { color: analysis?.status === 'Normal' ? '#27ae60' : '#c0392b' }]}>
                  Status: {analysis?.status?.toUpperCase() || 'INCONNU'}
                </Text>
              </View>

              {analysis?.status !== 'Normal' && (
                <View style={styles.anomaliesContainer}>
                  <Text style={styles.subHeader}>Anomalies détectées:</Text>
                  {analysis?.details?.map((detail: string, index: number) => (
                    <View key={index} style={styles.anomalyItem}>
                      <MaterialCommunityIcons name="alert-outline" size={20} color="#e67e22" />
                      <Text style={styles.anomalyText}>{detail}</Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.recommendationBox}>
                <Text style={styles.recommendationTitle}>Recommandation:</Text>
                <Text style={styles.recommendationText}>
                  {analysis?.status === 'Normal'
                    ? "Vos constantes sont normales. Continuez à surveiller votre santé."
                    : "Anomalie détectée. Consultez un médecin dans les prochaines heures."}
                </Text>
              </View>

              {analysis?.status === 'Critical' && (
                <View style={styles.actionButtons}>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#e74c3c' }]}>
                    <MaterialCommunityIcons name="phone" size={20} color="#fff" />
                    <Text style={styles.actionBtnText}>Appeler urgences</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#3498db' }]}>
                    <MaterialCommunityIcons name="map-marker" size={20} color="#fff" />
                    <Text style={styles.actionBtnText}>Hôpital le plus proche</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* History Section */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Historique récent</Text>
              <View style={styles.historyListContainer}>
                <ScrollView
                  nestedScrollEnabled
                  style={styles.historyScroll}
                  persistentScrollbar={true}
                  showsVerticalScrollIndicator={true}
                >
                  {history.map((record, index) => (
                    <View key={index} style={styles.historyItem}>
                      <View style={styles.historyLeft}>
                        <Text style={styles.historyTime}>
                          {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </Text>
                        <View style={styles.historyValues}>
                          <Text style={styles.historyValue}>Cœur: <Text style={{ fontWeight: 'bold' }}>{record.heartRate} BPM</Text></Text>
                          <Text style={styles.historyValue}>SpO2: <Text style={{ fontWeight: 'bold' }}>{record.spO2}%</Text></Text>
                          <Text style={styles.historyValue}>Temp: <Text style={{ fontWeight: 'bold' }}>{record.temperature}°C</Text></Text>
                        </View>
                      </View>
                      <Text style={[styles.historyStatus, { color: record.analysis?.status === 'Normal' ? '#2ecc71' : '#e74c3c' }]}>
                        {record.analysis?.status?.toLowerCase()}
                      </Text>
                    </View>
                  ))}
                </ScrollView>
              </View>
            </View>
          </View>
        )}

      </ScrollView>
    </View>
  );
}

type VitalCardProps = {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  value: string;
  color: string;
  indication: string;
};

function VitalCard({ icon, label, value, color, indication }: VitalCardProps) {
  return (
    <View style={styles.vitalCard}>
      <MaterialCommunityIcons name={icon} size={24} color={color} />
      <Text style={styles.vitalValue}>{value}</Text>
      <Text style={styles.vitalLabel}>{label}</Text>
      <Text style={[styles.vitalIndication, { color }]}>{indication}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    backgroundColor: '#fff',
  },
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
  content: {
    flexGrow: 1,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 8,
    color: Colors.text,
    textAlign: 'center',
  },
  status: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 18,
    textAlign: 'center',
  },
  connectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    marginBottom: 10,
  },
  connectBtnText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 10,
  },
  bluetoothRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 18,
  },
  bluetoothText: {
    fontSize: 15,
    marginLeft: 8,
    fontWeight: 'bold',
  },
  warningBox: {
    backgroundColor: '#fff8e6',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ffe3a1',
    padding: 12,
    marginHorizontal: 20,
    marginTop: 16,
  },
  warningText: {
    color: '#8a6d3b',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  devicesSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  devicesContainer: {
    marginTop: 4,
  },
  devicesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 10,
  },
  devicesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  scanToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.secondary,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  scanToggleText: {
    marginLeft: 6,
    color: Colors.primary,
    fontWeight: 'bold',
    fontSize: 13,
  },
  deviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.secondary,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  deviceItemConnected: {
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deviceText: {
    marginLeft: 8,
    flex: 1,
  },
  deviceName: {
    flex: 1,
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.text,
    marginLeft: 8,
  },
  deviceId: {
    fontSize: 10,
    color: '#666',
  },
  devicesEmpty: {
    fontSize: 13,
    color: '#777',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 4,
  },
  scanStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  scanStatusText: {
    marginLeft: 8,
    color: Colors.text,
    fontSize: 13,
  },
  pairBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  pairBtnConnected: {
    backgroundColor: Colors.secondary,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  pairBtnText: {
    color: Colors.white,
    fontWeight: 'bold',
    fontSize: 13,
  },
  pairBtnTextConnected: {
    color: Colors.primary,
  },
  vitalsBox: {
    padding: 0,
    marginBottom: 18,
  },
  vitalsRow: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
    gap: 4,
  },
  vitalCard: {
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 4,
    width: '23%',
    minHeight: 100,
    shadowColor: '#e6fcf7',
    shadowOffset: { width: -1, height: -1 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f3f3f3',
  },
  vitalValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 4,
    textAlign: 'center',
  },
  vitalLabel: {
    fontSize: 10,
    color: Colors.text,
    marginTop: 2,
    textAlign: 'center',
  },
  vitalIndication: {
    fontSize: 8,
    marginTop: 2,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  sectionContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginLeft: 8,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  anomaliesContainer: {
    marginBottom: 16,
  },
  subHeader: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7f8c8d',
    marginBottom: 8,
  },
  anomalyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff3e0',
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  anomalyText: {
    marginLeft: 8,
    color: '#d35400',
    fontSize: 14,
  },
  recommendationBox: {
    backgroundColor: '#e3f2fd',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  recommendationTitle: {
    color: '#1565c0',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  recommendationText: {
    color: '#1976d2',
    fontSize: 14,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
  },
  actionBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
    fontSize: 14,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f2f6',
  },
  historyLeft: {
    flex: 1,
  },
  historyTime: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 4,
  },
  historyValues: {
    flexDirection: 'row',
    gap: 12,
  },
  historyValue: {
    fontSize: 13,
    color: '#2c3e50',
  },
  historyStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  historyListContainer: {
    height: 150,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    borderRadius: 8,
    marginTop: 8,
  },
  historyScroll: {
    flex: 1,
  },
  connectionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 8,
  },
  connectionText: {
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 6,
  },
});
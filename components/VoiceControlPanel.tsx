import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { VoiceGuideState } from '@/hooks/useVoiceGuide';

interface VoiceControlPanelProps {
  isEnabled: boolean;
  state: VoiceGuideState;
  currentStep: number;
  totalSteps: number;
  onToggle: () => void;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

export default function VoiceControlPanel({
  isEnabled,
  state,
  currentStep,
  totalSteps,
  onToggle,
  onPlay,
  onPause,
  onStop,
  onNext,
  onPrevious,
}: VoiceControlPanelProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.voiceButton, isEnabled && styles.voiceButtonActive]}
          onPress={onToggle}
        >
          <Ionicons
            name={isEnabled ? 'volume-high' : 'volume-mute'}
            size={24}
            color={isEnabled ? Colors.white : Colors.text}
          />
          <Text style={[styles.voiceButtonText, isEnabled && styles.voiceButtonTextActive]}>
            {isEnabled ? 'Mode vocal activé' : 'Mode vocal désactivé'}
          </Text>
        </TouchableOpacity>
      </View>

      {isEnabled && (
        <View style={styles.controls}>
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>
              Étape {currentStep + 1} / {totalSteps}
            </Text>
          </View>

          <View style={styles.controlButtons}>
            <TouchableOpacity style={styles.controlButton} onPress={onPrevious} disabled={currentStep === 0}>
              <Ionicons
                name="play-skip-back"
                size={24}
                color={currentStep === 0 ? '#ccc' : Colors.primary}
              />
            </TouchableOpacity>

            {state === 'playing' ? (
              <TouchableOpacity style={styles.controlButton} onPress={onPause}>
                <Ionicons name="pause" size={32} color={Colors.primary} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.controlButton} onPress={onPlay}>
                <Ionicons name="play" size={32} color={Colors.primary} />
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.controlButton} onPress={onStop}>
              <Ionicons name="stop" size={24} color={Colors.primary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.controlButton}
              onPress={onNext}
              disabled={currentStep >= totalSteps - 1}
            >
              <Ionicons
                name="play-skip-forward"
                size={24}
                color={currentStep >= totalSteps - 1 ? '#ccc' : Colors.primary}
              />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    marginBottom: 12,
  },
  voiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  voiceButtonActive: {
    backgroundColor: Colors.primary,
  },
  voiceButtonText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  voiceButtonTextActive: {
    color: Colors.white,
  },
  controls: {
    marginTop: 12,
  },
  progressContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  progressText: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '500',
  },
  controlButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  controlButton: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
});


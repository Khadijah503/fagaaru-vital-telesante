import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';

export type VoiceGuideState = 'idle' | 'playing' | 'paused' | 'stopped';

export interface VoiceGuideStep {
  id: string;
  title: string;
  text: string;
  duration?: number;
}

export function useVoiceGuide() {
  const [isVoiceModeEnabled, setIsVoiceModeEnabled] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [state, setState] = useState<VoiceGuideState>('idle');
  const [sound, setSound] = useState<Audio.Sound | null>(null);

  const steps: VoiceGuideStep[] = [
    {
      id: '1',
      title: 'Port du masque',
      text: 'Bienvenue dans le guide de prévention épidémique. Étape 1: Port du masque. Assurez-vous que votre masque couvre bien le nez et la bouche. Ajustez les élastiques derrière les oreilles. Vérifiez qu\'il n\'y a pas d\'espaces entre le masque et votre visage.',
    },
    {
      id: '2',
      title: 'Hygiène des mains',
      text: 'Étape 2: Hygiène des mains. Lavez-vous les mains régulièrement avec du savon et de l\'eau pendant au moins 20 secondes. Mouillez vos mains, appliquez le savon, frottez la paume, le dos des mains, entre les doigts, les pouces et sous les ongles. Rincez et séchez avec une serviette propre.',
    },
    {
      id: '3',
      title: 'Distanciation sociale',
      text: 'Étape 3: Distanciation sociale. Maintenez une distance d\'au moins un mètre avec les autres personnes, surtout dans les espaces publics. Évitez les poignées de main et les embrassades.',
    },
    {
      id: '4',
      title: 'Ventilation',
      text: 'Étape 4: Ventilation. Aérez régulièrement les espaces fermés en ouvrant les fenêtres. Cela permet de réduire la concentration de particules en suspension dans l\'air.',
    },
    {
      id: '5',
      title: 'Vaccination',
      text: 'Étape 5: Vaccination. Faites-vous vacciner selon le calendrier vaccinal recommandé par les autorités sanitaires. Les vaccins sont un moyen efficace de prévention.',
    },
  ];

  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  const startVoiceGuide = async () => {
    if (steps.length === 0) return;

    setIsVoiceModeEnabled(true);
    setCurrentStep(0);
    setState('playing');
    await speakStep(0);
  };

  const speakStep = async (stepIndex: number) => {
    if (stepIndex >= steps.length) {
      setState('idle');
      setIsVoiceModeEnabled(false);
      return;
    }

    const step = steps[stepIndex];
    setCurrentStep(stepIndex);
    setState('playing');

    await Speech.speak(step.text, {
      language: 'fr-FR',
      pitch: 1.0,
      rate: 0.9,
      onDone: () => {
        // Auto-advance après un court délai
        setTimeout(() => {
          if (state === 'playing') {
            speakStep(stepIndex + 1);
          }
        }, 1000);
      },
      onStopped: () => {
        setState('stopped');
      },
    });
  };

  const pauseVoiceGuide = () => {
    Speech.stop();
    setState('paused');
  };

  const resumeVoiceGuide = () => {
    if (state === 'paused') {
      setState('playing');
      speakStep(currentStep);
    }
  };

  const stopVoiceGuide = () => {
    Speech.stop();
    setState('stopped');
    setIsVoiceModeEnabled(false);
    setCurrentStep(0);
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      Speech.stop();
      speakStep(currentStep + 1);
    }
  };

  const previousStep = () => {
    if (currentStep > 0) {
      Speech.stop();
      speakStep(currentStep - 1);
    }
  };

  const speakText = async (text: string) => {
    await Speech.speak(text, {
      language: 'fr-FR',
      pitch: 1.0,
      rate: 0.9,
    });
  };

  return {
    isVoiceModeEnabled,
    currentStep,
    state,
    steps,
    startVoiceGuide,
    pauseVoiceGuide,
    resumeVoiceGuide,
    stopVoiceGuide,
    nextStep,
    previousStep,
    speakText,
    toggleVoiceMode: () => {
      if (isVoiceModeEnabled) {
        stopVoiceGuide();
      } else {
        startVoiceGuide();
      }
    },
  };
}


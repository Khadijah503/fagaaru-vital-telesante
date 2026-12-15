import { API_CONFIG } from '@/config/api';
import { Colors } from '@/constants/Colors';
import { getGeminiResponse } from '@/services/geminiService';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import React, { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Markdown from 'react-native-markdown-display';

// Type pour les messages
type Message = {
  from: 'user' | 'ia';
  text: string;
  time: string;
  actions: Array<{ label: string, action: string, icon: string }>;
  attachment?: {
    uri: string;
    name?: string;
    mimeType?: string;
    size?: number;
  } | null;
};

function getTimeString() {
  const d = new Date();
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function formatBytes(bytes?: number) {
  if (!bytes && bytes !== 0) return 'taille inconnue';
  const sizes = ['octets', 'Ko', 'Mo', 'Go', 'To'];
  if (bytes === 0) return '0 octet';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(value < 10 && i > 0 ? 1 : 0)} ${sizes[i]}`;
}

function getWelcomeMessage(language: 'fr' | 'en' | 'wo') {
  const messages = {
    fr: 'Bonjour, je suis MediBot , votre chatbot médical. Décris tes symptômes ou pose ta question.',
    en: 'Hello, I am MediBot, your medical chatbot. Describe your symptoms or ask your question.',
    wo: 'Salamalekum, mane MediBot, sa chatbot médical. Wakh sama symptômes walla laaj sama question.'
  };
  return messages[language] || messages.fr;
}



// Fonction pour détecter les actions rapides basées sur le contenu
function detectActions(text: string, language: 'fr' | 'en' | 'wo'): Array<{ label: string, action: string, icon: string }> {
  const actions: Array<{ label: string, action: string, icon: string }> = [];

  const lowerText = text.toLowerCase();

  // Détecter si une consultation médicale est recommandée
  if (lowerText.includes('médecin') || lowerText.includes('consultation') || lowerText.includes('doctor') ||
    lowerText.includes('urgent') || lowerText.includes('urgence') || lowerText.includes('critical')) {
    const labels = {
      fr: 'Prendre rendez-vous',
      en: 'Book appointment',
      wo: 'Defar rendez-vous'
    };
    actions.push({ label: labels[language], action: 'consultation', icon: 'doctor' });
  }

  // Détecter si les signes vitaux sont mentionnés
  if (lowerText.includes('température') || lowerText.includes('fréquence') || lowerText.includes('temperature') ||
    lowerText.includes('heart rate') || lowerText.includes('vital') || lowerText.includes('signes vitaux')) {
    const labels = {
      fr: 'Voir signes vitaux',
      en: 'View vitals',
      wo: 'Gis signes vitaux'
    };
    actions.push({ label: labels[language], action: 'vitals', icon: 'heart-pulse' });
  }

  // Détecter si des services de santé sont mentionnés
  if (lowerText.includes('pharmacie') || lowerText.includes('hôpital') || lowerText.includes('pharmacy') ||
    lowerText.includes('hospital') || lowerText.includes('service') || lowerText.includes('santé')) {
    const labels = {
      fr: 'Services de santé',
      en: 'Health services',
      wo: 'Services santé'
    };
    actions.push({ label: labels[language], action: 'map', icon: 'map' });
  }

  return actions;
}

// Fonction pour sauvegarder l'historique
async function saveChatHistory(messages: Message[]) {
  try {
    const history = await AsyncStorage.getItem('medibot_history');
    const historyArr = history ? JSON.parse(history) : [];
    // On ajoute la nouvelle conversation si elle n'est pas vide
    if (messages.length > 1) {
      historyArr.push({ date: new Date().toISOString(), messages });
      await AsyncStorage.setItem('medibot_history', JSON.stringify(historyArr));
    }
  } catch (e) {
    console.log('Erreur sauvegarde historique:', e);
  }
}

export default function DiagnosisScreen() {
  const [messages, setMessages] = useState<Message[]>([
    { from: 'ia', text: getWelcomeMessage('fr'), time: getTimeString(), actions: [] },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<'fr' | 'en' | 'wo'>('fr');
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [chatHistory, setChatHistory] = useState<any[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const scrollRef = useRef<ScrollView | null>(null);
  const router = useRouter();

  // Charger l'historique au besoin
  const loadHistory = async () => {
    try {
      const history = await AsyncStorage.getItem('medibot_history');
      setChatHistory(history ? JSON.parse(history) : []);
    } catch (e) {
      setChatHistory([]);
    }
  };

  // Ouvrir le modal historique
  const openHistory = async () => {
    await loadHistory();
    setHistoryModalVisible(true);
  };

  // Relire une discussion
  const handleReplayChat = (chat: any) => {
    setMessages(chat.messages);
    setHistoryModalVisible(false);
  };

  // Nouvelle discussion
  const handleNewChat = () => {
    setMessages([{ from: 'ia', text: getWelcomeMessage(selectedLanguage), time: getTimeString(), actions: [] }]);
    setInput('');
    setLoading(false);
    setHistoryModalVisible(false);
  };

  // Mettre à jour le message de bienvenue quand la langue change
  useEffect(() => {
    if (messages.length === 1 && messages[0].from === 'ia') {
      setMessages([{ from: 'ia', text: getWelcomeMessage(selectedLanguage), time: getTimeString(), actions: [] }]);
    }
  }, [selectedLanguage]);

  // Fonction pour gérer les actions rapides
  const handleAction = (action: string) => {
    switch (action) {
      case 'consultation':
        router.push('/(tabs)/consultation');
        break;
      case 'vitals':
        router.push('/(tabs)/vitals');
        break;
      case 'map':
        router.push('/(tabs)/map');
        break;
      case 'profile':
        router.push('/(tabs)/profile');
        break;
      default:
        console.log('Action non reconnue:', action);
    }
  };

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        multiple: false,
        copyToCacheDirectory: true,
        type: '*/*',
      } as any);

      // Support API variations (canceled + assets[])
      // @ts-ignore
      const canceled = result?.canceled ?? result?.type === 'cancel';
      if (canceled) return;
      // Normaliser l'asset selon la forme retournée par expo-document-picker
      type AnyAsset = { uri?: string; name?: string; mimeType?: string; size?: number; mimeTypes?: string[] };
      const anyResult = result as unknown as { assets?: AnyAsset[] } & AnyAsset;
      const asset: AnyAsset | undefined = (anyResult.assets && anyResult.assets[0]) ? anyResult.assets[0] : anyResult;
      const attachment = {
        uri: (asset?.uri as string) || '',
        name: (asset?.name as string) || undefined,
        mimeType: (asset?.mimeType as string) || (asset?.mimeTypes && asset.mimeTypes[0]) || undefined,
        size: (asset?.size as number) || undefined,
      };

      const userMsg: Message = {
        from: 'user',
        text: `Fichier importé: ${attachment.name || 'document'} (${attachment.mimeType || 'type inconnu'}, ${formatBytes(attachment.size)})`,
        time: getTimeString(),
        actions: [],
        attachment,
      };

      setMessages(prev => {
        const newMsgs = [...prev, userMsg];
        saveChatHistory(newMsgs);
        return newMsgs;
      });
      setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (e) {
      console.log('Erreur sélection document:', e);
    }
  };

  const startRecording = async () => {
    try {
      // Demander les permissions
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        console.log('Permission refusée pour l\'enregistrement audio');
        return;
      }

      // Configurer l'audio
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      // Démarrer l'enregistrement
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
      setIsRecording(true);
    } catch (err) {
      console.error('Erreur lors du démarrage de l\'enregistrement:', err);
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    try {
      setIsRecording(false);
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);

      if (uri) {
        // Convertir l'audio en base64 pour l'envoyer à Google Speech-to-Text
        try {
          // Utiliser expo-file-system pour lire le fichier audio
          const base64Audio = await FileSystem.readAsStringAsync(uri, {
            encoding: 'base64',
          });

          // Appeler Google Speech-to-Text API
          const apiKey = API_CONFIG.GEMINI_API_KEY;
          const languageMap = {
            fr: 'fr-FR',
            en: 'en-US',
            wo: 'wo-SN',
          };

          const speechResponse = await fetch(
            `https://speech.googleapis.com/v1/speech:recognize?key=${apiKey}`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                config: {
                  encoding: 'LINEAR16',
                  sampleRateHertz: 44100,
                  languageCode: languageMap[selectedLanguage] || 'fr-FR',
                  enableAutomaticPunctuation: true,
                },
                audio: {
                  content: base64Audio,
                },
              }),
            }
          );

          const speechData = await speechResponse.json();

          let transcribedText = '';
          if (speechData.results && speechData.results.length > 0) {
            transcribedText = speechData.results[0].alternatives[0].transcript;
          } else {
            // Si la transcription échoue, utiliser un message par défaut
            const defaultMessages = {
              fr: "Désolé, je n'ai pas pu comprendre l'audio. Veuillez réessayer.",
              en: "Sorry, I couldn't understand the audio. Please try again.",
              wo: "Naan, xam-uma audio bi. Jébbal ci moment yi."
            };
            transcribedText = defaultMessages[selectedLanguage] || defaultMessages.fr;
          }

          const userMsg: Message = {
            from: 'user',
            text: transcribedText,
            time: getTimeString(),
            actions: [],
          };

          setMessages(prev => {
            const newMsgs = [...prev, userMsg];
            saveChatHistory(newMsgs);
            return newMsgs;
          });
          setInput(transcribedText);

          // Envoyer le message automatiquement si la transcription a réussi
          if (speechData.results && speechData.results.length > 0) {
            setTimeout(() => {
              sendMessage();
            }, 500);
          }
        } catch (transcriptionError) {
          console.error('Erreur lors de la transcription:', transcriptionError);
          // En cas d'erreur, afficher un message
          const errorMessages = {
            fr: "Erreur lors de la transcription audio. Veuillez réessayer.",
            en: "Error during audio transcription. Please try again.",
            wo: "Problème ci transcription audio bi. Jébbal ci moment yi."
          };
          setInput(errorMessages[selectedLanguage] || errorMessages.fr);
        }
      }
    } catch (err) {
      console.error('Erreur lors de l\'arrêt de l\'enregistrement:', err);
    }
  };

  const speakText = async (text: string) => {
    try {
      const languageMap = {
        fr: 'fr-FR',
        en: 'en-US',
        wo: 'fr-FR', // Utiliser la voix française pour le wolof phonétique
      };

      await Speech.speak(text, {
        language: languageMap[selectedLanguage] || 'fr-FR',
        pitch: 1.0,
        rate: 0.75, // Légèrement plus lent pour le wolof phonétique
      });
    } catch (err) {
      console.error('Erreur lors de la synthèse vocale:', err);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg: Message = { from: 'user', text: input.trim(), time: getTimeString(), actions: [] };
    setMessages(prev => {
      const newMsgs = [...prev, userMsg];
      saveChatHistory(newMsgs);
      return newMsgs;
    });
    setInput('');
    setLoading(true);
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 100);

    // On envoie tout l'historique (sauf les timestamps) à Gemini avec la langue sélectionnée
    const iaText = await getGeminiResponse(userMsg.text, [...messages, userMsg].map(m => ({ from: m.from, text: m.text })), selectedLanguage);

    // Détecter les actions rapides basées sur le contenu de la réponse
    const actions = detectActions(iaText, selectedLanguage);

    const iaMsg: Message = { from: 'ia', text: iaText, time: getTimeString(), actions };
    setMessages(prev => {
      const newMsgs = [...prev, iaMsg];
      saveChatHistory(newMsgs);
      return newMsgs;
    });
    setLoading(false);
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 100);

    // Synthèse vocale de la réponse de l'IA
    speakText(iaText);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#f8f9fa' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>MediBot</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', position: 'absolute', right: 16, top: 18 }}>
            <TouchableOpacity onPress={openHistory} style={{ marginRight: 12 }}>
              <MaterialCommunityIcons name="clock-time-four-outline" size={24} color={Colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleNewChat}>
              <MaterialCommunityIcons name="plus-circle-outline" size={26} color={Colors.primary} />
            </TouchableOpacity>
          </View>
          <View style={styles.langNav}>
            <TouchableOpacity
              style={[styles.langFlagBtn, selectedLanguage === 'en' && styles.langFlagBtnSelected]}
              onPress={() => setSelectedLanguage('en')}
            >
              <Text style={[styles.langFlag, selectedLanguage === 'en' && styles.langFlagSelected]}>🇬🇧</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.langFlagBtn, selectedLanguage === 'fr' && styles.langFlagBtnSelected]}
              onPress={() => setSelectedLanguage('fr')}
            >
              <Text style={[styles.langFlag, selectedLanguage === 'fr' && styles.langFlagSelected]}>🇫🇷</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.langFlagBtn, selectedLanguage === 'wo' && styles.langFlagBtnSelected]}
              onPress={() => setSelectedLanguage('wo')}
            >
              <Text style={[styles.langFlag, selectedLanguage === 'wo' && styles.langFlagSelected]}>🇸🇳</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.chatBox}>
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={{ paddingTop: 0, paddingBottom: 12 }}
            style={{ flex: 1 }}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          >
            {messages.map((msg, idx) => (
              <View key={idx} style={msg.from === 'user' ? styles.userRow : styles.iaRow}>
                <View style={msg.from === 'user' ? styles.userBubble : styles.iaBubble}>
                  {msg.from === 'user' ? (
                    <Text style={styles.userText}>{msg.text}</Text>
                  ) : (
                    <Markdown style={markdownStyles}>{msg.text}</Markdown>
                  )}
                  {msg.attachment && (
                    <View style={styles.attachmentRow}>
                      <MaterialCommunityIcons name="file-document-outline" size={16} color={Colors.primary} />
                      <Text style={msg.from === 'user' ? styles.userText : styles.iaText}>
                        {(msg.attachment.name || 'Fichier')} ({msg.attachment.mimeType || 'type inconnu'})
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={styles.metaText}>{msg.time}</Text>

                {/* Actions rapides pour les messages de l'IA */}
                {msg.from === 'ia' && msg.actions.length > 0 && (
                  <View style={styles.actionsContainer}>
                    {msg.actions.map((action, actionIdx) => (
                      <TouchableOpacity
                        key={actionIdx}
                        style={styles.actionButton}
                        onPress={() => handleAction(action.action)}
                      >
                        <MaterialCommunityIcons name={action.icon as any} size={16} color={Colors.primary} />
                        <Text style={styles.actionText}>{action.label}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            ))}
            {loading && (
              <View style={styles.iaRow}>
                <View style={styles.iaBubble}>
                  <Text style={styles.iaText}>L'IA réfléchit…</Text>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
        <View style={styles.inputRowFixed}>
          <TextInput
            style={styles.input}
            placeholder="Votre message"
            value={input}
            onChangeText={setInput}
            onSubmitEditing={sendMessage}
            placeholderTextColor="#bbb"
            multiline
            blurOnSubmit={false}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
            <MaterialCommunityIcons name="send" size={22} color={Colors.white} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconBtn, isRecording && styles.recordingBtn]}
            onPress={isRecording ? stopRecording : startRecording}
          >
            <MaterialCommunityIcons
              name={isRecording ? "stop-circle" : "microphone-outline"}
              size={22}
              color={isRecording ? Colors.danger : Colors.primary}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={handlePickDocument}>
            <MaterialCommunityIcons name="paperclip" size={22} color={Colors.primary} />
          </TouchableOpacity>
        </View>
        <Modal visible={historyModalVisible} animationType="slide" onRequestClose={() => setHistoryModalVisible(false)}>
          <View style={{ flex: 1, backgroundColor: '#fff', paddingTop: 60 }}>
            <Text style={{ fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 }}>Historique des discussions</Text>
            <FlatList
              data={chatHistory}
              keyExtractor={(_, idx) => idx.toString()}
              renderItem={({ item, index }) => (
                <TouchableOpacity
                  style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#eee' }}
                  onPress={() => handleReplayChat(item)}
                >
                  <Text style={{ fontWeight: 'bold', color: Colors.primary }}>Discussion du {new Date(item.date).toLocaleString()}</Text>
                  <Text numberOfLines={1} style={{ color: '#888', marginTop: 4 }}>{item.messages[1]?.text || '...'}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text style={{ textAlign: 'center', color: '#888', marginTop: 40 }}>Aucune discussion enregistrée.</Text>}
            />
            <TouchableOpacity onPress={() => setHistoryModalVisible(false)} style={{ alignSelf: 'center', marginTop: 20, marginBottom: 32 }}>
              <MaterialCommunityIcons name="close-circle" size={36} color={Colors.primary} />
              <Text style={{ color: Colors.primary, fontWeight: 'bold', marginTop: 4 }}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </Modal>
      </View>
    </KeyboardAvoidingView>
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
    flexDirection: 'row',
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
    flex: 1,
  },
  langNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 16,
  },
  langFlagBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 2,
  },
  langFlagBtnSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  langFlag: {
    fontSize: 18,
    color: Colors.primary,
  },
  langFlagSelected: {
    color: '#fff',
  },
  chatBox: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 0,
    marginBottom: 0,
    minHeight: 0
  },
  iaRow: {
    alignItems: 'flex-start',
    marginBottom: 10,
    marginLeft: 12,
  },
  userRow: {
    alignItems: 'flex-end',
    marginBottom: 10,
    marginRight: 12,
  },
  iaBubble: {
    backgroundColor: '#f1f3f6',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    maxWidth: '80%',
  },
  userBubble: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    maxWidth: '80%',
  },
  iaText: {
    color: '#222',
    fontSize: 16,
  },
  userText: {
    color: '#fff',
    fontSize: 16,
  },
  metaText: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
    marginLeft: 4,
    marginRight: 4,
  },
  inputRowFixed: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#d1d5db',
    paddingHorizontal: 8,
    paddingVertical: 8,
    marginBottom: 48,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    fontSize: 16,
    color: '#222',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(46,216,182,0.15)',
    borderRadius: 12,
    marginRight: 6,
  },
  sendBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 10,
    marginLeft: 2,
  },
  iconBtn: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 8,
    marginLeft: 2,
    borderWidth: 1,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordingBtn: {
    backgroundColor: Colors.danger,
    borderColor: Colors.danger,
  },
  headerBoxFixed: {
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingTop: 48,
    paddingBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
    zIndex: 20,
  },
  actionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    marginTop: 8,
    marginBottom: 8,
    paddingHorizontal: 10,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  actionText: {
    marginLeft: 8,
    fontSize: 14,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  attachmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    columnGap: 6,
  },
});

// Styles pour le formatage Markdown des réponses de l'IA
const markdownStyles = StyleSheet.create({
  body: {
    color: '#222',
    fontSize: 16,
    lineHeight: 22,
  },
  heading1: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 8,
  },
  heading2: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 6,
  },
  heading3: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 4,
  },
  paragraph: {
    marginBottom: 8,
    lineHeight: 22,
  },
  list_item: {
    marginBottom: 4,
    lineHeight: 22,
  },
  bullet_list: {
    marginBottom: 8,
  },
  ordered_list: {
    marginBottom: 8,
  },
  strong: {
    fontWeight: 'bold',
    color: '#222',
  },
  em: {
    fontStyle: 'italic',
  },
  code_inline: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    fontFamily: 'monospace',
  },
  code_block: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
    fontFamily: 'monospace',
  },
  blockquote: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
    paddingLeft: 12,
    marginVertical: 8,
    fontStyle: 'italic',
  },
}); 
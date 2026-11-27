import React, { useEffect, useState } from 'react';
import {
  SafeAreaView, View, Text, Pressable, TextInput, StyleSheet,
  ScrollView, Linking, Platform, ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Speech from 'expo-speech';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';

export default function App() {
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [heard, setHeard] = useState('');
  const [reply, setReply] = useState('Assalam-o-alaikum! Main JARVIS hoon. Mic dabao aur baat karo.');
  const [manual, setManual] = useState('');

  useSpeechRecognitionEvent('start', () => setListening(true));
  useSpeechRecognitionEvent('end', () => setListening(false));
  useSpeechRecognitionEvent('result', (event) => {
    const text = event.results?.[0]?.transcript || '';
    if (text) {
      setHeard(text);
      runCommand(text);
    }
  });
  useSpeechRecognitionEvent('error', (event) => {
    setListening(false);
    setBusy(false);
    setReply(`Voice error: ${event.message || event.error || 'Dobara koshish karo.'}`);
  });

  useEffect(() => () => { try { ExpoSpeechRecognitionModule.stop(); } catch (_) {} }, []);

  const speak = (text) => {
    Speech.stop();
    Speech.speak(text, { language: 'ur-PK', rate: 0.95 });
  };

  const startListening = async () => {
    try {
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) {
        setReply('Microphone permission allow karo, phir dobara try karo.');
        return;
      }
      setHeard('');
      setReply('Sun raha hoon...');
      ExpoSpeechRecognitionModule.start({
        lang: 'ur-PK', interimResults: false, continuous: false, maxAlternatives: 1,
      });
    } catch (error) {
      setReply('Voice start nahi ho saki. Permission check karo.');
    }
  };

  const openAppOrSite = async (name, urls) => {
    for (const url of urls) {
      try {
        const can = await Linking.canOpenURL(url);
        if (can) { await Linking.openURL(url); return true; }
      } catch (_) {}
    }
    setReply(`${name} open nahi hua. App installed hai ya nahi check karo.`);
    return false;
  };

  async function runCommand(raw) {
    const q = raw.toLowerCase().trim();
    setBusy(true);
    try {
      if (q.includes('whatsapp') || q.includes('واٹس ایپ')) {
        setReply('WhatsApp khol raha hoon.');
        await openAppOrSite('WhatsApp', ['whatsapp://', 'https://www.whatsapp.com']);
      } else if (q.includes('youtube') || q.includes('یوٹیوب')) {
        setReply('YouTube khol raha hoon.');
        await openAppOrSite('YouTube', ['vnd.youtube://', 'https://www.youtube.com']);
      } else if (q.includes('google') || q.includes('گوگل')) {
        setReply('Google khol raha hoon.');
        await Linking.openURL('https://www.google.com');
      } else if (q.includes('chrome') || q.includes('browser') || q.includes('براوزر')) {
        setReply('Browser khol raha hoon.');
        await Linking.openURL('https://www.google.com');
      } else if (q.includes('time') || q.includes('waqt') || q.includes('وقت')) {
        const now = new Date().toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' });
        const answer = `Abhi ${now} baj rahe hain.`;
        setReply(answer); speak(answer);
      } else if (q.includes('stop') || q.includes('band') || q.includes('روکو')) {
        Speech.stop();
        setReply('Theek hai.');
      } else {
        const answer = `Maine suna: ${raw}. Abhi main WhatsApp, YouTube, Google aur time ke commands samajhta hoon. Zyada commands aglay version mein add karenge.`;
        setReply(answer);
        speak(answer);
      }
    } finally { setBusy(false); }
  }

  const submitManual = () => {
    const value = manual.trim();
    if (!value) return;
    setHeard(value);
    setManual('');
    runCommand(value);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.kicker}>PERSONAL VOICE ASSISTANT</Text>
        <Text style={styles.logo}>JARVIS</Text>
        <Text style={styles.sub}>Aapka voice assistant</Text>

        <View style={styles.orbWrap}>
          <Pressable onPress={listening ? () => ExpoSpeechRecognitionModule.stop() : startListening} style={[styles.mic, listening && styles.micOn]}>
            {busy ? <ActivityIndicator color="#fff" size="large" /> : <Text style={styles.micIcon}>{listening ? '■' : '🎙'}</Text>}
          </Pressable>
          <Text style={styles.status}>{listening ? 'SUN RAHA HOON...' : 'BAAT KARNE KE LIYE MIC DABAYEIN'}</Text>
        </View>

        <View style={styles.panel}>
          <Text style={styles.label}>Aapne kaha</Text>
          <Text style={styles.body}>{heard || 'Abhi koi command nahi.'}</Text>
          <View style={styles.line} />
          <Text style={styles.label}>JARVIS</Text>
          <Text style={styles.body}>{reply}</Text>
        </View>

        <Text style={styles.label}>Ya command type karein</Text>
        <View style={styles.inputRow}>
          <TextInput value={manual} onChangeText={setManual} placeholder="WhatsApp kholo" placeholderTextColor="#777" style={styles.input} onSubmitEditing={submitManual} returnKeyType="send" />
          <Pressable onPress={submitManual} style={styles.send}><Text style={styles.sendText}>GO</Text></Pressable>
        </View>

        <Text style={styles.examples}>Try: “WhatsApp kholo”  •  “YouTube kholo”  •  “Google kholo”  •  “Time batao”</Text>
        <Text style={styles.note}>Abhi yeh basic version hai. Hamesha mic dabakar bolna hoga. Background wake word, full phone control aur AI internet chat abhi shamil nahi hain.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#07090d' },
  container: { flexGrow: 1, padding: 24, alignItems: 'center', justifyContent: 'center' },
  kicker: { color: '#7e8da8', fontSize: 10, letterSpacing: 3, marginTop: 22 },
  logo: { color: '#f4f7ff', fontSize: 42, fontWeight: '900', letterSpacing: 8, marginTop: 8 },
  sub: { color: '#8e9bb0', fontSize: 13, marginTop: 5 },
  orbWrap: { alignItems: 'center', marginVertical: 34 },
  mic: { width: 142, height: 142, borderRadius: 100, backgroundColor: '#17243a', borderWidth: 2, borderColor: '#5577aa', alignItems: 'center', justifyContent: 'center', elevation: 12 },
  micOn: { backgroundColor: '#293c5b', borderColor: '#b8d4ff' },
  micIcon: { fontSize: 48, color: '#fff' },
  status: { color: '#9aabc5', fontSize: 10, letterSpacing: 1.5, marginTop: 18, textAlign: 'center' },
  panel: { width: '100%', backgroundColor: '#101722', borderColor: '#26364c', borderWidth: 1, borderRadius: 18, padding: 18, marginBottom: 24 },
  label: { color: '#8ea6c9', fontSize: 11, letterSpacing: 1.5, marginBottom: 8, alignSelf: 'flex-start' },
  body: { color: '#eef3fb', fontSize: 15, lineHeight: 23 },
  line: { height: 1, backgroundColor: '#28374b', marginVertical: 14 },
  inputRow: { flexDirection: 'row', width: '100%', marginTop: 2, marginBottom: 14 },
  input: { flex: 1, minHeight: 48, borderWidth: 1, borderColor: '#34465f', borderRadius: 12, paddingHorizontal: 14, color: '#fff', backgroundColor: '#101722' },
  send: { marginLeft: 8, minWidth: 58, borderRadius: 12, backgroundColor: '#426a9f', alignItems: 'center', justifyContent: 'center' },
  sendText: { color: '#fff', fontWeight: '800' },
  examples: { color: '#8091aa', fontSize: 11, lineHeight: 19, textAlign: 'center' },
  note: { color: '#65748b', fontSize: 10, lineHeight: 16, textAlign: 'center', marginTop: 22, marginBottom: 20 },
});

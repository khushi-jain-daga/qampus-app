import React, { useRef, useState, useEffect } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { useRouter, Stack } from "expo-router";

// Keep the AI initialization outside so it doesn't re-initialize on every render
const genAI = new GoogleGenerativeAI("AIzaSyAGNErxVD3W8j8hPO7qVv0f6oiSDq4Bhps");

export default function ChatScreen() {
  const router = useRouter(); 
  
  // FIX: Moved useState and useEffect INSIDE the ChatScreen component
  const [knowledge, setKnowledge] = useState(null);

  useEffect(() => {
    // Point this to your FastAPI backend
    fetch('http://127.0.0.1:8000/api/chat') 
      .then(response => response.json())
      .then(data => setKnowledge(data))
      .catch(error => console.error("Error fetching knowledge:", error));
  }, []);

  const [messages, setMessages] = useState([
    {
      text: "Hi! I'm Qampus AI, your JECRC Intelligence Hub. I know everything about Admissions, Hostels, Placements, and the 6th Sem Syllabus. How can I help?",
      isUser: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    },
  ]);
  
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const askAI = async () => {
    if (!input.trim()) return;

    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { text: input, isUser: true, timestamp: currentTime };
    
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    setInput("");

    try {
      const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
      });

      const systemInstruction = `
        You are 'Qampus AI', an expert assistant for JECRC University students.
        
        KNOWLEDGE BASE:
        ${JSON.stringify(knowledge)}
        
        RULES:
        1. Use ONLY the provided data to answer.
        2. Keep answers concise, professional, and helpful.
        3. Do NOT use markdown symbols like ** or * in your response. Output clean, plain text only.
        4. If the info isn't in the data, politely say "I'm not sure about that, please check with the Registrar's office".
      `;

      const result = await model.generateContent([systemInstruction, input]);
      const response = await result.response;
      const botText = response.text();

      setMessages((prev) => [
        ...prev, 
        { 
          text: botText, 
          isUser: false, 
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
        }
      ]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          text: "I'm having trouble connecting to my knowledge base. Please check your network.",
          isUser: false,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
      ]);
    }

    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "padding"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0} 
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color="#FFF" />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="sparkles" size={16} color="#D4AF37" />
              <Text style={styles.headerText}>Qampus AI</Text>
            </View>
            <Text style={styles.headerSub}>JECRC Knowledge Engine</Text>
          </View>
        </View>

        <ScrollView
          ref={scrollViewRef}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          style={styles.chatWindow}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled" 
        >
          {messages.map((m, i) => (
            <View
              key={i}
              style={[
                styles.bubbleWrapper,
                m.isUser ? styles.userWrapper : styles.aiWrapper,
              ]}
            >
              {!m.isUser && (
                <View style={styles.aiHeaderRow}>
                  <Ionicons name="hardware-chip-outline" size={16} color="#D4AF37" />
                  <Text style={styles.aiTitle}> Qampus Intelligence</Text>
                </View>
              )}
              
              <View style={[styles.bubble, m.isUser ? styles.userBubble : styles.aiBubble]}>
                <Text style={m.isUser ? styles.userText : styles.aiText}>
                  {m.text}
                </Text>
              </View>

              {!m.isUser && (
                 <View style={styles.verifiedTag}>
                   <Ionicons name="checkmark-circle" size={12} color="#D4AF37" />
                   <Text style={styles.verifiedText}> Verified by JECRC Knowledge Base</Text>
                 </View>
              )}
              
              <Text style={m.isUser ? styles.timestampUser : styles.timestampAI}>
                {m.timestamp}
              </Text>
            </View>
          ))}
          
          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color="#D4AF37" />
              <Text style={styles.loadingText}>Qampus is thinking...</Text>
            </View>
          )}
        </ScrollView>

        <View style={styles.inputArea}>
          <TextInput
            value={input}
            onChangeText={setInput}
            style={styles.input}
            placeholder="Ask about admissions, hostels..."
            placeholderTextColor="#666"
            multiline
          />
          <TouchableOpacity
            onPress={askAI}
            style={styles.sendButton}
            disabled={loading}
          >
            <Ionicons name="send" size={20} color="#0A0F24" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A0A0A" },
  header: { 
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20, 
    paddingTop: Platform.OS === 'ios' ? 60 : 45, 
    paddingBottom: 15,
    backgroundColor: '#0A0A0A', 
    borderBottomWidth: 1,
    borderBottomColor: '#222' 
  },
  backBtn: { padding: 5 },
  headerCenter: { alignItems: 'center' },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
  headerText: { color: '#FFF', fontSize: 18, fontWeight: '900', marginLeft: 6, letterSpacing: 0.5 },
  headerSub: { color: '#888', fontSize: 11, fontWeight: '600' },
  onlineBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,255,127,0.1)', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(0,255,127,0.3)' },
  greenDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#00FF7F', marginRight: 4 },
  onlineText: { color: '#00FF7F', fontSize: 10, fontWeight: 'bold' },
  chatWindow: { flex: 1, padding: 15 },
  bubbleWrapper: { marginBottom: 25, maxWidth: '90%' },
  userWrapper: { alignSelf: 'flex-end' },
  aiWrapper: { alignSelf: 'flex-start' },
  aiHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, paddingLeft: 4 },
  aiTitle: { color: '#D4AF37', fontSize: 13, fontWeight: 'bold', letterSpacing: 0.5 },
  bubble: { padding: 16, borderRadius: 20, elevation: 5 },
  userBubble: { backgroundColor: '#1A1A1A', borderBottomRightRadius: 4, borderWidth: 1, borderColor: '#333' },
  aiBubble: { backgroundColor: '#1A1A1A', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: '#D4AF37' },
  userText: { color: '#FFF', fontSize: 15, lineHeight: 22 },
  aiText: { color: '#E0E0E0', fontSize: 15, lineHeight: 24 },
  verifiedTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(212, 175, 55, 0.1)', padding: 6, borderRadius: 6, marginTop: 8, alignSelf: 'flex-start', borderWidth: 1, borderColor: 'rgba(212, 175, 55, 0.3)' },
  verifiedText: { color: '#D4AF37', fontSize: 10, fontWeight: 'bold' },
  timestampUser: { color: '#666', fontSize: 10, alignSelf: 'flex-end', marginTop: 6 },
  timestampAI: { color: '#666', fontSize: 10, alignSelf: 'flex-start', marginTop: 6, marginLeft: 4 },
  loadingContainer: { flexDirection: "row", alignItems: "center", padding: 10, marginBottom: 20 },
  loadingText: { marginLeft: 8, color: "#D4AF37", fontStyle: "italic", fontWeight: "bold" },
  inputArea: { 
    flexDirection: "row", 
    padding: 15, 
    paddingBottom: Platform.OS === 'ios' ? 25 : 20,
    backgroundColor: "#1A1A1A", 
    alignItems: "center", 
    borderTopWidth: 1, 
    borderColor: "#333" 
  },
  input: { flex: 1, backgroundColor: "#0A0A0A", color: "#FFF", borderRadius: 25, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14, marginRight: 12, fontSize: 15, maxHeight: 100, borderWidth: 1, borderColor: '#333' },
  sendButton: { backgroundColor: "#D4AF37", width: 50, height: 50, borderRadius: 25, justifyContent: "center", alignItems: "center", shadowColor: '#D4AF37', shadowOpacity: 0.3, shadowRadius: 5, elevation: 4 },
});
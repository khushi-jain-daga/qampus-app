import { Ionicons } from "@expo/vector-icons";
import { qampusApiHeaders, qampusApiUrl } from "@/constants/api";
import { Stack, useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type ChatMessage = {
  text: string;
  isUser: boolean;
  timestamp: string;
  verified?: boolean;
  error?: boolean;
  action?: string;
  sources?: { id: string; branch: string; published: string; deadline: string }[];
};

type ChatApiResponse = {
  status?: string;
  detail?: string;
  response?: {
    text?: string;
    verified?: boolean;
    provider?: string;
    action?: string;
    sources?: ChatMessage["sources"];
  } | string;
  text?: string;
};

function timestamp() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ChatScreen() {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      text: "Hi! I'm Qampus AI. Ask me about campus facilities, admissions, hostels, placements, the available syllabus, or classroom status.",
      isUser: false,
      timestamp: timestamp(),
      verified: false,
    },
  ]);

  const [input, setInput] = useState("");
  const [demo, setDemo] = useState(false);
  const [branch, setBranch] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const askAI = async () => {
    const question = input.trim();
    if (!question || loading) return;

    const userMsg: ChatMessage = {
      text: question,
      isUser: true,
      timestamp: timestamp(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    setInput("");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch(qampusApiUrl(demo ? "/api/academic-demo" : "/api/chat"), {
        method: "POST",
        headers: qampusApiHeaders,
        body: JSON.stringify(demo ? { query: question, branch, semester: 7 } : { query: question }),
        signal: controller.signal,
      });

      const rawBody = await response.text();
      let data: ChatApiResponse;
      try {
        data = JSON.parse(rawBody) as ChatApiResponse;
      } catch {
        throw new Error("The Qampus API returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(data.detail || `Qampus API error ${response.status}.`);
      }

      const responseData =
        typeof data.response === "object" ? data.response : undefined;
      const extractedText =
        responseData?.text ||
        (typeof data.response === "string" ? data.response : "") ||
        data.text ||
        "";

      const cleanFormattedText = extractedText.replace(/\*\*|__/g, "").trim();
      if (!cleanFormattedText) {
        throw new Error("Qampus AI returned an empty answer.");
      }

      setMessages((prev) => [
        ...prev,
        {
          text: cleanFormattedText,
          isUser: false,
          timestamp: timestamp(),
          verified: Boolean(responseData?.verified),
          action: responseData?.action,
          sources: responseData?.sources,
        },
      ]);
    } catch (error) {
      const message =
        error instanceof Error && error.name === "AbortError"
          ? "Qampus AI took too long to respond. Please try again."
          : "I couldn't connect to Qampus AI. Check that the backend is running and try again.";

      setMessages((prev) => [
        ...prev,
        {
          text: message,
          isUser: false,
          timestamp: timestamp(),
          verified: false,
          error: true,
        },
      ]);
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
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
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
          >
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

        <View style={{ padding: 12, borderBottomColor: "#333", borderBottomWidth: 1 }}>
          <TouchableOpacity disabled={loading} onPress={() => setDemo(v => !v)}><Text style={{ color: "#D4AF37", fontWeight: "bold" }}>{demo ? "ACADEMIC DEMO ON — switch to campus chat" : "Try selective academic intelligence demo"}</Text></TouchableOpacity>
          {demo && <><Text style={{ color: "#ddd", marginVertical: 7 }}>Fictional notices only · Semester 7 · As of 7 Dec 2026</Text><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{[null, "CSE", "ECE", "OTHER"].map(b => <TouchableOpacity key={b ?? "unset"} disabled={loading} onPress={() => setBranch(b)} style={{ padding: 8, backgroundColor: branch === b ? "#64541c" : "#222", borderRadius: 7 }}><Text style={{color:"#fff"}}>{b ?? "Not set"}</Text></TouchableOpacity>)}</View><View style={{flexDirection:"row",flexWrap:"wrap",gap:8,marginTop:8}}>{["Project deadline","Internship deadline","Scholarship deadline","Library hours"].map(q => <TouchableOpacity key={q} disabled={loading} onPress={() => setInput(q)}><Text style={{color:"#D4AF37"}}>{q}</Text></TouchableOpacity>)}</View></>}
        </View>
        <ScrollView
          ref={scrollViewRef}
          onContentSizeChange={() =>
            scrollViewRef.current?.scrollToEnd({ animated: true })
          }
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
                  <Ionicons
                    name="hardware-chip-outline"
                    size={16}
                    color="#D4AF37"
                  />
                  <Text style={styles.aiTitle}> Qampus Intelligence</Text>
                </View>
              )}

              <View
                style={[
                  styles.bubble,
                  m.isUser ? styles.userBubble : styles.aiBubble,
                  m.error && styles.errorBubble,
                ]}
              >
                <Text style={m.isUser ? styles.userText : styles.aiText}>
                  {m.text}
                </Text>
              </View>

              {!m.isUser && m.action && <Text style={{ color: "#D4AF37", marginTop: 6, fontWeight: "600" }}>DEMO DECISION: {m.action.toUpperCase()}</Text>}
              {m.sources?.map(s => <Text key={s.id} style={{color:"#aaa",fontSize:11,marginTop:4}}>Fictional source {s.id} · {s.branch} · published {s.published} · deadline {s.deadline}</Text>)}
              {!m.isUser && m.verified && (
                <View style={styles.verifiedTag}>
                  <Ionicons name="checkmark-circle" size={12} color="#D4AF37" />
                  <Text style={styles.verifiedText}>
                    {" "}
                    Grounded in Qampus Knowledge Base
                  </Text>
                </View>
              )}

              <Text
                style={m.isUser ? styles.timestampUser : styles.timestampAI}
              >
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
            style={[
              styles.sendButton,
              (loading || !input.trim()) && styles.sendButtonDisabled,
            ]}
            disabled={loading || !input.trim()}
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "ios" ? 60 : 45,
    paddingBottom: 15,
    backgroundColor: "#0A0A0A",
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  backBtn: { padding: 5 },
  headerCenter: { alignItems: "center" },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2,
  },
  headerText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "900",
    marginLeft: 6,
    letterSpacing: 0.5,
  },
  headerSub: { color: "#888", fontSize: 11, fontWeight: "600" },
  chatWindow: { flex: 1, padding: 15 },
  bubbleWrapper: { marginBottom: 25, maxWidth: "90%" },
  userWrapper: { alignSelf: "flex-end" },
  aiWrapper: { alignSelf: "flex-start" },
  aiHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    paddingLeft: 4,
  },
  aiTitle: {
    color: "#D4AF37",
    fontSize: 13,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  bubble: { padding: 16, borderRadius: 20, elevation: 5 },
  userBubble: {
    backgroundColor: "#1A1A1A",
    borderBottomRightRadius: 4,
    borderWidth: 1,
    borderColor: "#333",
  },
  aiBubble: {
    backgroundColor: "#1A1A1A",
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: "#D4AF37",
  },
  errorBubble: {
    borderColor: "#EF4444",
  },
  userText: { color: "#FFF", fontSize: 15, lineHeight: 22 },
  aiText: { color: "#E0E0E0", fontSize: 15, lineHeight: 24 },
  verifiedTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(212, 175, 55, 0.1)",
    padding: 6,
    borderRadius: 6,
    marginTop: 8,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "rgba(212, 175, 55, 0.3)",
  },
  verifiedText: { color: "#D4AF37", fontSize: 10, fontWeight: "bold" },
  timestampUser: {
    color: "#666",
    fontSize: 10,
    alignSelf: "flex-end",
    marginTop: 6,
  },
  timestampAI: {
    color: "#666",
    fontSize: 10,
    alignSelf: "flex-start",
    marginTop: 6,
    marginLeft: 4,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    marginBottom: 20,
  },
  loadingText: {
    marginLeft: 8,
    color: "#D4AF37",
    fontStyle: "italic",
    fontWeight: "bold",
  },
  inputArea: {
    flexDirection: "row",
    padding: 15,
    paddingBottom: Platform.OS === "ios" ? 25 : 20,
    backgroundColor: "#1A1A1A",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: "#333",
  },
  input: {
    flex: 1,
    backgroundColor: "#0A0A0A",
    color: "#FFF",
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 14,
    marginRight: 12,
    fontSize: 15,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: "#333",
  },
  sendButton: {
    backgroundColor: "#D4AF37",
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#D4AF37",
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  sendButtonDisabled: {
    opacity: 0.45,
  },
});

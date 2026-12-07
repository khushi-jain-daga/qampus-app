import { Ionicons } from "@expo/vector-icons";
import { qampusApiHeaders, qampusApiUrl } from "@/constants/api";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  ImageBackground,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width, height } = Dimensions.get("window");

const CAMPUS_ROOMS = [
  "KAB 301",
  "KAB 302",
  "KAB 305",
  "KAB 306",
  "KAB 308",
  "KAB 507",
  "NIB 602",
  "NIB 603",
  "NIB 613",
  "VIB 105",
  "VIB 206",
  "VIB 302",
  "VIB 308",
  "VIB 312",
  "VIB 313",
  "VIB 411",
  "VIB 503",
  "VIB 507",
  "VIB 508",
  "VIB 511",
  "VIB 512",
];

interface RoomData {
  room_id: string;
  current_status: "FREE" | "BUSY" | "UNKNOWN" | "UNSCHEDULED";
  subject?: string;
}

export default function AdvancedDashboard() {
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);
  let scrollValue = 0;
  let direction = 1;

  // --- PERSONA SELECTION STATES ---
  const [userPersona, setUserPersona] = useState<"NONE" | "PARENT" | "STUDENT" | "FACULTY">(
    "NONE",
  );
  const [personaModalVisible, setPersonaModalVisible] = useState(true);

  // --- CLASSROOM DATABASE STATES ---
  const [roomsList, setRoomsList] = useState<RoomData[]>([]);
  const [loading, setLoading] = useState(true);
  const [roomsModalVisible, setRoomsModalVisible] = useState(false);

  // 1. Automatic Hero Banner Pan Loop
  useEffect(() => {
    const interval = setInterval(() => {
      if (scrollViewRef.current) {
        scrollValue += direction * 0.5;
        if (scrollValue >= 600) direction = -1;
        if (scrollValue <= 0) direction = 1;
        scrollViewRef.current.scrollTo({ x: scrollValue, animated: false });
      }
    }, 30);
    return () => clearInterval(interval);
  }, []);

  // 2. Real-Time Status Synchronization Pipeline Engine
  const fetchAllRooms = async () => {
    try {
      const promises = CAMPUS_ROOMS.map(async (room) => {
        try {
          const response = await fetch(
            qampusApiUrl(`/api/room-status?id=${encodeURIComponent(room)}`),
            { headers: qampusApiHeaders },
          );
          if (!response.ok) {
            throw new Error(`Room status request failed: ${response.status}`);
          }
          return await response.json();
        } catch {
          return { room_id: room, current_status: "UNKNOWN" };
        }
      });
      const results = await Promise.all(promises);
      setRoomsList(results);
    } catch (error) {
      console.error("Bulk sync engine error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllRooms();
    const syncInterval = setInterval(fetchAllRooms, 30000);
    return () => clearInterval(syncInterval);
  }, []);

  const handleBetaFeature = (featureName: string, message: string) => {
    Alert.alert(`✨ ${featureName} (Beta)`, message, [{ text: "Got it!" }]);
  };

  const renderRoomCard = (room: RoomData, isGridItem = false) => {
    const isBusy = room.current_status === "BUSY";
    const isUnscheduled = room.current_status === "UNSCHEDULED";
    return (
      <View
        key={room.room_id}
        style={[
          styles.glassCard,
          isGridItem ? styles.gridCardWidth : styles.sliderCardWidth,
        ]}
      >
        <View
          style={[
            styles.statusDot,
            { backgroundColor: isBusy ? "#FF4500" : isUnscheduled ? "#D4AF37" : "#888" },
          ]}
        />
        <Ionicons
          name={isBusy ? "time-outline" : "business-outline"}
          size={22}
          color="#D4AF37"
        />
        <Text style={styles.cardVal}>{room.room_id}</Text>
        <Text
          style={[styles.cardLabel, isBusy && styles.busyText]}
          numberOfLines={1}
        >
          {isBusy
            ? room.subject
              ? room.subject.substring(0, 12)
              : "Occupied"
            : isUnscheduled ? "No class listed" : "Status unknown"}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* HERO BANNER BLOCK */}
        <View style={styles.heroContainer}>
          <ScrollView
            ref={scrollViewRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            scrollEnabled={false}
            style={styles.heroScroll}
          >
            <ImageBackground
              source={require("@/assets/images/Drone-Image-JU.jpg")}
              style={styles.droneImage}
            />
          </ScrollView>
          <LinearGradient
            colors={["transparent", "#0A0A0A"]}
            style={styles.heroOverlay}
          >
            <View style={styles.badge}>
              <Text style={styles.badgeText}>CAMPUS PROTOTYPE</Text>
            </View>
            <Text style={styles.heroTitle}>QAMPUS</Text>
            <Text style={styles.heroSub}>
              Campus Intelligence Prototype{" "}
              {userPersona !== "NONE" && `• ${userPersona} MODE`}
            </Text>
          </LinearGradient>
        </View>

        <TouchableOpacity style={{margin:16,padding:18,borderRadius:16,backgroundColor:"#192437",borderColor:"#D4AF37",borderWidth:1}} onPress={()=>Linking.openURL(qampusApiUrl("/document-workspace")).catch(()=>Alert.alert("Connection error","Start the QAMPUS 2.1 backend and try again."))}>
          <Text style={{color:"#D4AF37",fontSize:18,fontWeight:"bold"}}>Document Intelligence</Text>
          <Text style={{color:"#ddd",marginTop:6}}>Notice-to-action checklists and JECRC report checking for students, parents and faculty.</Text>
          <Text style={{color:"#D4AF37",marginTop:10}}>Open workspace →</Text>
        </TouchableOpacity>

        <TouchableOpacity style={{margin:16,padding:18,borderRadius:16,backgroundColor:"#192437",borderColor:"#D4AF37",borderWidth:1}} onPress={()=>Linking.openURL(qampusApiUrl("/knowledge-workspace")).catch(()=>Alert.alert("Connection error","Start the QAMPUS 2.2 backend and try again."))}>
          <Text style={{color:"#D4AF37",fontSize:18,fontWeight:"bold"}}>JECRC Knowledge Engine</Text>
          <Text style={{color:"#ddd",marginTop:6}}>Explore official-source information and compare academic costs.</Text>
        </TouchableOpacity>
        <TouchableOpacity style={{margin:16,padding:18,borderRadius:16,backgroundColor:"#192437",borderColor:"#D4AF37",borderWidth:1}} onPress={()=>Linking.openURL(qampusApiUrl("/life-workspace")).catch(()=>Alert.alert("Connection error","Start the QAMPUS 2.3 backend and try again."))}>
          <Text style={{color:"#D4AF37",fontSize:18,fontWeight:"bold"}}>QAMPUS Living &amp; Assist</Text>
          <Text style={{color:"#ddd",marginTop:6}}>Compare accommodation and find the appropriate university service.</Text>
        </TouchableOpacity>
        <TouchableOpacity style={{margin:16,padding:18,borderRadius:16,backgroundColor:"#192437",borderColor:"#D4AF37",borderWidth:1}} onPress={()=>Linking.openURL(qampusApiUrl("/growth-workspace")).catch(()=>Alert.alert("Connection error","Start the QAMPUS 2.4 backend and try again."))}>
          <Text style={{color:"#D4AF37",fontSize:18,fontWeight:"bold"}}>QAMPUS Explore &amp; Career</Text>
          <Text style={{color:"#ddd",marginTop:6}}>Find resources, discover opportunities and assess skill gaps.</Text>
        </TouchableOpacity>
        <TouchableOpacity style={{margin:16,padding:18,borderRadius:16,backgroundColor:"#193956",borderColor:"#D4AF37",borderWidth:1}} onPress={()=>Linking.openURL(qampusApiUrl("/qampus")).catch(()=>Alert.alert("Connection error","Start the QAMPUS 2.5 backend and try again."))}>
          <Text style={{color:"#D4AF37",fontSize:20,fontWeight:"bold"}}>QAMPUS Intelligence Hub</Text>
          <Text style={{color:"#ddd",marginTop:6}}>One workspace for evidence search, discovery and local collaboration.</Text>
        </TouchableOpacity>
        {/* NOTIFICATION BULLETIN CARD - LINKED TO UNIVERSITY PORTAL */}
        <View style={styles.newsSection}>
          <TouchableOpacity
            style={styles.newsBox}
            onPress={() => {
              Linking.openURL(
                "https://jecrcuniversity.edu.in/admissions",
              ).catch(() => {
                Alert.alert(
                  "Link Error",
                  "Could not open the JECRC Admissions portal right now.",
                );
              });
            }}
          >
            <Ionicons
              name="megaphone"
              size={24}
              color="#D4AF37"
              style={{ marginRight: 15 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.newsTitle}>Admissions Open 2026</Text>
              <Text style={styles.newsDesc}>
                All branch admission guidelines and fee matrices updated for
                parents. Tap to view the university site.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#888" />
          </TouchableOpacity>
        </View>

        {/* --- DYNAMIC SPACE INTELLIGENCE SLIDER (STUDENT EXCLUSIVE!) --- */}
        {userPersona === "STUDENT" && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Space Intelligence</Text>
              <TouchableOpacity onPress={() => setRoomsModalVisible(true)}>
                <Text style={styles.seeAll}>
                  See All ({roomsList.length}) →
                </Text>
              </TouchableOpacity>
            </View>

            {loading ? (
              <ActivityIndicator
                size="small"
                color="#D4AF37"
                style={{ padding: 20 }}
              />
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.sliderContent}
              >
                {roomsList
                  .slice(0, 6)
                  .map((room) => renderRoomCard(room, false))}
              </ScrollView>
            )}
          </View>
        )}

        {/* DEEP RED QUICK ACTION BUTTON GRID */}
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() =>
              handleBetaFeature(
                "Live Timetable",
                "Timetable data synchronization is completely integrated via backend pipeline matrices. Ask Qampus AI for specific info.",
              )
            }
          >
            <Ionicons name="calendar" size={24} color="#FFF" />
            <Text style={styles.actionText}>Timetable</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() =>
              handleBetaFeature(
                "Syllabus RAG",
                "Syllabus tracking module is loaded safely. Ask Qampus AI about Advanced Java or Compiler Construction units.",
              )
            }
          >
            <Ionicons name="book" size={24} color="#FFF" />
            <Text style={styles.actionText}>Syllabus</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => router.push("/hostels")}
          >
            <Ionicons name="home" size={24} color="#FFF" />
            <Text style={styles.actionText}>Hostels</Text>
          </TouchableOpacity>
        </View>

        {/* RESET PERSONA QUICK SELECTOR FOOTER CARD */}
        {userPersona !== "NONE" && (
          <TouchableOpacity
            style={styles.resetPersonaContainer}
            onPress={() => setPersonaModalVisible(true)}
          >
            <Text style={styles.resetPersonaText}>
              🔄 Switch User Persona Profile
            </Text>
          </TouchableOpacity>
        )}

        <View style={styles.developerCredit}>
          <Text style={styles.developerCreditLabel}>DESIGNED & DEVELOPED BY</Text>
          <Text style={styles.developerCreditName}>Khushi Jain Daga</Text>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* --- FIRST LAUNCH: DYNAMIC USER PERSONA GATEKEEPER MODAL --- */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={personaModalVisible}
      >
        <View style={styles.personaModalContainer}>
          <View style={styles.personaBox}>
            <Ionicons
              name="sparkles-sharp"
              size={32}
              color="#D4AF37"
              style={{ marginBottom: 10 }}
            />
            <Text style={styles.personaTitle}>Welcome to Qampus</Text>
            <Text style={styles.personaSubtitle}>
              Select your personalized gateway portal profile to continue
              exploration:
            </Text>

            <TouchableOpacity
              style={styles.personaSelectBtn}
              onPress={() => {
                setUserPersona("PARENT");
                setPersonaModalVisible(false);
              }}
            >
              <LinearGradient
                colors={["#1F1F1F", "#151515"]}
                style={styles.personaGradientWrapper}
              >
                <Ionicons
                  name="people"
                  size={24}
                  color="#D4AF37"
                  style={{ marginRight: 15 }}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.btnMainText}>I am a Parent</Text>
                  <Text style={styles.btnSubText}>
                    Explore admissions, fees, and accommodation metrics.
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#555" />
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.personaSelectBtn}
              onPress={() => {
                setUserPersona("STUDENT");
                setPersonaModalVisible(false);
              }}
            >
              <LinearGradient
                colors={["#800000", "#500000"]}
                style={styles.personaGradientWrapper}
              >
                <Ionicons
                  name="school"
                  size={24}
                  color="#FFF"
                  style={{ marginRight: 15 }}
                />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.btnMainText, { color: "#FFF" }]}>
                    I am a Student
                  </Text>
                  <Text style={[styles.btnSubText, { color: "#CAA" }]}>
                    View timetable-based classroom status and campus information.
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#EAA" />
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity style={styles.personaSelectBtn} onPress={()=>{setUserPersona("FACULTY");setPersonaModalVisible(false)}}>
              <LinearGradient colors={["#193956","#142438"]} style={styles.personaGradientWrapper}>
                <Ionicons name="book-outline" size={24} color="#FFF" style={{marginRight:15}}/>
                <View style={{flex:1}}><Text style={[styles.btnMainText,{color:"#FFF"}]}>I am a Faculty Member</Text><Text style={[styles.btnSubText,{color:"#DDD"}]}>Document checking and academic guidance</Text></View>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* DETAILED EXPANDED ROOM POPUP MODAL VIEW SHEET */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={roomsModalVisible}
        onRequestClose={() => setRoomsModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>All Tracked Classrooms</Text>
              <TouchableOpacity
                onPress={() => setRoomsModalVisible(false)}
                style={styles.closeBtn}
              >
                <Ionicons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalGrid}
            >
              {roomsList.map((room) => renderRoomCard(room, true))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* INTEL CHAT FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => router.push("/chat")}>
        <LinearGradient
          colors={["#D4AF37", "#800000"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fabGradient}
        >
          <Ionicons name="sparkles" size={22} color="#FFF" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A0A0A" },
  heroContainer: { height: 320, width: width, position: "relative" },
  heroScroll: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
  },
  droneImage: { height: 320, width: 1200 },
  heroOverlay: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    height: "100%",
    padding: 20,
    justifyContent: "flex-end",
  },
  badge: {
    backgroundColor: "#D4AF37",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 5,
    marginBottom: 10,
  },
  badgeText: { fontSize: 10, fontWeight: "bold", color: "#000" },
  heroTitle: { fontSize: 28, fontWeight: "900", color: "#FFF" },
  heroSub: { fontSize: 14, color: "#D4AF37", fontWeight: "600" },
  newsSection: { paddingHorizontal: 20, marginTop: 10 },
  newsBox: {
    backgroundColor: "rgba(212, 175, 55, 0.08)",
    padding: 18,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "rgba(212, 175, 55, 0.4)",
    flexDirection: "row",
    alignItems: "center",
  },
  newsTitle: { color: "#FFF", fontSize: 15, fontWeight: "bold" },
  newsDesc: { color: "#AAA", fontSize: 12, marginTop: 4, lineHeight: 18 },

  section: { paddingVertical: 15, paddingHorizontal: 20 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
  seeAll: { color: "#D4AF37", fontSize: 13, fontWeight: "600" },

  sliderContent: { paddingLeft: 20, paddingRight: 20 },
  sliderCardWidth: { width: width * 0.38, marginRight: 12 },
  gridCardWidth: { width: "47%", marginBottom: 15 },

  glassCard: {
    backgroundColor: "#1A1A1A",
    paddingVertical: 18,
    paddingHorizontal: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#262626",
    alignItems: "center",
    position: "relative",
  },
  statusDot: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cardVal: { color: "#FFF", fontSize: 15, fontWeight: "bold", marginTop: 8 },
  cardLabel: {
    color: "#888",
    fontSize: 11,
    marginTop: 4,
    textAlign: "center",
    width: "100%",
  },
  busyText: { color: "#FF4500", fontWeight: "bold" },

  actionGrid: {
    flexDirection: "row",
    paddingHorizontal: 20,
    justifyContent: "space-between",
    marginTop: 15,
  },
  actionBtn: {
    backgroundColor: "#800000",
    width: width / 3.5,
    paddingVertical: 18,
    borderRadius: 15,
    alignItems: "center",
    elevation: 5,
  },
  actionText: { color: "#FFF", fontSize: 12, fontWeight: "bold", marginTop: 6 },

  fab: {
    position: "absolute",
    bottom: 30,
    right: 30,
    width: 55,
    height: 55,
    borderRadius: 27.5,
    elevation: 10,
  },
  fabGradient: {
    flex: 1,
    borderRadius: 27.5,
    justifyContent: "center",
    alignItems: "center",
  },

  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    justifyContent: "flex-end",
  },
  modalContent: {
    height: height * 0.7,
    backgroundColor: "#121212",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
    borderWidth: 1,
    borderColor: "#262626",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#222",
    paddingBottom: 10,
  },
  modalTitle: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
  closeBtn: { backgroundColor: "#222", padding: 6, borderRadius: 20 },
  modalGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    paddingBottom: 40,
  },

  // --- SCREEN SEGREGATION ARCHITECTURE CSS ---
  personaModalContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  personaBox: {
    width: "100%",
    backgroundColor: "#111",
    borderRadius: 24,
    padding: 25,
    borderWidth: 1,
    borderColor: "#262626",
    alignItems: "center",
  },
  personaTitle: {
    color: "#FFF",
    fontSize: 24,
    fontWeight: "900",
    marginTop: 5,
    letterSpacing: 0.5,
  },
  personaSubtitle: {
    color: "#777",
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 25,
    lineHeight: 20,
  },
  personaSelectBtn: {
    width: "100%",
    borderRadius: 16,
    marginBottom: 15,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#333",
  },
  personaGradientWrapper: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
  },
  btnMainText: { color: "#D4AF37", fontSize: 16, fontWeight: "bold" },
  btnSubText: { color: "#888", fontSize: 11, marginTop: 4, lineHeight: 16 },
  resetPersonaContainer: {
    alignSelf: "center",
    marginTop: 30,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: "#151515",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#222",
  },
  resetPersonaText: { color: "#D4AF37", fontSize: 12, fontWeight: "600" },
  developerCredit: {
    alignItems: "center",
    marginTop: 28,
    paddingVertical: 14,
  },
  developerCreditLabel: {
    color: "#666",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.4,
  },
  developerCreditName: {
    color: "#D4AF37",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 5,
  },
});

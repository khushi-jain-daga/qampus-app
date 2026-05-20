import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ImageBackground, Dimensions, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

export default function AdvancedDashboard() {
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);
  let scrollValue = 0;
  let direction = 1;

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

  const handleBetaFeature = (featureName: string, message: string) => {
    Alert.alert(`✨ ${featureName} (Beta)`, message, [{ text: "Got it!" }]);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        
        <View style={styles.heroContainer}>
          <ScrollView
            ref={scrollViewRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            scrollEnabled={false}
            style={styles.heroScroll}
          >
            <ImageBackground 
              source={require('@/assets/images/Drone-Image-JU.jpg')} 
              style={styles.droneImage}
            />
          </ScrollView>

          <LinearGradient
            colors={['transparent', '#0A0A0A']} 
            style={styles.heroOverlay}
          >
            <View style={styles.badge}>
              <Text style={styles.badgeText}>OFFICIAL JU APP</Text>
            </View>
            <Text style={styles.heroTitle}>QAMPUS </Text>
            <Text style={styles.heroSub}> A Live Intelligence Hub</Text>
          </LinearGradient>
        </View>

        <View style={styles.newsSection}>
          <View style={styles.newsBox}>
            <Ionicons name="megaphone" size={24} color="#D4AF37" style={{ marginRight: 15 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.newsTitle}>Admissions Open 2026</Text>
              <Text style={styles.newsDesc}>B.Tech CSE Phase 2 Counseling begins May 15th. Check eligibility criteria now.</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#888" />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Space Intelligence</Text>
            <TouchableOpacity><Text style={styles.seeAll}>Live Sync</Text></TouchableOpacity>
          </View>
          
          <View style={styles.grid}>
            <View style={styles.glassCard}>
              <View style={[styles.statusDot, { backgroundColor: '#00FF7F' }]} />
              <Ionicons name="business-outline" size={28} color="#D4AF37" />
              <Text style={styles.cardVal}>KAB 301</Text>
              <Text style={styles.cardLabel}>Currently FREE</Text>
            </View>

            <View style={styles.glassCard}>
              <View style={[styles.statusDot, { backgroundColor: '#FF4500' }]} />
              <Ionicons name="time-outline" size={28} color="#D4AF37" />
              <Text style={styles.cardVal}>LT-5</Text>
              <Text style={styles.cardLabel}>Next: 2:00 PM</Text>
            </View>
          </View>
        </View>

        <View style={styles.actionGrid}>
          <TouchableOpacity 
            style={styles.actionBtn} 
            onPress={() => handleBetaFeature("Live Timetable", "Timetable ML syncing is currently active for 6th Sem CSE only. Full university rollout scheduled for V2.0.")}
          >
            <Ionicons name="calendar" size={24} color="#FFF" />
            <Text style={styles.actionText}>Timetable</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionBtn}
            onPress={() => handleBetaFeature("Syllabus RAG", "Syllabus modules are currently mapped strictly to the AI Chatbot. Ask 'Qampus AI' for your topics!")}
          >
            <Ionicons name="book" size={24} color="#FFF" />
            <Text style={styles.actionText}>Syllabus</Text>
          </TouchableOpacity>

          <TouchableOpacity 
  style={styles.actionBtn}
  onPress={() => router.push('/hostels')} // This will now open the full-screen page
>
  <Ionicons name="home" size={24} color="#FFF" />
  <Text style={styles.actionText}>Hostels</Text>
</TouchableOpacity>
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => router.push('/chat')} 
      >
        <LinearGradient
          colors={['#f1e100', '#00711180']}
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
  container: { flex: 1, backgroundColor: '#0A0A0A' },
  heroContainer: { height: 320, width: width, position: 'relative' },
  heroScroll: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  droneImage: { height: 320, width: 1200 }, 
  heroOverlay: { position: 'absolute', bottom: 0, width: '100%', height: '100%', padding: 20, justifyContent: 'flex-end' },
  badge: { backgroundColor: '#D4AF37', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 5, marginBottom: 10 },
  badgeText: { fontSize: 10, fontWeight: 'bold', color: '#000' },
  heroTitle: { fontSize: 28, fontWeight: '900', color: '#FFF' }, 
  heroSub: { fontSize: 14, color: '#D4AF37', fontWeight: '600' },
  newsSection: { paddingHorizontal: 20, marginTop: 10 },
  newsBox: { backgroundColor: 'rgba(212, 175, 55, 0.08)', padding: 18, borderRadius: 15, borderWidth: 1, borderColor: 'rgba(212, 175, 55, 0.4)', flexDirection: 'row', alignItems: 'center' },
  newsTitle: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  newsDesc: { color: '#AAA', fontSize: 12, marginTop: 4, lineHeight: 18 },
  section: { padding: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  seeAll: { color: '#D4AF37', fontSize: 12 },
  grid: { flexDirection: 'row', justifyContent: 'space-between' },
  glassCard: { width: '48%', backgroundColor: '#1A1A1A', padding: 25, borderRadius: 20, borderWidth: 1, borderColor: '#333', alignItems: 'center' },
  statusDot: { position: 'absolute', top: 15, right: 15, width: 10, height: 10, borderRadius: 5 },
  cardVal: { color: '#FFF', fontSize: 20, fontWeight: 'bold', marginTop: 12 },
  cardLabel: { color: '#888', fontSize: 12, marginTop: 4 },
  actionGrid: { flexDirection: 'row', paddingHorizontal: 20, justifyContent: 'space-between' },
  actionBtn: { backgroundColor: '#800000', width: width / 3.5, paddingVertical: 20, borderRadius: 15, alignItems: 'center', elevation: 5 },
  actionText: { color: '#FFF', fontSize: 12, fontWeight: 'bold', marginTop: 8 },
  fab: { position: 'absolute', bottom: 30, right: 30, width: 45, height: 45, borderRadius: 32.5, elevation: 10 },
  fabGradient: { flex: 1, borderRadius: 32.5, justifyContent: 'center', alignItems: 'center' }
});
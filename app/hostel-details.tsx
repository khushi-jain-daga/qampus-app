import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ImageBackground, 
  Alert, 
  Dimensions, 
  Platform 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';

const { width } = Dimensions.get('window');

export default function HostelDetails() {
  const router = useRouter();
  const { name } = useLocalSearchParams(); // This catches the name from the previous page!

  // 1. DATA REPOSITORY (Matches your Airbnb List)
  const allHostelsData = {
    "Season’s Park": {
      type: "Luxury Girls/Co-living",
      dist: "Vidhani Choraha (800m)",
      vacancy: 8,
      total: 150,
      fee: "1.8 Lakhs/yr",
      img: require('@/assets/images/seasons-park.jpg'),
      amenities: ["Swimming Pool", "Premium Mess", "Single AC Rooms", "24/7 Power"]
    },
    "Unique Green Meadows": {
      type: "Official Boys Hostel",
      dist: "Tonk Road (1.2km)",
      vacancy: 42,
      total: 800,
      fee: "1.2 Lakhs/yr",
      img: require('@/assets/images/unique-green-meadows.jpg'),
      amenities: ["Free Shuttle", "GYM", "Sports Ground", "Laundry"]
    },
    "Dreamer’s Nest": {
      type: "Premium Boys",
      dist: "Sitapura Ext. (1.5km)",
      vacancy: 15,
      total: 200,
      fee: "1.1 Lakhs/yr",
      img: require('@/assets/images/dreamers-nest.jpg'),
      amenities: ["Quiet Study Zone", "Veg Mess", "Wi-Fi", "Attached Washroom"]
    },
    "Shree Ram Hostel": {
      type: "Budget Boys",
      dist: "Near Season Park (1km)",
      vacancy: 5,
      total: 100,
      fee: "1.0 Lakhs/yr",
      img: require('@/assets/images/shree-ram-hostel.jpg'),
      amenities: ["Affordable", "Homely Food", "Security", "RO Water"]
    }
  };

  // Fallback if name is not found
  const data = allHostelsData[name as keyof typeof allHostelsData] || allHostelsData["Unique Green Meadows"];

  return (
    <View style={styles.container}>
      
      {/* FLOATING BACK BUTTON */}
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color="#FFF" />
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        
        {/* 2. DYNAMIC 360 PREVIEW HEADER */}
        <ImageBackground source={data.img} style={styles.heroImage}>
          <LinearGradient colors={['rgba(0,0,0,0.8)', 'transparent', '#0A0A0A']} style={styles.overlay}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>360° INTERACTIVE PREVIEW</Text>
            </View>
            <View>
                <Text style={styles.title}>{name}</Text>
                <Text style={styles.subTitle}>{data.type} • {data.dist}</Text>
            </View>
          </LinearGradient>
        </ImageBackground>

        {/* 3. LIVE AVAILABILITY CARD */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Real-time Vacancy</Text>
            <View style={styles.liveBadge}>
                <View style={styles.redDot} />
                <Text style={styles.liveText}>LIVE</Text>
            </View>
          </View>
          
          {/* Progress Bar for Occupancy */}
          <View style={styles.meterBg}>
            <View style={[styles.meterFill, { width: `${(data.vacancy / data.total) * 100 * 5}%` }]} />
          </View>
          
          <View style={styles.statsRow}>
            <Text style={styles.statText}>🛏️ {data.vacancy} Beds Left</Text>
            <Text style={styles.statText}>Total: {data.total}</Text>
          </View>
        </View>

        {/* 4. PRICING & AMENITIES */}
        <View style={styles.infoGrid}>
          <View style={styles.infoBox}>
            <Ionicons name="cash-outline" size={28} color="#D4AF37" />
            <Text style={styles.infoVal}>{data.fee}</Text>
            <Text style={styles.infoLab}>Annual Fees</Text>
          </View>
          <View style={styles.infoBox}>
            <Ionicons name="shield-checkmark" size={28} color="#00FF7F" />
            <Text style={styles.infoVal}>Verified</Text>
            <Text style={styles.infoLab}>JU Certified</Text>
          </View>
        </View>

        {/* 5. FACILITIES LIST */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>What this place offers</Text>
            <View style={styles.amenityGrid}>
                {data.amenities.map((item, index) => (
                    <View key={index} style={styles.amenityItem}>
                        <Ionicons name="checkmark-circle" size={16} color="#D4AF37" />
                        <Text style={styles.amenityText}>{item}</Text>
                    </View>
                ))}
            </View>
        </View>

        {/* 6. ACTION BUTTON */}
        <TouchableOpacity 
          style={styles.bookBtn}
          onPress={() => Alert.alert("Booking Request", `Your request for ${name} has been sent. The warden will contact you shortly.`)}
        >
          <LinearGradient colors={['#800000', '#D4AF37']} start={{x:0, y:0}} end={{x:1, y:0}} style={styles.btnGradient}>
            <Text style={styles.btnText}>Apply for Admission</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0A' },
  backButton: { position: 'absolute', top: 50, left: 20, zIndex: 10, backgroundColor: 'rgba(0,0,0,0.6)', padding: 12, borderRadius: 25 },
  heroImage: { width: '100%', height: 400 },
  overlay: { flex: 1, padding: 25, justifyContent: 'space-between' },
  badge: { backgroundColor: '#D4AF37', alignSelf: 'flex-start', padding: 6, borderRadius: 5, marginTop: 80 },
  badgeText: { fontSize: 10, fontWeight: 'bold', color: '#000' },
  title: { color: '#FFF', fontSize: 32, fontWeight: '900' },
  subTitle: { color: '#D4AF37', fontSize: 14, fontWeight: '600' },
  card: { backgroundColor: '#161616', margin: 20, padding: 20, borderRadius: 20, borderWidth: 1, borderColor: '#222' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  cardTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  liveBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,0,0,0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 5 },
  redDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FF0000', marginRight: 5 },
  liveText: { color: '#FF0000', fontSize: 10, fontWeight: 'bold' },
  meterBg: { height: 10, backgroundColor: '#222', borderRadius: 5 },
  meterFill: { height: '100%', backgroundColor: '#00FF7F', borderRadius: 5 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  statText: { color: '#888', fontSize: 12 },
  infoGrid: { flexDirection: 'row', paddingHorizontal: 20, gap: 15 },
  infoBox: { flex: 1, backgroundColor: '#161616', padding: 25, borderRadius: 20, alignItems: 'center', borderWidth: 1, borderColor: '#222' },
  infoVal: { color: '#FFF', fontWeight: 'bold', marginTop: 10 },
  infoLab: { color: '#666', fontSize: 10, marginTop: 4 },
  section: { padding: 20 },
  sectionTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  amenityGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  amenityItem: { backgroundColor: '#161616', padding: 12, borderRadius: 12, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#222' },
  amenityText: { color: '#AAA', fontSize: 12, marginLeft: 8 },
  bookBtn: { margin: 20, borderRadius: 15, overflow: 'hidden' },
  btnGradient: { padding: 20, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});
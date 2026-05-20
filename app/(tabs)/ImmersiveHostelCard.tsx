import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Animated, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface HostelProps {
  id: string;
  name: string;
  tagline: string;
  distance: string;
  capacity: string;
  img: any;
  amenities: string[];
}

export default function ImmersiveHostelCard({ hostel }: { hostel: HostelProps }) {
  // Use Animated API for native motion physics (Smooth Pan & Zoom)
  const panAnim = useRef(new Animated.ValueXY({ x: -100, y: 0 })).current; // Start panned slightly left
  const scaleAnim = useRef(new Animated.Value(1.15)).current; // Start slightly zoomed in

  useEffect(() => {
    // Parallel configuration for complex cinematic motion
    Animated.parallel([
      // 1. Slow, continuous pan right (takes 40 seconds)
      Animated.timing(panAnim, {
        toValue: { x: 0, y: 0 },
        duration: 40000,
        useNativeDriver: true, // GPU accelerated - very smooth
        isInteraction: false, 
      }),
      // 2. Slow, continuous zoom out
      Animated.timing(scaleAnim, {
        toValue: 1.0,
        duration: 40000,
        useNativeDriver: true, // GPU accelerated
        isInteraction: false,
      }),
    ]).start();
  }, [panAnim, scaleAnim]);

  return (
    <View style={styles.cardContainer}>
      {/* THE IMMERSIVE DRONE LAYER */}
      <View style={styles.imageViewport}>
        <Animated.Image 
          source={hostel.img}
          style={[
            styles.hostelDroneShot,
            { transform: [{ translateX: panAnim.x }, { scale: scaleAnim }] } // Apply motion
          ]}
          resizeMode="cover"
        />
        
        {/* Transparent UI HUD (Heads-Up Display) Overlay */}
        <LinearGradient colors={['rgba(0,0,0,0.8)', 'transparent', 'rgba(0,0,0,1)']} style={styles.contentHUD}>
          {/* Top Info HUD */}
          <View style={styles.hudHeader}>
            <View>
              <Text style={styles.hostelName}>{hostel.name}</Text>
              <Text style={styles.hostelTagline}>{hostel.tagline}</Text>
            </View>
            <View style={styles.distanceBadge}>
              <Ionicons name="location" size={16} color="#000" />
              <Text style={styles.distanceText}>{hostel.distance}</Text>
            </View>
          </View>
          
          {/* Simulated Interactivity Hotspot (Pulse Glow) */}
          <View style={styles.interactHotspot}>
            <TouchableOpacity style={styles.pulseContainer}>
              <Ionicons name="scan" size={28} color="#FFF" />
              <Text style={styles.hotspotText}>Start Interior Tour</Text>
            </TouchableOpacity>
          </View>

          {/* Bottom HUD (Amenities) */}
          <View style={styles.amenityRow}>
            {hostel.amenities.map((item, index) => (
              <View key={index} style={styles.amenityBadge}>
                <Ionicons name={getIconName(item) as any} size={14} color="#D4AF37" />
                <Text style={styles.amenityText}> {item}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>
      </View>
    </View>
  );
}

// Map amenity strings to icons
const getIconName = (name: string) => {
  const map: { [key: string]: string } = {
    "Wifi": "wifi", "AC": "thermometer", "Mess": "restaurant", "Laundry": "shirt"
  };
  return map[name] || "checkmark-circle";
};

const styles = StyleSheet.create({
  cardContainer: { width: width - 30, height: 450, alignSelf: 'center', backgroundColor: '#0A0A0A', borderRadius: 25, overflow: 'hidden', marginBottom: 25, borderWidth: 1, borderColor: '#222', elevation: 10 },
  imageViewport: { flex: 1 },
  hostelDroneShot: { width: '130%', height: '100%' }, // Image must be wider than view for panning
  
  contentHUD: { flex: 1, justifyContent: 'space-between', padding: 25 },
  hudHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  hostelName: { color: '#FFF', fontSize: 24, fontWeight: '900', letterSpacing: 0.5 },
  hostelTagline: { color: '#AAA', fontSize: 13, fontWeight: '600', marginTop: 2 },
  
  distanceBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#D4AF37', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  distanceText: { color: '#000', fontWeight: '900', fontSize: 12, marginLeft: 6 },

  interactHotspot: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  pulseContainer: { alignItems: 'center', justifyContent: 'center' },
  hotspotText: { color: '#FFF', fontWeight: 'bold', marginTop: 8, fontSize: 13, textShadowColor: '#000', textShadowRadius: 5 },

  amenityRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 10 },
  amenityBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(212,175,55,0.1)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 15, borderWidth: 1, borderColor: 'rgba(212,175,55,0.3)' },
  amenityText: { color: '#EEE', fontSize: 11, fontWeight: '700' }
});
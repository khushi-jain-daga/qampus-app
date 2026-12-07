import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ImageBackground, useWindowDimensions, Image, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';



// 1. SPATIAL GEOGRAPHY DATA STRUCTURE
// Illustrative image-relative pins; no surveyed coordinates or routes.
const MAP_PINS = [
  {
    id: 'entrance', name: 'Main Gate', icon: 'enter', top: 820, left: 635, // Bottom Center of the canvas
    subLocations: [
      { id: 'ent_in', name: 'Gate (Inside View)', img: require('@/assets/images/panoramas/entrance_in.jpg') },
      { id: 'ent_out', name: 'Gate (Outside View)', img: require('@/assets/images/panoramas/entrance_out.jpg') }
    ]
  },
  {
    id: 'lawn', name: 'Central Lawn', icon: 'leaf', top: 520, left: 590, // Large white tent structure
    subLocations: [
      { id: 'lawn_main', name: 'Central Lawn panorama', img: require('@/assets/images/panoramas/central_lawn.jpg') },
      { id: 'fount', name: 'Fountain Area', img: require('@/assets/images/panoramas/fountain.jpg') }
    ]
  },
  {
    id: 'buzz', name: 'Buzz (Cafeteria)', icon: 'restaurant', top: 220, left: 180, // Far back-left zone
    subLocations: [
      { id: 'buzz_c', name: 'Buzz Centre', img: require('@/assets/images/panoramas/buzz_centre.jpg') },
      { id: 'buzz_s', name: 'Buzz Stage', img: require('@/assets/images/panoramas/buzz_stage.jpg') },
      { id: 'buzz_in', name: 'Buzz Inside Corner', img: require('@/assets/images/panoramas/buzz_in_corner.jpg') },
      { id: 'buzz_out', name: 'Buzz Outside Corner', img: require('@/assets/images/panoramas/buzz_out_corner.jpg') }
    ]
  },
  {
    id: 'nyb', name: 'NYB Block', icon: 'school', top: 420, left: 320, // Middle-Left Academic zone
    subLocations: [
      { id: 'nyb_in', name: 'NYB Inside', img: require('@/assets/images/panoramas/nyb_in.jpg') },
      { id: 'nyb_out', name: 'NYB Outside', img: require('@/assets/images/panoramas/nyb_out.jpg') }
    ]
  },
  {
    id: 'lib', name: 'Central Library', icon: 'library', top: 420, left: 140, // Situated immediately left of NYB
    subLocations: [
      { id: 'lib_main', name: 'Library Reading Area', img: require('@/assets/images/panoramas/library.jpg') }
    ]
  },
  {
    id: 'vib', name: 'VIB Block', icon: 'business', top: 480, left: 960, // Front Right, fully constructed building
    subLocations: [
      { id: 'vib_in', name: 'VIB Inside', img: require('@/assets/images/panoramas/vib_in.jpg') },
      { id: 'vib_out', name: 'VIB Outside', img: require('@/assets/images/panoramas/vib_out.jpg') },
      { id: 'vib_out2', name: 'VIB View 2', img: require('@/assets/images/panoramas/vib_out2.jpg') },
      { id: 'cls_m', name: 'Classroom Main', img: require('@/assets/images/panoramas/classroom_main.jpg') },
      { id: 'cls_c', name: 'Classroom Centre', img: require('@/assets/images/panoramas/classroom_centre.jpg') },
      { id: 'cls_m2', name: 'Classroom Main – View 2', img: require('@/assets/images/panoramas/classroom_main2.jpg') },
      { id: 'cls_c2', name: 'Classroom Centre – View 2', img: require('@/assets/images/panoramas/classroom_centre2.jpg') }
    ]
  },
  {
    id: 'kab', name: 'KAB Block', icon: 'cube', top: 260, left: 1080, // Located right side, behind VIB
    subLocations: [
      { id: 'kab_main', name: 'KAB Block View', img: require('@/assets/images/panoramas/nib_kab.jpg') }
    ]
  },
  {
    id: 'nbc', name: 'NBC Block', icon: 'people', top: 360, left: 1020, // Directly between VIB and KAB
    subLocations: [
      { id: 'nbc_main', name: 'NBC Sitting Area', img: require('@/assets/images/panoramas/nbc_sitting.jpg') }
    ]
  }
];

const ADDITIONAL_SCENES={id:"extra",name:"Additional campus photographs",subLocations:[{id:"backside",name:"Campus backside (location not surveyed)",img:require("@/assets/images/panoramas/backside.jpg")}]};
export default function ExploreScreen() {
  const router=useRouter();
  const {width,height}=useWindowDimensions();
  const insets=useSafeAreaInsets();
  const params=useLocalSearchParams<{scene?:string}>();
  const [viewMode, setViewMode] = useState<'MAP' | '360'>('MAP');
  const [activeSubLoc, setActiveSubLoc] = useState<any>(null);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);
  
  // References to handle smooth autofocusing onto the Main Gate
  const verticalScrollRef = useRef<ScrollView>(null);
  const horizontalScrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (viewMode === 'MAP') {
      // Small timeout allows the UI container to calculate its dimensions before animating
      const timer=setTimeout(() => {
        // Smoothly pans right down to the Main Gate focus area on startup
        verticalScrollRef.current?.scrollTo({ y: 400, animated: true });
        horizontalScrollRef.current?.scrollTo({ x: 120, animated: true });
      }, 350);
      return ()=>clearTimeout(timer);
    }
  }, [viewMode]);

  useEffect(()=>{if(typeof params.scene==='string'){const group=MAP_PINS.find(p=>p.id===params.scene);if(group){setSelectedGroup(group);setViewMode('MAP')}}},[params.scene]);

  const open360View = (subLoc: any) => {
    setActiveSubLoc(subLoc);
    setSelectedGroup(null);
    setViewMode('360');
  };

  return (
    <View style={styles.container}>
      
      {/* ========================================= */}
      {/* MODE 1: NATIVE PINCH-ZOOM DRONE MAP      */}
      {/* ========================================= */}
      {viewMode === 'MAP' && (
        <View style={StyleSheet.absoluteFillObject}>
          
          {/* Outer Horizontal Track */}
          <ScrollView 
            ref={horizontalScrollRef}
            horizontal 
            bounces={true} 
            showsHorizontalScrollIndicator={false}
          >
            {/* Inner Vertical Track with Native Zoom Physics Configuration */}
            <ScrollView 
              ref={verticalScrollRef}
              bounces={true} 
              showsVerticalScrollIndicator={false}
              maximumZoomScale={2.5} // Enables hardware-level native pinch zooming
              minimumZoomScale={1.0} // Sets the boundaries for smooth zoom-out behavior
              scrollEventThrottle={16}
            >
              
              <View style={styles.mapCanvas}>
                <Image 
                  source={require('@/assets/images/drone_map.jpg')} 
                  style={styles.mapImage} 
                  resizeMode="cover"
                />
                
                {/* Geographically fixed interactive hubs */}
                {MAP_PINS.map((pin) => (
                  <TouchableOpacity 
                    key={pin.id} 
                    style={[styles.mapPin, { top: pin.top, left: pin.left }]}
                    onPress={() => setSelectedGroup(pin)}
                  >
                    <Ionicons name={pin.icon as any} size={26} color="#D4AF37" />
                    <View style={styles.pinLabel}>
                      <Text style={styles.pinText}>{pin.name}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

            </ScrollView>
          </ScrollView>

          {/* Persistent Top Title HUD */}
          <LinearGradient pointerEvents="box-none" colors={['rgba(0,0,0,0.9)', 'transparent']} style={[styles.topGradient,{paddingTop:Math.max(20,insets.top+6)}]}>
            <Text style={styles.headerTitle}>JECRC Campus Hub</Text>
            <Text style={styles.headerSubtitle}>Drag the aerial map or choose a location</Text><View style={{flexDirection:"row",gap:8,marginTop:10,flexWrap:"wrap"}}><TouchableOpacity style={styles.backButton} onPress={()=>setSelectedGroup(MAP_PINS[0])}><Text style={styles.backText}>Main gate</Text></TouchableOpacity><TouchableOpacity style={styles.backButton} onPress={()=>router.push("/campus-directory")}><Text style={styles.backText}>Directory</Text></TouchableOpacity><TouchableOpacity style={styles.backButton} onPress={()=>router.push("/missions")}><Text style={styles.backText}>Missions</Text></TouchableOpacity></View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:7,paddingTop:9}}>{[...MAP_PINS,ADDITIONAL_SCENES].map(p=><TouchableOpacity key={p.id} onPress={()=>setSelectedGroup(p)} style={{padding:9,borderRadius:10,backgroundColor:"#181818",borderWidth:1,borderColor:"#52452A"}}><Text style={{color:"#FFF",fontSize:12}}>{p.name}</Text></TouchableOpacity>)}</ScrollView><Text style={{color:"#DDD",fontSize:10,marginTop:6}}>Illustrative image pins · not surveyed directions</Text>
          </LinearGradient>
        </View>
      )}

      {/* ========================================= */}
      {/* BUILDING LOCATIONS BOTTOM SHEET INTERFACE */}
      {/* ========================================= */}
      <Modal visible={!!selectedGroup} transparent={true} animationType="slide" onRequestClose={()=>setSelectedGroup(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>{selectedGroup?.name}</Text>
                <Text style={styles.modalSubtitle}>Select a panoramic scene</Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedGroup(null)}>
                <Ionicons name="close-circle-outline" size={32} color="#888" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalList} showsVerticalScrollIndicator={false}>
              {selectedGroup?.subLocations.map((sub: any) => (
                <TouchableOpacity 
                  key={sub.id} 
                  style={styles.modalItem}
                  onPress={() => open360View(sub)}
                >
                  <View style={styles.modalItemLeft}>
                    <Image source={sub.img} style={{width:60,height:44,borderRadius:8}} resizeMode="cover"/>
                    <Text style={styles.modalItemText}>{sub.name}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#444" />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ========================================= */}
      {/* MODE 2: FULL SCREEN 360° EXPERIENCE LAYER */}
      {/* ========================================= */}
      {viewMode === '360' && (
        <View style={StyleSheet.absoluteFillObject}>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} bounces={false}>
            <ImageBackground source={activeSubLoc.img} style={[styles.panoramaImage,{height:height,width:width*3.6}]} resizeMode="cover">
               <View style={styles.panoramaHotspot}>
                 <Ionicons name="sparkles" size={20} color="#D4AF37" />
                 <Text style={styles.hotspotText}>{activeSubLoc.name}</Text>
               </View>
            </ImageBackground>
          </ScrollView>

          {/* Navigation HUD */}
          <LinearGradient colors={['rgba(0,0,0,0.9)', 'transparent']} style={styles.topGradient}>
            <TouchableOpacity onPress={() => setViewMode('MAP')} style={styles.backButton}>
              <Ionicons name="map-outline" size={18} color="#000" />
              <Text style={styles.backText}>Return to Aerial Map</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505' },
  
  // --- NATIVE MAP CANVAS LAYOUT ---
  mapCanvas: { width: 1400, height: 1100, backgroundColor: '#050505' }, 
  mapImage: { width: '100%', height: '100%' },
  mapPin: { position: 'absolute', alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  pinLabel: { backgroundColor: 'rgba(10,10,10,0.9)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, marginTop: 4, borderWidth: 1, borderColor: 'rgba(212,175,55,0.4)' },
  pinText: { color: '#FFF', fontSize: 11, fontWeight: '700', letterSpacing: 0.2 },
  
  // --- HUD HEADERS ---
  topGradient: { position: 'absolute', top: 0, width: '100%', padding: 25, paddingTop: 20, zIndex: 20 },
  headerTitle: { color: '#FFF', fontSize: 26, fontWeight: '900', letterSpacing: 0.3 },
  headerSubtitle: { color: '#D4AF37', fontSize: 13, fontWeight: '600', marginTop: 3 },
  
  // --- BACK BUTTON NAVIGATION ---
  backButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#D4AF37', alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 25, shadowColor: '#D4AF37', shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 },
  backText: { color: '#000', fontWeight: '900', marginLeft: 8, fontSize: 13, letterSpacing: 0.3 },

  // --- SLICK BOTTOM SHEET DIALOGS ---
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#0F0F0F', borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 24, maxHeight: '55%', borderWidth: 1, borderColor: '#222' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 },
  modalTitle: { color: '#FFF', fontSize: 22, fontWeight: '900', letterSpacing: 0.3 },
  modalSubtitle: { color: '#AAA', fontSize: 13, fontWeight: '600', marginTop: 2 },
  modalList: { marginBottom: 15 },
  modalItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#161616', padding: 18, borderRadius: 16, marginBottom: 10, borderWidth: 1, borderColor: '#262626' },
  modalItemLeft: { flex:1,minWidth:0,flexDirection: 'row', alignItems: 'center' },
  modalItemText: { flex:1,color: '#EEE', fontSize: 15, fontWeight: '700', marginLeft: 14 },

  // --- PANORAMIC 360 IMMERSIVE HUD ---
  panoramaImage: { justifyContent: 'center', alignItems: 'center' },
  panoramaHotspot: { backgroundColor: 'rgba(0,0,0,0.75)', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 30, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#D4AF37' },
  hotspotText: { color: '#FFF', marginLeft: 10, fontWeight: '800', fontSize: 15, letterSpacing: 0.3 }
});
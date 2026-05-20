import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Image, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

export default function HostelDiscovery() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const hostels = [
    { id: '1', name: 'Season’s Park', type: 'Girls', price: '1.8L', address: 'Vidhani Choraha', img: require('@/assets/images/seasons-park.jpg') },
    { id: '2', name: 'Unique Green Meadows', type: 'Boys', price: '1.2L', address: 'Tonk Road', img: require('@/assets/images/unique-green-meadows.jpg') },
    { id: '3', name: 'Dreamer’s Nest', type: 'Girls', price: '1.1L', address: 'Sitapura Ext.', img: require('@/assets/images/dreamers-nest.jpg') },
    // Swapped Shree Ram for The Oasis and updated the extension to .jpeg
    { id: '4', name: 'The Oasis', type: 'Girls', price: '1.0L', address: 'Near Season Park', img: require('@/assets/images/the-oasis.jpeg') },
  ];

  // Logic to filter the list
  const filteredHostels = hostels.filter(h => {
    const matchesSearch = h.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = activeFilter === "All" || h.type === activeFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <View style={styles.container}>
      {/* 1. SEARCH HEADER */}
      <View style={styles.searchHeader}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={28} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color="#D4AF37" />
          <TextInput 
            placeholder="Search hostels..." 
            placeholderTextColor="#666"
            style={styles.input}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      {/* 2. BOYS / GIRLS FILTER BAR */}
      <View style={styles.filterBar}>
        {["All", "Boys", "Girls"].map((cat) => (
          <TouchableOpacity 
            key={cat} 
            onPress={() => setActiveFilter(cat)}
            style={[styles.filterChip, activeFilter === cat && styles.activeChip]}
          >
            <Ionicons 
              name={cat === "Boys" ? "man" : cat === "Girls" ? "woman" : "apps"} 
              size={16} 
              color={activeFilter === cat ? "#000" : "#D4AF37"} 
            />
            <Text style={[styles.filterText, activeFilter === cat && styles.activeFilterText]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>
          {activeFilter} Residences ({filteredHostels.length})
        </Text>
        
        <View style={styles.list}>
          {filteredHostels.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.hostelCard}
              onPress={() => router.push({ pathname: '/hostel-details', params: { name: item.name } })}
            >
              <Image source={item.img} style={styles.cardImg} />
              
              {/* Type Badge */}
              <View style={styles.typeBadge}>
                <Text style={styles.typeText}>{item.type.toUpperCase()}</Text>
              </View>

              <View style={styles.cardInfo}>
                <View style={styles.row}>
                  <Text style={styles.cardName}>{item.name}</Text>
                  <Text style={styles.cardPrice}>₹{item.price}</Text>
                </View>
                <Text style={styles.cardSub}>{item.address}</Text>
              </View>
            </TouchableOpacity>
          ))}

          {filteredHostels.length === 0 && (
            <Text style={styles.noResult}>No {activeFilter} hostels found matching your search.</Text>
          )}
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0A' },
  searchHeader: { flexDirection: 'row', alignItems: 'center', paddingTop: 60, paddingHorizontal: 20 },
  searchBox: { flex: 1, flexDirection: 'row', backgroundColor: '#161616', padding: 14, borderRadius: 30, marginLeft: 15, alignItems: 'center', borderWidth: 1, borderColor: '#222' },
  input: { color: '#FFF', marginLeft: 10, flex: 1 },
  
  /* Filter Bar Styles */
  filterBar: { flexDirection: 'row', paddingHorizontal: 20, marginTop: 20, gap: 10 },
  filterChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#161616', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: '#333' },
  activeChip: { backgroundColor: '#D4AF37', borderColor: '#D4AF37' },
  filterText: { color: '#888', marginLeft: 8, fontWeight: 'bold', fontSize: 13 },
  activeFilterText: { color: '#000' },

  sectionTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold', margin: 20 },
  list: { paddingHorizontal: 20 },
  hostelCard: { marginBottom: 30 },
  cardImg: { width: '100%', height: 260, borderRadius: 20 },
  typeBadge: { position: 'absolute', top: 15, left: 15, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(212,175,55,0.5)' },
  typeText: { color: '#D4AF37', fontSize: 10, fontWeight: 'bold' },
  cardInfo: { marginTop: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardName: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  cardPrice: { color: '#D4AF37', fontSize: 16, fontWeight: 'bold' },
  cardSub: { color: '#666', fontSize: 14, marginTop: 4 },
  noResult: { color: '#666', textAlign: 'center', marginTop: 50, fontSize: 16 }
});
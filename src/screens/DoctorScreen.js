import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Star, ChevronRight, Clock, Wifi } from 'lucide-react-native';
import { DoctorListSkeleton } from '../components/Skeleton';

const DOCTORS = [
  {
    id: 1,
    name: 'Dr. Sarah Jenkins',
    specialty: 'Endocrinologist',
    rating: 4.9,
    reviews: 120,
    avatar: 'https://i.pravatar.cc/150?img=32',
    experience: '10 yrs',
    patients: '1.2k',
    location: 'Online',
    duration: '45 min',
    price: '$45',
    available: true,
    about:
      'Board-certified endocrinologist specializing in diabetes management. Helps patients understand their blood sugar patterns and create sustainable lifestyle strategies.',
  },
  {
    id: 2,
    name: 'Dr. Michael Chen',
    specialty: 'Nutritionist',
    rating: 4.7,
    reviews: 85,
    avatar: 'https://i.pravatar.cc/150?img=12',
    experience: '8 yrs',
    patients: '900+',
    location: 'Online',
    duration: '30 min',
    price: '$35',
    available: true,
    about:
      'Clinical nutritionist focused on low-glycemic diets and meal planning for diabetic patients. Tailors practical, evidence-based nutrition plans to fit every lifestyle.',
  },
  {
    id: 3,
    name: 'Dr. Amara Osei',
    specialty: 'Internist',
    rating: 4.8,
    reviews: 64,
    avatar: 'https://i.pravatar.cc/150?img=47',
    experience: '12 yrs',
    patients: '2k+',
    location: 'Online',
    duration: '60 min',
    price: '$55',
    available: false,
    about:
      'Experienced internist with a special interest in metabolic disorders and preventive care for Type 1 and Type 2 diabetes patients.',
  },
];

export default function DoctorScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate fetch — replace with real API call when available
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  const filtered = DOCTORS.filter(
    d =>
      d.name.toLowerCase().includes(query.toLowerCase()) ||
      d.specialty.toLowerCase().includes(query.toLowerCase())
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Consultation</Text>
            <Text style={styles.headerSubtitle}>Choose your specialist</Text>
          </View>
          <DoctorListSkeleton />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Consultation</Text>
          <Text style={styles.headerSubtitle}>Choose your specialist</Text>
        </View>

        {/* Search */}
        <View style={styles.searchWrapper}>
          <Search size={18} color="#94a3b8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name or specialty…"
            placeholderTextColor="#94a3b8"
            value={query}
            onChangeText={setQuery}
          />
        </View>

        {/* Featured tag */}
        <Text style={styles.sectionLabel}>
          {filtered.length} specialist{filtered.length !== 1 ? 's' : ''} available
        </Text>

        {/* Doctor Cards */}
        <View style={styles.list}>
          {filtered.map(doctor => (
            <TouchableOpacity
              key={doctor.id}
              onPress={() => navigation.navigate('DoctorDetail', { doctor })}
              activeOpacity={0.88}
              style={styles.card}
            >
              {/* Top: avatar + info */}
              <View style={styles.cardTop}>
                <View style={styles.avatarWrapper}>
                  <Image source={{ uri: doctor.avatar }} style={styles.avatar} />
                  {doctor.available && <View style={styles.onlineDot} />}
                </View>

                <View style={styles.info}>
                  <Text style={styles.doctorName}>{doctor.name}</Text>
                  <Text style={styles.specialty}>{doctor.specialty}</Text>
                  <View style={styles.ratingRow}>
                    <Star size={12} color="#f59e0b" fill="#f59e0b" />
                    <Text style={styles.ratingVal}>{doctor.rating}</Text>
                    <Text style={styles.ratingCount}>· {doctor.reviews} reviews</Text>
                  </View>
                </View>

                <View style={styles.priceBox}>
                  <Text style={styles.priceAmt}>{doctor.price}</Text>
                  <Text style={styles.priceUnit}>/session</Text>
                </View>
              </View>

              {/* Divider */}
              <View style={styles.divider} />

              {/* Bottom: meta chips + arrow */}
              <View style={styles.cardBottom}>
                <View style={styles.chip}>
                  <Wifi size={12} color="#14b8a6" />
                  <Text style={styles.chipText}>{doctor.location}</Text>
                </View>
                <View style={styles.chip}>
                  <Clock size={12} color="#14b8a6" />
                  <Text style={styles.chipText}>{doctor.duration}</Text>
                </View>
                <View style={styles.chip}>
                  <Text style={styles.chipText}>⭐ {doctor.experience}</Text>
                </View>
                <View style={{ flex: 1 }} />
                <View style={styles.arrowBtn}>
                  <ChevronRight size={16} color="#14b8a6" />
                </View>
              </View>
            </TouchableOpacity>
          ))}

          {filtered.length === 0 && (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyText}>No results for "{query}"</Text>
              <Text style={styles.emptyHint}>Try a different name or specialty.</Text>
            </View>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { paddingHorizontal: 22, paddingTop: 16, paddingBottom: 40, gap: 18 },

  // Header
  header: { marginBottom: 2 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#0f172a', letterSpacing: -0.4 },
  headerSubtitle: { fontSize: 14, fontWeight: '500', color: '#64748b', marginTop: 3 },

  // Search
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 2,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  searchInput: { flex: 1, paddingVertical: 13, fontSize: 14, color: '#0f172a', fontWeight: '500' },

  sectionLabel: { fontSize: 13, fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.6 },

  // List
  list: { gap: 14 },

  // Card
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#e8eef6',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 3,
    overflow: 'hidden',
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', padding: 18, gap: 14 },

  // Avatar
  avatarWrapper: { position: 'relative' },
  avatar: { width: 66, height: 66, borderRadius: 22 },
  onlineDot: {
    position: 'absolute', bottom: 2, right: 2,
    width: 13, height: 13, borderRadius: 7,
    backgroundColor: '#22c55e',
    borderWidth: 2, borderColor: '#ffffff',
  },

  // Info
  info: { flex: 1 },
  doctorName: { fontSize: 16, fontWeight: '800', color: '#0f172a' },
  specialty: { fontSize: 13, fontWeight: '600', color: '#64748b', marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  ratingVal: { fontSize: 13, fontWeight: '700', color: '#0f172a' },
  ratingCount: { fontSize: 12, color: '#94a3b8', fontWeight: '400' },

  // Price box
  priceBox: { alignItems: 'flex-end' },
  priceAmt: { fontSize: 20, fontWeight: '800', color: '#0f172a' },
  priceUnit: { fontSize: 11, fontWeight: '500', color: '#94a3b8', marginTop: 1 },

  divider: { height: 1, backgroundColor: '#f1f5f9', marginHorizontal: 18 },

  // Card bottom
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    gap: 8,
    backgroundColor: '#fafcff',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f0fdfa',
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#ccfbf1',
  },
  chipText: { fontSize: 11, fontWeight: '700', color: '#0f766e' },
  arrowBtn: {
    width: 30, height: 30, borderRadius: 10,
    backgroundColor: '#f0fdfa', borderWidth: 1, borderColor: '#ccfbf1',
    alignItems: 'center', justifyContent: 'center',
  },

  // Empty
  emptyBox: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyIcon: { fontSize: 40 },
  emptyText: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  emptyHint: { fontSize: 13, color: '#94a3b8' },
});

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Star, Phone, MessageSquare } from 'lucide-react-native';

export default function DoctorScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Consultation</Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Search size={20} color="#94a3b8" />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search for specialists..."
            placeholderTextColor="#94a3b8"
          />
        </View>

        {/* Doctor List */}
        <View style={styles.listContainer}>
          
          {/* Doctor Card 1 */}
          <View style={styles.card}>
            <View style={styles.doctorInfoRow}>
              <Image source={{ uri: 'https://i.pravatar.cc/150?img=32' }} style={styles.avatar} />
              <View style={styles.doctorDetails}>
                <Text style={styles.doctorName}>Dr. Sarah Jenkins</Text>
                <Text style={styles.specialty}>Endocrinologist</Text>
                <View style={styles.ratingRow}>
                  <Star size={14} color="#f59e0b" fill="#f59e0b" />
                  <Text style={styles.ratingValue}>4.9</Text>
                  <Text style={styles.reviewsCount}>(120 reviews)</Text>
                </View>
              </View>
            </View>
            <View style={styles.actionRow}>
              <TouchableOpacity style={[styles.actionButton, styles.ghostButton]}>
                <MessageSquare size={18} color="#0f172a" />
                <Text style={styles.ghostButtonText}>Message</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionButton, styles.primaryButton]}>
                <Phone size={18} color="#ffffff" />
                <Text style={styles.primaryButtonText}>Book Call</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Doctor Card 2 */}
          <View style={styles.card}>
            <View style={styles.doctorInfoRow}>
              <Image source={{ uri: 'https://i.pravatar.cc/150?img=12' }} style={styles.avatar} />
              <View style={styles.doctorDetails}>
                <Text style={styles.doctorName}>Dr. Michael Chen</Text>
                <Text style={styles.specialty}>Nutritionist</Text>
                <View style={styles.ratingRow}>
                  <Star size={14} color="#f59e0b" fill="#f59e0b" />
                  <Text style={styles.ratingValue}>4.7</Text>
                  <Text style={styles.reviewsCount}>(85 reviews)</Text>
                </View>
              </View>
            </View>
            <View style={styles.actionRow}>
              <TouchableOpacity style={[styles.actionButton, styles.ghostButton]}>
                <MessageSquare size={18} color="#0f172a" />
                <Text style={styles.ghostButtonText}>Message</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionButton, styles.primaryButton]}>
                <Phone size={18} color="#ffffff" />
                <Text style={styles.primaryButtonText}>Book Call</Text>
              </TouchableOpacity>
            </View>
          </View>

        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 24, gap: 24 },
  header: { paddingVertical: 8 },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#0f172a' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 16, paddingHorizontal: 16, gap: 12 },
  searchInput: { flex: 1, paddingVertical: 14, fontSize: 15, color: '#0f172a' },
  listContainer: { gap: 20 },
  card: { backgroundColor: '#ffffff', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 20, elevation: 2, gap: 20 },
  doctorInfoRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatar: { width: 64, height: 64, borderRadius: 32 },
  doctorDetails: { flex: 1 },
  doctorName: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  specialty: { fontSize: 13, fontWeight: '600', color: '#64748b', marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  ratingValue: { fontSize: 13, fontWeight: '700', color: '#0f172a' },
  reviewsCount: { fontSize: 12, color: '#64748b' },
  actionRow: { flexDirection: 'row', gap: 12 },
  actionButton: { flex: 1, paddingVertical: 12, borderRadius: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  ghostButton: { borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#ffffff' },
  ghostButtonText: { fontSize: 14, fontWeight: '600', color: '#0f172a' },
  primaryButton: { backgroundColor: '#14b8a6' },
  primaryButtonText: { fontSize: 14, fontWeight: '600', color: '#ffffff' },
});

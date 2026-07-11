import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Settings, LogOut, HeartPulse, ShieldCheck, Bell, ChevronRight } from 'lucide-react-native';

export default function ProfileScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        {/* Profile Header */}
        <View style={[styles.card, styles.profileCard]}>
          <View style={styles.avatarContainer}>
            <Image source={{ uri: 'https://i.pravatar.cc/150?img=11' }} style={styles.avatar} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.nameText}>Alex Mercer</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Premium Member</Text>
            </View>
            <Text style={styles.joinText}>Joined Jan 2026</Text>
          </View>
        </View>

        {/* Stats/Metrics */}
        <View style={styles.statsRow}>
          <View style={[styles.card, styles.statCard]}>
            <HeartPulse size={28} color="#14b8a6" style={styles.statIcon} />
            <Text style={styles.statValue}>92</Text>
            <Text style={styles.statLabel}>Health Score</Text>
          </View>
          <View style={[styles.card, styles.statCard]}>
            <ShieldCheck size={28} color="#8b5cf6" style={styles.statIcon} />
            <Text style={styles.statValue}>15</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
        </View>

        {/* Settings Menu */}
        <View style={[styles.card, styles.menuCard]}>
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => navigation.navigate('AccountSettings')}
          >
            <View style={styles.menuItemLeft}>
              <Settings size={22} color="#64748b" />
              <Text style={styles.menuItemText}>Account Settings</Text>
            </View>
            <ChevronRight size={20} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={() => navigation.replace('Login')}>
          <LogOut size={20} color="#ef4444" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 24, gap: 24 },
  header: { paddingVertical: 8 },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#0f172a' },
  card: { backgroundColor: '#ffffff', borderRadius: 24, borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 20, elevation: 2 },
  profileCard: { padding: 24, flexDirection: 'row', alignItems: 'center', gap: 20 },
  avatarContainer: { width: 80, height: 80, borderRadius: 40, overflow: 'hidden' },
  avatar: { width: '100%', height: '100%' },
  profileInfo: { flex: 1 },
  nameText: { fontSize: 22, fontWeight: '700', color: '#0f172a', marginBottom: 6 },
  badge: { backgroundColor: '#ccfbf1', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, alignSelf: 'flex-start' },
  badgeText: { color: '#14b8a6', fontSize: 13, fontWeight: '700' },
  joinText: { color: '#64748b', fontSize: 13, marginTop: 8 },
  statsRow: { flexDirection: 'row', gap: 16 },
  statCard: { flex: 1, padding: 20, alignItems: 'center', justifyContent: 'center' },
  statIcon: { marginBottom: 12 },
  statValue: { fontSize: 24, fontWeight: '700', color: '#0f172a' },
  statLabel: { fontSize: 13, fontWeight: '600', color: '#64748b', marginTop: 4 },
  menuCard: { overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20 },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  menuItemText: { fontSize: 15, fontWeight: '600', color: '#0f172a' },
  divider: { height: 1, backgroundColor: '#e2e8f0', marginHorizontal: 20 },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#fca5a5', backgroundColor: '#fef2f2', marginTop: 8 },
  logoutText: { color: '#ef4444', fontSize: 16, fontWeight: '600' },
});

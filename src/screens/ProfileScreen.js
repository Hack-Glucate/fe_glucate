import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions, useFocusEffect } from '@react-navigation/native';
import { ProfileSkeleton } from '../components/Skeleton';
import {
  Settings,
  LogOut,
  HeartPulse,
  ShieldCheck,
  ChevronRight,
  User,
  Activity,
  FileText,
  CreditCard,
  HelpCircle,
  ShieldAlert,
} from 'lucide-react-native';
import { fetchMe } from '../services/auth';
import { getHealthProfile } from '../services/user';
import { getToken, clearAuth } from '../services/storage';

export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [healthProfile, setHealthProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const goToLogin = () => {
    // Reset root stack to Login — works from inside nested Tab navigator
    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] })
    );
  };

  // Use useFocusEffect so it refreshes every time the user comes back to this tab
  useFocusEffect(
    React.useCallback(() => {
      let cancelled = false;
      (async () => {
        try {
          const token = await getToken();
          if (!token) {
            goToLogin();
            return;
          }
          const data = await fetchMe(token);
          if (!cancelled) setUser(data);
          
          let profileData = null;
          try {
            profileData = await getHealthProfile();
          } catch (e) {
            console.warn('[Profile] getHealthProfile error:', e.message);
          }
          
          // Merge with local mock if exists
          try {
             const mockStr = await AsyncStorage.getItem('mock_health_profile');
             if (mockStr) {
                const parsedMock = JSON.parse(mockStr);
                profileData = { ...profileData, ...parsedMock };
             }
          } catch(e) {}
          
          if (!cancelled) setHealthProfile(profileData);
        } catch (err) {
          console.warn('[Profile] error fetching user data:', err);
          if (!cancelled) setError('Failed to load profile.');
        } finally {
          if (!cancelled) setLoading(false);
        }
      })();
      return () => {
        cancelled = true;
      };
    }, [])
  );

  const handleLogout = async () => {
    await clearAuth();
    navigation.replace('Login');
  };

  // ── Derive initials for avatar placeholder ───────────────────────────────
  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  // ── Joined date ───────────────────────────────────────────────────────────
  const joinedDate = user?.CreatedAt
    ? new Date(user.CreatedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : null;

  // ── Loading state (skeleton) ──────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Profile</Text>
          </View>
          <ProfileSkeleton />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Error state ───────────────────────────────────────────────────────────
  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => { setError(''); setLoading(true); }}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        {/* Profile Card */}
        <View style={[styles.card, styles.profileCard]}>
          {/* Avatar — initials based */}
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitials}>{initials}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.nameText}>{user?.name ?? '—'}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {user?.role === 'doctor' ? '🩺 Doctor' : '🏃 Patient'}
              </Text>
            </View>
            {joinedDate && (
              <Text style={styles.joinText}>Joined {joinedDate}</Text>
            )}
            <Text style={styles.emailText}>{user?.email ?? ''}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={[styles.card, styles.statCard]}>
            <HeartPulse size={28} color="#14b8a6" style={styles.statIcon} />
            <Text style={styles.statValue}>{healthProfile?.diabetes_type || 'Unknown'}</Text>
            <Text style={styles.statLabel}>Diabetes Type</Text>
          </View>
          <View style={[styles.card, styles.statCard]}>
            <ShieldCheck size={28} color="#8b5cf6" style={styles.statIcon} />
            <Text style={styles.statValue}>{healthProfile?.weight_kg || '-'}</Text>
            <Text style={styles.statLabel}>Weight (kg)</Text>
          </View>
        </View>

        {/* Health Data */}
        <Text style={styles.sectionTitle}>My Health</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('BloodSugarLogs')}>
            <View style={styles.menuItemLeft}>
              <View style={[styles.iconBg, { backgroundColor: '#fee2e2' }]}>
                <Activity size={18} color="#ef4444" />
              </View>
              <Text style={styles.menuItemText}>Blood Sugar Logs</Text>
            </View>
            <ChevronRight size={18} color="#94a3b8" />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('MedicalRecords')}>
            <View style={styles.menuItemLeft}>
              <View style={[styles.iconBg, { backgroundColor: '#e0f2fe' }]}>
                <FileText size={18} color="#3b82f6" />
              </View>
              <Text style={styles.menuItemText}>Medical Records</Text>
            </View>
            <ChevronRight size={18} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {/* Preferences */}
        <Text style={[styles.sectionTitle, { marginTop: 8 }]}>General</Text>
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('AccountSettings')}
          >
            <View style={styles.menuItemLeft}>
              <View style={[styles.iconBg, { backgroundColor: '#f1f5f9' }]}>
                <Settings size={18} color="#475569" />
              </View>
              <Text style={styles.menuItemText}>Account Settings</Text>
            </View>
            <ChevronRight size={18} color="#94a3b8" />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('PaymentMethods')}>
            <View style={styles.menuItemLeft}>
              <View style={[styles.iconBg, { backgroundColor: '#fef3c7' }]}>
                <CreditCard size={18} color="#d97706" />
              </View>
              <Text style={styles.menuItemText}>Payment Methods</Text>
            </View>
            <ChevronRight size={18} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {/* Support */}
        <Text style={[styles.sectionTitle, { marginTop: 8 }]}>Support</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('HelpCenter')}>
            <View style={styles.menuItemLeft}>
              <View style={[styles.iconBg, { backgroundColor: '#f3e8ff' }]}>
                <HelpCircle size={18} color="#a855f7" />
              </View>
              <Text style={styles.menuItemText}>Help Center</Text>
            </View>
            <ChevronRight size={18} color="#94a3b8" />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('PrivacySecurity')}>
            <View style={styles.menuItemLeft}>
              <View style={[styles.iconBg, { backgroundColor: '#dcfce7' }]}>
                <ShieldAlert size={18} color="#16a34a" />
              </View>
              <Text style={styles.menuItemText}>Privacy & Security</Text>
            </View>
            <ChevronRight size={18} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={async () => { await clearAuth(); goToLogin(); }}>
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
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: '#64748b', fontSize: 14, fontWeight: '500' },
  errorText: { color: '#ef4444', fontSize: 15, fontWeight: '600', textAlign: 'center', paddingHorizontal: 32 },
  retryBtn: {
    backgroundColor: '#14b8a6', paddingHorizontal: 24, paddingVertical: 12,
    borderRadius: 14,
  },
  retryBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  header: { paddingVertical: 8 },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#0f172a' },

  card: {
    backgroundColor: '#ffffff', borderRadius: 24, borderWidth: 1, borderColor: '#e2e8f0',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.03, shadowRadius: 20, elevation: 2,
  },
  profileCard: { padding: 24, flexDirection: 'row', alignItems: 'center', gap: 20 },

  // Initial-based avatar
  avatarCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#14b8a6',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#14b8a6', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.2, shadowRadius: 10, elevation: 3,
  },
  avatarInitials: { fontSize: 28, fontWeight: '800', color: '#ffffff', letterSpacing: -0.5 },

  profileInfo: { flex: 1, gap: 4 },
  nameText: { fontSize: 20, fontWeight: '700', color: '#0f172a' },
  badge: {
    backgroundColor: '#ccfbf1', paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 12, alignSelf: 'flex-start', marginTop: 2,
  },
  badgeText: { color: '#14b8a6', fontSize: 12, fontWeight: '700' },
  joinText: { color: '#94a3b8', fontSize: 12, fontWeight: '500', marginTop: 4 },
  emailText: { color: '#64748b', fontSize: 13, fontWeight: '500' },

  statsRow: { flexDirection: 'row', gap: 16 },
  statCard: { flex: 1, padding: 20, alignItems: 'center', justifyContent: 'center' },
  statIcon: { marginBottom: 12 },
  statValue: { fontSize: 24, fontWeight: '700', color: '#0f172a' },
  statLabel: { fontSize: 13, fontWeight: '600', color: '#64748b', marginTop: 4 },

  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.5, marginLeft: 8 },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16,
  },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconBg: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  menuItemText: { fontSize: 15, fontWeight: '600', color: '#0f172a' },
  divider: { height: 1, backgroundColor: '#f1f5f9', marginHorizontal: 16 },

  logoutButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, padding: 16, borderRadius: 16,
    borderWidth: 1, borderColor: '#fca5a5', backgroundColor: '#fef2f2', marginTop: 8,
  },
  logoutText: { color: '#ef4444', fontSize: 16, fontWeight: '600' },
});

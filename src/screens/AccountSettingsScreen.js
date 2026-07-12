import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User, Lock, BellRing, Eye, ChevronRight } from 'lucide-react-native';
import Header from '../components/Header';

export default function AccountSettingsScreen({ navigation }) {
  const [pushEnabled, setPushEnabled] = React.useState(true);
  const [emailEnabled, setEmailEnabled] = React.useState(false);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <Header title="Account Settings" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Profile Section */}
        <Text style={styles.sectionTitle}>Profile</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('EditProfile')}>
            <View style={styles.menuItemLeft}>
              <User size={22} color="#64748b" />
              <Text style={styles.menuItemText}>Edit Personal Info</Text>
            </View>
            <ChevronRight size={20} color="#94a3b8" />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Lock size={22} color="#64748b" />
              <Text style={styles.menuItemText}>Change Password</Text>
            </View>
            <ChevronRight size={20} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {/* Preferences Section */}
        <Text style={[styles.sectionTitle, { marginTop: 8 }]}>Preferences</Text>
        <View style={styles.card}>
          <View style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <BellRing size={22} color="#64748b" />
              <Text style={styles.menuItemText}>Push Notifications</Text>
            </View>
            <Switch
              trackColor={{ false: "#e2e8f0", true: "#ccfbf1" }}
              thumbColor={pushEnabled ? "#14b8a6" : "#f8fafc"}
              onValueChange={setPushEnabled}
              value={pushEnabled}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <BellRing size={22} color="#64748b" />
              <Text style={styles.menuItemText}>Email Newsletter</Text>
            </View>
            <Switch
              trackColor={{ false: "#e2e8f0", true: "#ccfbf1" }}
              thumbColor={emailEnabled ? "#14b8a6" : "#f8fafc"}
              onValueChange={setEmailEnabled}
              value={emailEnabled}
            />
          </View>
        </View>

        {/* Privacy Section */}
        <Text style={[styles.sectionTitle, { marginTop: 8 }]}>Privacy</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Eye size={22} color="#64748b" />
              <Text style={styles.menuItemText}>Data Sharing</Text>
            </View>
            <ChevronRight size={20} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {/* Delete Account */}
        <TouchableOpacity style={styles.deleteButton}>
          <Text style={styles.deleteButtonText}>Delete Account</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  scrollContent: { padding: 24, gap: 16, backgroundColor: '#f8fafc' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5, marginLeft: 8 },
  card: { backgroundColor: '#ffffff', borderRadius: 24, borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.02, shadowRadius: 10, elevation: 1, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20 },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  menuItemText: { fontSize: 15, fontWeight: '600', color: '#0f172a' },
  divider: { height: 1, backgroundColor: '#e2e8f0', marginHorizontal: 20 },
  deleteButton: { marginTop: 24, padding: 16, alignItems: 'center' },
  deleteButtonText: { fontSize: 15, fontWeight: '700', color: '#ef4444' },
});
